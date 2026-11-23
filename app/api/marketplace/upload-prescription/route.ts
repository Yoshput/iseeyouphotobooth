import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { isR2Configured, uploadBufferToR2 } from "@/lib/r2Client";
import { PrescriptionFile } from "@/lib/marketplace/types";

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

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Tidak ada file resep yang diunggah." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: "Format resep tidak didukung. Harap unggah foto (JPG, PNG, WebP) atau dokumen PDF resep dokter.",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: "Ukuran file resep maksimal 10MB." },
        { status: 400 }
      );
    }

    const rawBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(rawBuffer);

    const ext = path.extname(file.name).toLowerCase() || (file.type === "application/pdf" ? ".pdf" : ".jpg");
    const uniqueId = `rx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const fileName = `${uniqueId}${ext}`;
    const r2Key = `marketplace/prescriptions/${fileName}`;

    let fileUrl = "";

    if (isR2Configured()) {
      try {
        const r2Result = await uploadBufferToR2(buffer, r2Key, file.type);
        if (r2Result?.publicUrl) {
          fileUrl = r2Result.publicUrl;
        }
      } catch (r2Err) {
        console.warn("R2 prescription upload fallback to local:", r2Err);
      }
    }

    if (!fileUrl) {
      // Local fallback in secure private directory
      const localDir = path.join(process.cwd(), "data", "prescriptions");
      if (!fs.existsSync(localDir)) {
        fs.mkdirSync(localDir, { recursive: true });
      }
      fs.writeFileSync(path.join(localDir, fileName), buffer);
      fileUrl = `/api/marketplace/prescriptions/${fileName}`;
    }

    const prescriptionFile: PrescriptionFile = {
      fileUrl,
      fileKey: r2Key,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
    };

    return NextResponse.json({
      success: true,
      file: prescriptionFile,
    });
  } catch (err: any) {
    console.error("Error uploading prescription:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal mengunggah file resep." },
      { status: 500 }
    );
  }
}
