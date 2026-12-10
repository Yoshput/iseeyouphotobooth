/**
 * app/api/upload-photo/route.ts
 *
 * Next.js Serverless API Route for uploading photobooth composites to Cloudflare R2.
 * Protected backend endpoint — R2 credentials never exposed to client browser.
 */

import { NextRequest, NextResponse } from "next/server";
import { uploadBufferToR2, isR2Configured } from "@/lib/r2Client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface UploadPayload {
  stripDataUrl: string;
  gifDataUrl?: string | null;
  photoId?: string;
  folder?: "photos" | "tryon-photos";
}

export async function POST(req: NextRequest) {
  try {
    if (!isR2Configured()) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Cloudflare R2 belum dikonfigurasi di server. Harap atur R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, dan R2_BUCKET_NAME di Vercel Settings -> Environment Variables.",
        },
        { status: 500 }
      );
    }

    const body: UploadPayload = await req.json();
    const { stripDataUrl, gifDataUrl, photoId, folder = "photos" } = body;
    const targetPrefix = folder === "tryon-photos" ? "tryon-photos" : "photos";

    if (!stripDataUrl && !gifDataUrl) {
      return NextResponse.json(
        { ok: false, error: "Parameter 'stripDataUrl' atau 'gifDataUrl' wajib diisi." },
        { status: 400 }
      );
    }

    // 1. Generate clean unique photo ID organized by month (YYYY-MM/isy-...)
    const now = new Date();
    const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    let fullPhotoId =
      photoId ||
      `isy-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

    // Ensure photoId has the monthly folder prefix (e.g. "2026-11/isy-...")
    if (!/^\d{4}-\d{2}\//.test(fullPhotoId)) {
      fullPhotoId = `${currentYearMonth}/${fullPhotoId}`;
    }

    // 2. Upload Photo Strip if present into photos/YYYY-MM/...
    let stripResult: { key: string; publicUrl: string } | null = null;
    if (stripDataUrl && typeof stripDataUrl === "string") {
      try {
        const stripBase64 = stripDataUrl.replace(/^data:image\/\w+;base64,/, "");
        const stripBuffer = Buffer.from(stripBase64, "base64");
        const stripKey = `${targetPrefix}/${fullPhotoId}.jpg`;
        stripResult = await uploadBufferToR2(stripBuffer, stripKey, "image/jpeg");
      } catch (stripErr) {
        console.error("Upload strip ke R2 gagal:", stripErr);
        if (!gifDataUrl) {
          throw stripErr;
        }
      }
    }

    // 3. Upload Animated GIF if present into photos/YYYY-MM/...
    let gifResult: { key: string; publicUrl: string } | null = null;
    if (gifDataUrl && typeof gifDataUrl === "string") {
      try {
        const gifBase64 = gifDataUrl.replace(/^data:image\/\w+;base64,/, "");
        const gifBuffer = Buffer.from(gifBase64, "base64");
        const gifKey = `${targetPrefix}/${fullPhotoId}.gif`;
        gifResult = await uploadBufferToR2(gifBuffer, gifKey, "image/gif");
      } catch (gifErr) {
        console.warn("Upload GIF ke R2 gagal (melanjutkan tanpa GIF):", gifErr);
      }
    }

    // 4. Determine fast public photo URL (uses custom domain if set, otherwise Next.js serverless proxy)
    const hostHeader = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
    const proto = req.headers.get("x-forwarded-proto") || "https";
    const origin = hostHeader ? `${proto}://${hostHeader}` : "";
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || origin || "https://optikiseeyou.com").replace(/\/+$/, "");

    const isCustomDomain =
      stripResult?.publicUrl &&
      !stripResult.publicUrl.includes(".r2.dev") &&
      !stripResult.publicUrl.includes("cloudflarestorage.com");

    const finalStripUrl = stripResult
      ? isCustomDomain
        ? stripResult.publicUrl
        : `${siteUrl}/api/photo?id=${encodeURIComponent(fullPhotoId)}&type=jpg`
      : `${siteUrl}/api/photo?id=${encodeURIComponent(fullPhotoId)}&type=jpg`;

    const finalGifUrl = gifResult
      ? isCustomDomain
        ? gifResult.publicUrl
        : `${siteUrl}/api/photo?id=${encodeURIComponent(fullPhotoId)}&type=gif`
      : null;

    const qrPageUrl = `${siteUrl}/download?id=${encodeURIComponent(fullPhotoId)}`;

    return NextResponse.json(
      {
        ok: true,
        photoId: fullPhotoId,
        month: currentYearMonth,
        stripKey: stripResult?.key || `photos/${fullPhotoId}.jpg`,
        gifKey: gifResult?.key || (gifDataUrl ? `photos/${fullPhotoId}.gif` : null),
        stripUrl: finalStripUrl,
        gifUrl: finalGifUrl,
        qrPageUrl,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
          Pragma: "no-cache",
          Expires: "0",
        },
      }
    );
  } catch (err: unknown) {
    const errorMsg =
      err instanceof Error ? err.message : "Terjadi kesalahan internal saat mengunggah foto ke R2.";
    console.error("R2 Upload Route Error:", err);
    return NextResponse.json(
      { ok: false, error: errorMsg },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
          Pragma: "no-cache",
          Expires: "0",
        },
      }
    );
  }
}
