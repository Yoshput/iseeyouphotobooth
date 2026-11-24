import { NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/auth/guard";
import {
  getMarketplaceOrders,
  verifyMarketplacePayment,
  updateMarketplaceOrderStatus,
} from "@/lib/marketplace/repository";
import { MarketplaceOrder } from "@/lib/marketplace/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search")?.toLowerCase().trim();

    let orders = await getMarketplaceOrders();

    // Sort descending by created date
    orders.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    // Filter by status tab
    if (status && status !== "ALL") {
      if (status === "PENDING_VERIFICATION") {
        // Orders waiting for CS confirmation (waiting payment with proof or waiting payment in general)
        orders = orders.filter(
          (o) =>
            o.orderStatus === "WAITING_PAYMENT" ||
            o.paymentStatus === "PENDING"
        );
      } else {
        orders = orders.filter((o) => o.orderStatus === status);
      }
    }

    // Filter by search query
    if (search) {
      orders = orders.filter((o) => {
        const matchCode = o.orderCode.toLowerCase().includes(search);
        const matchName = o.customer.fullName.toLowerCase().includes(search);
        const matchPhone = o.customer.phone.includes(search);
        const matchCity = o.customer.city?.toLowerCase().includes(search) || false;
        const matchItems = o.items.some(
          (item) =>
            item.productName.toLowerCase().includes(search) ||
            item.variantSku?.toLowerCase().includes(search)
        );
        return matchCode || matchName || matchPhone || matchCity || matchItems;
      });
    }

    // Calculate status counts for quick tabs
    const allOrders = await getMarketplaceOrders();
    const counts = {
      all: allOrders.length,
      waitingPayment: allOrders.filter((o) => o.orderStatus === "WAITING_PAYMENT").length,
      processingLens: allOrders.filter((o) => o.orderStatus === "PROCESSING" || o.orderStatus === "PAID").length,
      shipped: allOrders.filter((o) => o.orderStatus === "SHIPPED").length,
      completed: allOrders.filter((o) => o.orderStatus === "COMPLETED").length,
      cancelled: allOrders.filter((o) => o.orderStatus === "CANCELLED").length,
    };

    return NextResponse.json({
      success: true,
      orders,
      total: orders.length,
      counts,
    });
  } catch (err: any) {
    console.error("Error fetching admin marketplace orders:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal memuat pesanan" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const body = await req.json();
    const { orderId, action, extra, notes, trackingNumber, courierName, cancellationReason, newStatus } = body;

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: "ID pesanan (orderId) wajib disertakan." },
        { status: 400 }
      );
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "";
    const actor = {
      userId: auth.user.id,
      userName: auth.user.name,
      userEmail: auth.user.email,
      ipAddress: ip,
      userAgent,
    };

    let updatedOrder: MarketplaceOrder;

    if (action === "verify_payment") {
      // 1-Click ACC Pembayaran & Verifikasi CS
      updatedOrder = await verifyMarketplacePayment(orderId, actor, notes);
    } else if (action === "ship") {
      if (!trackingNumber) {
        return NextResponse.json(
          { success: false, error: "Nomor resi kurir wajib diisi saat pengiriman." },
          { status: 400 }
        );
      }
      updatedOrder = await updateMarketplaceOrderStatus(
        orderId,
        "SHIPPED",
        {
          trackingNumber,
          courierName: courierName || "J&T Express",
          adminNotes: notes,
        },
        actor
      );
    } else if (action === "cancel") {
      updatedOrder = await updateMarketplaceOrderStatus(
        orderId,
        "CANCELLED",
        {
          cancellationReason: cancellationReason || "Dibatalkan oleh Admin CS",
          adminNotes: notes,
        },
        actor
      );
    } else if (action === "complete") {
      updatedOrder = await updateMarketplaceOrderStatus(
        orderId,
        "COMPLETED",
        { adminNotes: notes },
        actor
      );
    } else if (action === "update_status") {
      if (!newStatus) {
        return NextResponse.json(
          { success: false, error: "Status baru wajib dipilih." },
          { status: 400 }
        );
      }
      updatedOrder = await updateMarketplaceOrderStatus(
        orderId,
        newStatus,
        extra,
        actor
      );
    } else {
      return NextResponse.json(
        { success: false, error: `Aksi '${action}' tidak dikenal.` },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      order: updatedOrder,
      message: "Status pesanan berhasil diperbarui.",
    });
  } catch (err: any) {
    console.error("Error updating admin marketplace order:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal memperbarui pesanan." },
      { status: 500 }
    );
  }
}
