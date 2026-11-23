import { NextRequest, NextResponse } from "next/server";
import { saveFrameRequest, getMarketplaceSettings } from "@/lib/marketplace/repository";
import { FrameRequest } from "@/lib/marketplace/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customerName,
      whatsapp,
      brand,
      modelDescription,
      shape,
      preferredColor,
      budgetRange,
      referenceImageUrl,
      notes,
    } = body;

    if (!customerName || typeof customerName !== "string" || !customerName.trim()) {
      return NextResponse.json(
        { success: false, error: "Nama lengkap wajib diisi." },
        { status: 400 }
      );
    }

    if (!whatsapp || typeof whatsapp !== "string" || !whatsapp.trim()) {
      return NextResponse.json(
        { success: false, error: "Nomor WhatsApp wajib diisi." },
        { status: 400 }
      );
    }

    if (!modelDescription || typeof modelDescription !== "string" || !modelDescription.trim()) {
      return NextResponse.json(
        { success: false, error: "Deskripsi model frame yang dicari wajib diisi." },
        { status: 400 }
      );
    }

    // Clean phone number (e.g. 0812... -> 62812...)
    let cleanWa = whatsapp.trim().replace(/[^0-9]/g, "");
    if (cleanWa.startsWith("0")) {
      cleanWa = "62" + cleanWa.slice(1);
    }

    const newRequest: FrameRequest = {
      id: `req-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      customerName: customerName.trim(),
      whatsapp: cleanWa,
      brand: brand?.trim() || undefined,
      modelDescription: modelDescription.trim(),
      shape: shape || undefined,
      preferredColor: preferredColor?.trim() || undefined,
      budgetRange: budgetRange || undefined,
      referenceImageUrl: referenceImageUrl || undefined,
      notes: notes?.trim() || undefined,
      status: "NEW",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const saved = await saveFrameRequest(newRequest);
    const settings = await getMarketplaceSettings();

    // Generate WhatsApp direct chat link to CS with prefilled message
    const csNumber = settings.csWhatsappNumber || "628214601328";
    const waText = encodeURIComponent(
      `Halo Admin Optik I See You, saya ${saved.customerName} baru saja submit Request Model Frame.\n\n` +
      `*ID Request:* ${saved.id}\n` +
      `*Model/Deskripsi:* ${saved.modelDescription}\n` +
      (saved.brand ? `*Brand:* ${saved.brand}\n` : "") +
      (saved.preferredColor ? `*Warna:* ${saved.preferredColor}\n` : "") +
      (saved.budgetRange ? `*Budget:* ${saved.budgetRange}\n` : "") +
      `Mohon dibantu cek ketersediaannya ya. Terima kasih!`
    );
    const waUrl = `https://wa.me/${csNumber}?text=${waText}`;

    return NextResponse.json({
      success: true,
      data: saved,
      whatsappUrl: waUrl,
    });
  } catch (err: any) {
    console.error("Error processing frame request:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal memproses request frame." },
      { status: 500 }
    );
  }
}
