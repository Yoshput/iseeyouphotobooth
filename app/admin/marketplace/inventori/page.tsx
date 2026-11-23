import { Metadata } from "next";
import { getMarketplaceProducts, getInventoryLedger } from "@/lib/marketplace/repository";
import AdminInventoryClient from "@/components/admin/marketplace/AdminInventoryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Inventori & Stok Marketplace | Admin CMS Optik I See You",
};

export default async function AdminMarketplaceInventoryPage() {
  const [{ products }, ledger] = await Promise.all([
    getMarketplaceProducts(),
    getInventoryLedger(),
  ]);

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

  return <AdminInventoryClient initialInventory={inventoryItems} initialLedger={ledger} />;
}
