import { NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/auth/guard";
import {
  getAllLensOptions,
  saveLensOption,
  deleteLensOption,
} from "@/lib/marketplace/repository";
import { LensOption } from "@/lib/marketplace/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const lenses = await getAllLensOptions();
    return NextResponse.json({ success: true, lenses });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Gagal memuat opsi lensa" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const body = await req.json();
    const { lens } = body;

    if (!lens || !lens.name || lens.price === undefined) {
      return NextResponse.json(
        { success: false, error: "Nama lensa dan harga wajib diisi." },
        { status: 400 }
      );
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "";

    const saved = await saveLensOption(lens as LensOption, {
      userId: auth.user.id,
      userName: auth.user.name,
      userEmail: auth.user.email,
      ipAddress: ip,
      userAgent,
    });

    return NextResponse.json({
      success: true,
      message: "Opsi lensa resep berhasil disimpan.",
      lens: saved,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Gagal menyimpan opsi lensa" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "ID lensa wajib disertakan." },
        { status: 400 }
      );
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "";

    const deleted = await deleteLensOption(id, {
      userId: auth.user.id,
      userName: auth.user.name,
      userEmail: auth.user.email,
      ipAddress: ip,
      userAgent,
    });

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Opsi lensa tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Opsi lensa berhasil dihapus.",
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Gagal menghapus opsi lensa" },
      { status: 500 }
    );
  }
}
