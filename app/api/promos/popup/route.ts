import { NextResponse } from "next/server";
import { getFeaturedPopupPromo } from "@/lib/db/repository";

export const revalidate = 300;

export async function GET() {
  try {
    const result = await getFeaturedPopupPromo();
    return NextResponse.json(
      { success: true, data: result },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (err: any) {
    console.error("Error in GET /api/promos/popup:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memuat konfigurasi popup promo." },
      { status: 500 }
    );
  }
}
