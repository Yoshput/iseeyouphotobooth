import { NextRequest, NextResponse } from "next/server";
import { findMarketplaceOrderForTracking, getMarketplaceSettings } from "@/lib/marketplace/repository";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query") || searchParams.get("code") || "";

    if (!query.trim()) {
      return NextResponse.json(
        { success: false, error: "Masukkan Kode Pesanan atau No. WhatsApp Anda." },
        { status: 400 }
      );
    }

    const order = await findMarketplaceOrderForTracking(query);
    if (!order) {
      return NextResponse.json(
        {
          success: false,
          error: "Pesanan tidak ditemukan. Pastikan Kode Pesanan (contoh: ISY-2611-XXXX) atau Nomor WhatsApp sudah benar.",
        },
        { status: 404 }
      );
    }

    const settings = await getMarketplaceSettings();

    // Mask phone number for privacy e.g. 62812****7890
    const rawPhone = order.customer.phone || "";
    const maskedPhone =
      rawPhone.length > 6
        ? `${rawPhone.slice(0, 4)}****${rawPhone.slice(-4)}`
        : rawPhone;

    // Sanitize order for public tracking (hide exact private customer full details, keep tracking essentials)
    const sanitizedOrder = {
      orderCode: order.orderCode,
      status: order.orderStatus,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      totalAmount: order.grandTotal,
      shippingCourier: order.courierName,
      shippingService: order.courierService,
      trackingNumber: order.trackingNumber,
      trackingUrl: order.trackingUrl,
      shippedAt: order.shippedAt,
      deliveredAt: order.deliveredAt,
      customerName: order.customer.fullName,
      customerWhatsappMasked: maskedPhone,
      city: order.customer.city,
      province: order.customer.province,
      items: order.items.map((item) => ({
        productName: item.productName,
        variantColor: item.variantColor,
        quantity: item.quantity,
        lensOptionName: item.lensOptionName,
        price: item.unitPrice,
        lensPrice: item.lensPrice,
        image: item.productImage,
      })),
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };

    return NextResponse.json({
      success: true,
      order: sanitizedOrder,
      csWhatsappNumber: settings.csWhatsappNumber || "628214601328",
    });
  } catch (err: any) {
    console.error("Error in tracking order:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal melacak pesanan." },
      { status: 500 }
    );
  }
}
