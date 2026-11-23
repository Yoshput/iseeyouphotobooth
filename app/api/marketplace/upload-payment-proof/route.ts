import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { isR2Configured, uploadBufferToR2 } from "@/lib/r2Client";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const orderCode = formData.get("orderCode") as string | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Tidak ada file bukti transfer yang diunggah." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: "Format bukti transfer tidak didukung. Harap unggah foto (JPG, PNG, WebP) atau PDF.",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: "Ukuran file bukti transfer maksimal 10MB." },
        { status: 400 }
      );
    }

    const rawBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(rawBuffer);

    const ext = path.extname(file.name).toLowerCase() || ".jpg";
    const cleanOrder = (orderCode || "order").replace(/[^a-zA-Z0-9-]/g, "");
    const fileName = `proof-${cleanOrder}-${Date.now()}${ext}`;
    const r2Key = `marketplace/payment-proofs/${fileName}`;

    let publicUrl = "";

    if (isR2Configured()) {
      try {
        const r2Result = await uploadBufferToR2(buffer, r2Key, file.type);
        if (r2Result?.publicUrl) {
          publicUrl = r2Result.publicUrl;
        }
      } catch (r2Err) {
        console.warn("R2 upload fallback to local:", r2Err);
      }
    }

    if (!publicUrl) {
      const localDir = path.join(process.cwd(), "public", "uploads", "payment-proofs");
      if (!fs.existsSync(localDir)) {
        fs.mkdirSync(localDir, { recursive: true });
      }
      fs.writeFileSync(path.join(localDir, fileName), buffer);
      publicUrl = `/uploads/payment-proofs/${fileName}`;
    }

    return NextResponse.json({
      success: true,
      url: publicUrl,
    });
  } catch (err: any) {
    console.error("Error uploading payment proof:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal mengunggah bukti pembayaran." },
      { status: 500 }
    );
  }
}
