import { Metadata } from "next";
import { getMarketplaceProducts } from "@/lib/marketplace/repository";
import AdminProductsClient from "@/components/admin/marketplace/AdminProductsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Produk & Varian Marketplace | Admin CMS Optik I See You",
};

export default async function AdminMarketplaceProductsPage() {
  const { products } = await getMarketplaceProducts();

  return <AdminProductsClient initialProducts={products} />;
}
