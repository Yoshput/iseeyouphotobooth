import { NextRequest, NextResponse } from "next/server";
import { INDONESIA_PROVINCES } from "@/lib/marketplace/indonesia-regions";

const BASE_URL = "https://emsifa.github.io/api-wilayah-indonesia/api";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type"); // provinces | regencies | districts | villages
  const provinceId = searchParams.get("province_id");
  const regencyId = searchParams.get("regency_id");
  const districtId = searchParams.get("district_id");

  try {
    if (type === "provinces") {
      try {
        const res = await fetch(`${BASE_URL}/provinces.json`, {
          next: { revalidate: 86400 * 30 }, // Cache 30 days
        });
        if (res.ok) {
          const data = await res.json();
          return NextResponse.json({ success: true, data });
        }
      } catch {
        // Fallback to local
      }
      const fallback = INDONESIA_PROVINCES.map((p) => ({
        id: p.id,
        name: p.name.toUpperCase(),
      }));
      return NextResponse.json({ success: true, data: fallback });
    }

    if (type === "regencies" && provinceId) {
      try {
        const res = await fetch(`${BASE_URL}/regencies/${provinceId}.json`, {
          next: { revalidate: 86400 * 30 },
        });
        if (res.ok) {
          const data = await res.json();
          return NextResponse.json({ success: true, data });
        }
      } catch {}

      // Fallback
      return NextResponse.json({ success: true, data: [] });
    }

    if (type === "districts" && regencyId) {
      try {
        const res = await fetch(`${BASE_URL}/districts/${regencyId}.json`, {
          next: { revalidate: 86400 * 30 },
        });
        if (res.ok) {
          const data = await res.json();
          return NextResponse.json({ success: true, data });
        }
      } catch {}

      return NextResponse.json({ success: true, data: [] });
    }

    if (type === "villages" && districtId) {
      try {
        const res = await fetch(`${BASE_URL}/villages/${districtId}.json`, {
          next: { revalidate: 86400 * 30 },
        });
        if (res.ok) {
          const data = await res.json();
          return NextResponse.json({ success: true, data });
        }
      } catch {}

      return NextResponse.json({ success: true, data: [] });
    }

    return NextResponse.json(
      { success: false, error: "Parameter type atau id tidak valid." },
      { status: 400 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Gagal mengambil data wilayah." },
      { status: 500 }
    );
  }
}
