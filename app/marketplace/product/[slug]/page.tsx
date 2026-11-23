import { notFound } from "next/navigation";
import { Metadata } from "next";
import {
  getMarketplaceProductBySlug,
  getLensOptions,
  getMarketplaceSettings,
  getFeaturedMarketplaceProducts,
} from "@/lib/marketplace/repository";
import ProductDetailClient from "@/components/marketplace/ProductDetailClient";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getMarketplaceProductBySlug(slug);

  if (!product) {
    return {
      title: "Produk Tidak Ditemukan | Optik I See You Marketplace",
    };
  }

  const priceFormatted = `Rp ${(product.promotionalPrice || product.basePrice).toLocaleString("id-ID")}`;

  return {
    title: `${product.name} | Optik I See You Marketplace`,
    description: `${product.name} (${product.sku}). ${product.shape} frame. Harga mulai ${priceFormatted}. Pesan online dengan pilihan lensa resep dokter resmi di Optik I See You.`,
    openGraph: {
      title: `${product.name} | Optik I See You Marketplace`,
      description: `${product.shape} frame kacamata berkualitas. Harga mulai ${priceFormatted}.`,
      images: [product.coverImage || product.images[0]],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getMarketplaceProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const [lensOptions, settings, featured] = await Promise.all([
    getLensOptions(),
    getMarketplaceSettings(),
    getFeaturedMarketplaceProducts(4),
  ]);

  const related = featured.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <ProductDetailClient
      product={product}
      lensOptions={lensOptions}
      settings={settings}
      relatedProducts={related}
    />
  );
}
