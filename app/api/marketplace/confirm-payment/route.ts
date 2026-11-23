import { NextRequest, NextResponse } from "next/server";
import {
  getMarketplaceOrderByCode,
  saveMarketplaceOrder,
  getMarketplaceSettings,
} from "@/lib/marketplace/repository";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderCode, token, paymentProofUrl, qrisReference } = body;

    if (!orderCode) {
      return NextResponse.json(
        { success: false, error: "Kode pesanan tidak ditemukan." },
        { status: 400 }
      );
    }

    const order = await getMarketplaceOrderByCode(orderCode);
    if (!order) {
      return NextResponse.json(
        { success: false, error: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    // Check token if provided
    if (token && order.trackingToken && order.trackingToken !== token.trim()) {
      return NextResponse.json(
        { success: false, error: "Akses tidak diizinkan." },
        { status: 403 }
      );
    }

    order.paymentProofUrl = paymentProofUrl || order.paymentProofUrl;
    order.qrisReference = qrisReference || order.qrisReference;
    order.paymentStatus = "PENDING"; // Awaiting CS manual verification
    order.updatedAt = new Date().toISOString();

    await saveMarketplaceOrder(order);
    const settings = await getMarketplaceSettings();

    const csNumber = settings.csWhatsappNumber || "628214601328";
    const waText = encodeURIComponent(
      `Halo CS Optik I See You, saya sudah melakukan pembayaran untuk pesanan:\n\n` +
      `*Kode Pesanan:* ${order.orderCode}\n` +
      `*Nama Pemesan:* ${order.customer.fullName}\n` +
      `*Total Tagihan:* Rp ${order.grandTotal.toLocaleString("id-ID")}\n` +
      `*Metode:* ${order.paymentMethod === "BCA_TRANSFER" ? "Transfer Bank BCA" : "QRIS Statis"}\n\n` +
      `Mohon dibantu verifikasi pembayarannya ya. Terima kasih!`
    );
    const whatsappUrl = `https://wa.me/${csNumber}?text=${waText}`;

    return NextResponse.json({
      success: true,
      order,
      whatsappUrl,
    });
  } catch (err: any) {
    console.error("Error confirming payment:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal mengonfirmasi pembayaran." },
      { status: 500 }
    );
  }
}
