import { NextResponse } from "next/server";
import { authenticateAdminRequest } from "@/lib/auth/guard";
import {
  getMarketplaceProducts,
  getInventoryLedger,
  updateMarketplaceVariantStock,
} from "@/lib/marketplace/repository";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const [{ products }, ledger] = await Promise.all([
      getMarketplaceProducts(),
      getInventoryLedger(),
    ]);

    // Flat map variants for easy inventory management
    const inventoryItems = products.flatMap((p) =>
      p.variants.map((v) => ({
        productId: p.id,
        productName: p.name,
        productSku: p.sku,
        productImage: v.image || p.coverImage,
        shape: p.shape,
        variantId: v.id,
        variantColor: v.colorName,
        variantSku: v.variantSku,
        stock: v.stock,
        reservedStock: v.reservedStock || 0,
        isActive: v.isActive,
      }))
    );

    return NextResponse.json({
      success: true,
      inventory: inventoryItems,
      ledger: ledger.slice(0, 100),
    });
  } catch (err: any) {
    console.error("Error fetching admin inventory:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal memuat data inventori" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const body = await req.json();
    const { productId, variantId, newStock, changeType, notes } = body;

    if (!productId || !variantId || newStock === undefined) {
      return NextResponse.json(
        { success: false, error: "Product ID, Variant ID, dan stok baru wajib diisi." },
        { status: 400 }
      );
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "";

    const result = await updateMarketplaceVariantStock(
      productId,
      variantId,
      Number(newStock),
      changeType || "manual_adjustment",
      notes,
      {
        userId: auth.user.id,
        userName: auth.user.name,
        userEmail: auth.user.email,
        ipAddress: ip,
        userAgent,
      }
    );

    return NextResponse.json({
      success: true,
      message: "Stok varian berhasil diperbarui dan dicatat dalam audit ledger.",
      updatedStock: result.updatedStock,
    });
  } catch (err: any) {
    console.error("Error updating inventory stock:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Gagal memperbarui stok" },
      { status: 500 }
    );
  }
}
