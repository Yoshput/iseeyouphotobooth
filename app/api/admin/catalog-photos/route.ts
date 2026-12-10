/**
 * app/api/admin/catalog-photos/route.ts
 *
 * Protected Admin CMS API for managing "Data Foto Katalog Kacamata"
 * (frame code, color price label, cm dimensions, Google Drive asset link, status).
 */

import { NextRequest, NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/auth/guard";
import {
  getCatalogPhotoRecords,
  saveCatalogPhotoRecord,
  deleteCatalogPhotoRecord,
  CatalogPhotoStatus,
} from "@/lib/db/catalogPhotoRepository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const priceLabelId = searchParams.get("priceLabelId") || "all";
    const status = searchParams.get("status") || "all";
    const sort = searchParams.get("sort") || "oldest";
    const isExport = searchParams.get("export") === "csv";

    let records = await getCatalogPhotoRecords(true);

    if (priceLabelId !== "all") {
      records = records.filter((r) => r.priceLabelId === priceLabelId);
    }
    if (status !== "all") {
      records = records.filter((r) => r.status === status);
    }
    if (search) {
      records = records.filter(
        (r) =>
          r.code.toLowerCase().includes(search) ||
          (r.shape || "").toLowerCase().includes(search) ||
          (r.frameColor || "").toLowerCase().includes(search) ||
          r.priceLabelName.toLowerCase().includes(search) ||
          (r.notes || "").toLowerCase().includes(search)
      );
    }

    records.sort((a, b) => {
      if (sort === "newest") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sort === "price_desc") {
        return (b.price || 0) - (a.price || 0);
      }
      if (sort === "price_asc") {
        return (a.price || 0) - (b.price || 0);
      }
      // Default "oldest": chronological order of entry (#1 first entered -> latest)
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

    if (isExport) {
      let csv =
        "Kode Frame,Bentuk,Warna Frame,Label Warna,Harga,Lebar Lensa,Lebar Frame Depan,Tinggi Kacamata,Jarak Hidung,Panjang Gagang,Link Drive Assets,Status,Catatan\n";
      for (const r of records) {
        csv += `"${r.code}","${r.shape || ""}","${(r.frameColor || "").replace(/"/g, '""')}","${r.priceLabelName}",${r.price},"${r.dimensionsCm.lebarLensa}","${r.dimensionsCm.lebarFrameDepan}","${r.dimensionsCm.tinggiKacamata}","${r.dimensionsCm.jarakHidung}","${r.dimensionsCm.panjangGagang}","${r.driveAssetLink || ""}","${r.status}","${(r.notes || "").replace(/"/g, '""')}"\n`;
      }
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="data-foto-katalog-kacamata.csv"`,
        },
      });
    }

    return NextResponse.json({ ok: true, records });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Gagal memuat data foto katalog";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const body = await req.json();
    if (!body.code || !String(body.code).trim()) {
      return NextResponse.json(
        { ok: false, error: "Kode frame wajib diisi (contoh: CF3500)." },
        { status: 400 }
      );
    }

    if (body.priceLabelId === "custom" && (!body.price || Number(body.price) <= 0)) {
      return NextResponse.json(
        { ok: false, error: "Nominal harga custom harus lebih dari 0." },
        { status: 400 }
      );
    }

    const saved = await saveCatalogPhotoRecord({
      id: body.id,
      code: String(body.code),
      shape: body.shape,
      frameColor: body.frameColor,
      priceLabelId: body.priceLabelId || "lbl-99k",
      priceLabelName: body.priceLabelName || "",
      priceColorHex: body.priceColorHex || "",
      price: Number(body.price || 99000),
      dimensionsCm: {
        lebarLensa: String(body.dimensionsCm?.lebarLensa || "").trim(),
        lebarFrameDepan: String(body.dimensionsCm?.lebarFrameDepan || "").trim(),
        tinggiKacamata: String(body.dimensionsCm?.tinggiKacamata || "").trim(),
        jarakHidung: String(body.dimensionsCm?.jarakHidung || "").trim(),
        panjangGagang: String(body.dimensionsCm?.panjangGagang || "").trim(),
      },
      driveAssetLink: body.driveAssetLink,
      status: (body.status as CatalogPhotoStatus) || "Belum Difoto",
      notes: body.notes,
    });

    return NextResponse.json({ ok: true, record: saved });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Gagal menyimpan data";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ ok: false, error: "ID wajib diisi." }, { status: 400 });
    }
    const deleted = await deleteCatalogPhotoRecord(id);
    if (!deleted) {
      return NextResponse.json({ ok: false, error: "Data tidak ditemukan." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Gagal menghapus data";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
