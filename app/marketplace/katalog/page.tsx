import { Suspense } from "react";
import { Metadata } from "next";
import { getMarketplaceProducts } from "@/lib/marketplace/repository";
import MarketplaceCatalogClient from "@/components/marketplace/MarketplaceCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Katalog Frame Kacamata | Optik I See You Marketplace",
  description:
    "Koleksi lengkap frame kacamata optik, titanium, acetate, dan sunglasses kekinian di Optik I See You. Filter bentuk wajah, material, dan harga.",
};

export default async function MarketplaceCatalogPage() {
  const { products } = await getMarketplaceProducts();

  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center text-xs text-stone-500">
          Memuat katalog kacamata...
        </div>
      }
    >
      <MarketplaceCatalogClient initialProducts={products} />
    </Suspense>
  );
}
