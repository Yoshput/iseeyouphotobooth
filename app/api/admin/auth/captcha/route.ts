import { NextResponse } from "next/server";
import { generateCaptcha } from "@/lib/auth/captcha";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const challenge = generateCaptcha();
    return NextResponse.json(
      {
        success: true,
        data: challenge,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
          Pragma: "no-cache",
          Expires: "0",
        },
      }
    );
  } catch (err: any) {
    console.error("Error generating CAPTCHA:", err);
    return NextResponse.json(
      { success: false, error: "Gagal membuat kode verifikasi." },
      { status: 500 }
    );
  }
}
