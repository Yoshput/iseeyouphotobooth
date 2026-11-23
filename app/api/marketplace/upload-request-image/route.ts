import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { isR2Configured, uploadBufferToR2 } from "@/lib/r2Client";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024; // 8MB

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Tidak ada file yang diunggah." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: "Format file tidak didukung. Harap unggah foto dengan format JPG, PNG, atau WebP.",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: "Ukuran foto maksimal 8MB." },
        { status: 400 }
      );
    }

    const rawBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(rawBuffer);

    const ext = path.extname(file.name).toLowerCase() || (file.type === "image/png" ? ".png" : ".webp");
    const cleanBaseName = path
      .basename(file.name, ext)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-")
      .slice(0, 30);
    const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const finalFileName = `frame-request-${cleanBaseName}-${uniqueSuffix}${ext}`;
    const r2Key = `marketplace/requests/${finalFileName}`;

    let publicUrl = "";

    if (isR2Configured()) {
      try {
        const r2Result = await uploadBufferToR2(buffer, r2Key, file.type);
        if (r2Result?.publicUrl) {
          publicUrl = r2Result.publicUrl;
        }
      } catch (r2Err) {
        console.warn("R2 request image upload fallback to local:", r2Err);
      }
    }

    if (!publicUrl) {
      const localUploadDir = path.join(process.cwd(), "public", "uploads", "marketplace");
      if (!fs.existsSync(localUploadDir)) {
        fs.mkdirSync(localUploadDir, { recursive: true });
      }
      const localFilePath = path.join(localUploadDir, finalFileName);
      fs.writeFileSync(localFilePath, buffer);
      publicUrl = `/uploads/marketplace/${finalFileName}`;
    }

    return NextResponse.json({
      success: true,
      url: publicUrl,
    });
  } catch (err: any) {
    console.error("Error uploading frame request image:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal mengunggah foto." },
      { status: 500 }
    );
  }
}
