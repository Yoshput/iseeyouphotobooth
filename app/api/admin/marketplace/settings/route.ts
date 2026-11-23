import { NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/auth/guard";
import {
  getMarketplaceSettings,
  saveMarketplaceSettings,
} from "@/lib/marketplace/repository";
import { addAuditLog } from "@/lib/db/repository";
import { MarketplaceSettings } from "@/lib/marketplace/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const settings = await getMarketplaceSettings();
    return NextResponse.json({ success: true, settings });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Gagal memuat pengaturan marketplace" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await authenticateAdminRequest(req, { requireOwner: true });
  if (!auth.authorized) return auth.response;

  try {
    const body = await req.json();
    const { settings } = body;

    if (!settings || !settings.bcaAccountNumber || !settings.csWhatsappNumber) {
      return NextResponse.json(
        { success: false, error: "Nomor rekening dan nomor WhatsApp CS wajib diisi." },
        { status: 400 }
      );
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "";

    const saved = await saveMarketplaceSettings({
      ...settings,
      updatedBy: auth.user.email,
    });

    await addAuditLog({
      userId: auth.user.id,
      userName: auth.user.name,
      userEmail: auth.user.email,
      action: "update_marketplace_settings",
      module: "marketplace",
      targetId: "marketplace_settings",
      ipAddress: ip,
      userAgent,
      details: {
        bcaAccountNumber: saved.bcaAccountNumber,
        bcaAccountName: saved.bcaAccountName,
        csWhatsappNumber: saved.csWhatsappNumber,
        shippingMode: saved.shippingMode,
        manualShippingFee: saved.manualShippingFee,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Pengaturan marketplace berhasil disimpan.",
      settings: saved,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Gagal menyimpan pengaturan" },
      { status: 500 }
    );
  }
}
