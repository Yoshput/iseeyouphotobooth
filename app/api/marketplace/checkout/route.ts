import { NextRequest, NextResponse } from "next/server";
import {
  getMarketplaceProductById,
  getAllLensOptions,
  getMarketplaceSettings,
  saveMarketplaceOrder,
  updateMarketplaceVariantStock,
} from "@/lib/marketplace/repository";
import {
  MarketplaceOrder,
  MarketplaceOrderItem,
  CustomerShippingAddress,
  PaymentMethod,
} from "@/lib/marketplace/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customer,
      items,
      courierName = "JNE",
      courierService = "Reguler (2-3 Hari)",
      paymentMethod = "QRIS",
      voucherCode,
    } = body;

    // 1. Validate Customer Address
    if (!customer || typeof customer !== "object") {
      return NextResponse.json(
        { success: false, error: "Data pengiriman tidak valid." },
        { status: 400 }
      );
    }

    const {
      fullName,
      phone,
      email,
      province,
      city,
      district,
      subdistrict,
      postalCode,
      fullAddress,
      notes,
      latitude,
      longitude,
      mapsUrl,
    } = customer;

    if (!fullName?.trim() || !phone?.trim() || !province?.trim() || !city?.trim() || !district?.trim() || !fullAddress?.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: "Harap lengkapi Nama, No. WhatsApp, Provinsi, Kota/Kabupaten, Kecamatan, dan Alamat Lengkap.",
        },
        { status: 400 }
      );
    }

    let cleanPhone = phone.trim().replace(/[^0-9]/g, "");
    if (cleanPhone.startsWith("0")) {
      cleanPhone = "62" + cleanPhone.slice(1);
    }

    // 2. Validate Items
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Keranjang belanja masih kosong." },
        { status: 400 }
      );
    }

    const lensOptions = await getAllLensOptions();
    const settings = await getMarketplaceSettings();

    let calculatedSubtotal = 0;
    const verifiedOrderItems: MarketplaceOrderItem[] = [];
    const stockAdjustments: { productId: string; variantId: string; newStock: number }[] = [];

    // 3. Server-Side Price & Stock Verification
    for (const item of items) {
      const product = await getMarketplaceProductById(item.productId);
      if (!product) {
        return NextResponse.json(
          { success: false, error: `Produk dengan ID ${item.productId} tidak ditemukan.` },
          { status: 400 }
        );
      }

      const variant = product.variants.find((v) => v.id === item.variantId);
      if (!variant) {
        return NextResponse.json(
          {
            success: false,
            error: `Varian warna ${item.variantColor || ""} untuk ${product.name} tidak ditemukan.`,
          },
          { status: 400 }
        );
      }

      const requestedQty = Math.max(1, parseInt(item.quantity, 10) || 1);
      if (variant.stock < requestedQty) {
        return NextResponse.json(
          {
            success: false,
            error: `Stok tidak mencukupi untuk ${product.name} (${variant.colorName}). Tersedia: ${variant.stock} unit.`,
          },
          { status: 400 }
        );
      }

      // Verified unit frame price
      const unitPrice =
        typeof product.promotionalPrice === "number" && product.promotionalPrice > 0
          ? product.promotionalPrice
          : product.basePrice;

      // Verified lens price
      let lensPrice = 0;
      let verifiedLensName: string | undefined = undefined;

      if (item.lensOptionId) {
        const lensOpt = lensOptions.find((l) => l.id === item.lensOptionId);
        if (lensOpt) {
          lensPrice = lensOpt.price;
          verifiedLensName = lensOpt.name;
        }
      }

      const itemTotal = (unitPrice + lensPrice) * requestedQty;
      calculatedSubtotal += itemTotal;

      verifiedOrderItems.push({
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        orderId: "", // filled after order code creation
        productId: product.id,
        productName: product.name,
        productSlug: product.slug,
        productImage: variant.image || product.coverImage,
        variantId: variant.id,
        variantColor: variant.colorName,
        variantSku: variant.variantSku,
        unitPrice,
        lensOptionId: item.lensOptionId || undefined,
        lensOptionName: verifiedLensName,
        lensPrice,
        quantity: requestedQty,
        totalPrice: itemTotal,
        prescriptionType: item.prescriptionType || "none",
        manualPrescription: item.manualPrescription,
        prescriptionFile: item.prescriptionFile,
      });

      // Prepare stock reduction
      stockAdjustments.push({
        productId: product.id,
        variantId: variant.id,
        newStock: variant.stock - requestedQty,
      });
    }

    // 4. Calculate Shipping Cost
    const freeShippingThreshold = settings.freeShippingThreshold || 500000;
    let shippingCost = calculatedSubtotal >= freeShippingThreshold ? 0 : (settings.manualShippingFee || 15000);

    // 5. Evaluate Optional Voucher
    let discount = 0;
    const cleanVoucher = voucherCode?.trim()?.toUpperCase();

    if (cleanVoucher) {
      if (cleanVoucher === "DISKON10") {
        discount = Math.min(50000, Math.round(calculatedSubtotal * 0.1));
      } else if (cleanVoucher === "ISEEYOU2026") {
        discount = 25000;
      } else if (cleanVoucher === "GRATISONGKIR") {
        shippingCost = 0;
      }
    }

    const grandTotal = Math.max(0, calculatedSubtotal + shippingCost - discount);

    // 6. Generate Unique Order Code e.g. ISY-261123-B84F
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const randomHex = Math.random().toString(36).substring(2, 6).toUpperCase();
    const orderCode = `ISY-${yy}${mm}${dd}-${randomHex}`;
    const orderId = `ord-${Date.now()}-${randomHex.toLowerCase()}`;
    const trackingToken = `trk-${Math.random().toString(36).slice(2, 12)}`;

    // Set orderId in items
    for (const item of verifiedOrderItems) {
      item.orderId = orderId;
    }

    const shippingAddress: CustomerShippingAddress = {
      fullName: fullName.trim(),
      phone: cleanPhone,
      email: email?.trim() || undefined,
      province: province.trim(),
      city: city.trim(),
      district: district.trim(),
      subdistrict: subdistrict?.trim() || undefined,
      postalCode: postalCode?.trim() || "",
      fullAddress: fullAddress.trim(),
      notes: notes?.trim() || undefined,
      latitude: typeof latitude === "number" ? latitude : undefined,
      longitude: typeof longitude === "number" ? longitude : undefined,
      mapsUrl: mapsUrl || (latitude && longitude ? `https://maps.google.com/?q=${latitude},${longitude}` : undefined),
    };

    const newOrder: MarketplaceOrder = {
      id: orderId,
      orderCode,
      trackingToken,
      customer: shippingAddress,
      items: verifiedOrderItems,
      subtotal: calculatedSubtotal,
      discount,
      shippingCost,
      courierName: courierName || "JNE",
      courierService: courierService || "Reguler",
      voucherCode: cleanVoucher || undefined,
      grandTotal,
      orderStatus: "WAITING_PAYMENT",
      paymentMethod: (paymentMethod as PaymentMethod) || "QRIS",
      paymentStatus: "PENDING",
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    // 7. Save Order to persistent store
    await saveMarketplaceOrder(newOrder);

    // 8. Deduct stock & log inventory ledger
    for (const adj of stockAdjustments) {
      try {
        await updateMarketplaceVariantStock(
          adj.productId,
          adj.variantId,
          adj.newStock,
          "order_placed",
          `Pesanan ${orderCode} oleh ${fullName}`,
          {
            userId: `cust-${orderCode}`,
            userEmail: cleanPhone,
            userName: fullName,
          }
        );
      } catch (err) {
        console.warn(`Failed to update stock for variant ${adj.variantId}:`, err);
      }
    }

    // 9. Prepare CS WhatsApp notification URL
    const csNumber = settings.csWhatsappNumber || "628214601328";
    const waText = encodeURIComponent(
      `Halo Admin Optik I See You, saya telah membuat pesanan di Belanja Online Optik I See You:\n\n` +
      `- *Kode Pesanan:* ${orderCode}\n` +
      `- *Nama Pemesan:* ${fullName}\n` +
      `- *Total Tagihan:* Rp ${grandTotal.toLocaleString("id-ID")}\n` +
      `- *Metode Bayar:* ${paymentMethod === "BCA_TRANSFER" ? "Transfer BCA" : "QRIS Statis"}\n` +
      `- *Tujuan:* ${city}, ${province}\n\n` +
      `Mohon dibantu konfirmasinya. Terima kasih.`
    );
    const whatsappConfirmationUrl = `https://wa.me/${csNumber}?text=${waText}`;

    return NextResponse.json({
      success: true,
      orderCode,
      trackingToken,
      paymentUrl: `/marketplace/pembayaran/${orderCode}?token=${trackingToken}`,
      whatsappConfirmationUrl,
      order: newOrder,
    });
  } catch (err: any) {
    console.error("Error creating marketplace order:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal memproses pesanan." },
      { status: 500 }
    );
  }
}
