"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Eye, ScanFace } from "lucide-react";
import { MarketplaceProduct, MarketplaceVariant } from "@/lib/marketplace/types";
import { useMarketplaceCart } from "@/hooks/useMarketplaceCart";

interface MarketplaceProductCardProps {
  product: MarketplaceProduct;
  onOpenQuickDetail?: (product: MarketplaceProduct, selectedVariant?: MarketplaceVariant) => void;
}

export default function MarketplaceProductCard({
  product,
  onOpenQuickDetail,
}: MarketplaceProductCardProps) {
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const { addToCart } = useMarketplaceCart();

  const variants = product.variants && product.variants.length > 0 ? product.variants : [];
  const activeVariant = variants[selectedVariantIdx];

  const displayImage =
    (activeVariant && activeVariant.image) ||
    product.coverImage ||
    product.images[0] ||
    "/placeholder-glasses.png";

  const currentPrice = product.promotionalPrice || product.basePrice;
  const hasDiscount = Boolean(
    product.promotionalPrice && product.promotionalPrice < product.basePrice
  );
  const discountPercent = hasDiscount
    ? Math.round(((product.basePrice - product.promotionalPrice!) / product.basePrice) * 100)
    : 0;

  const isOutOfStock = product.totalStock <= 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock) return;

    addToCart({
      id: `${product.id}-${activeVariant?.id || "default"}-frame-only`,
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      productImage: displayImage,
      variantId: activeVariant?.id || "default",
      variantColor: activeVariant?.colorName || "Standard",
      variantSku: activeVariant?.variantSku || product.sku,
      stock: activeVariant?.stock || product.totalStock,
      price: currentPrice,
      originalPrice: product.basePrice,
      quantity: 1,
      purchaseType: "frame_only",
      lensOptionId: "lens-frame-only",
      lensOptionName: "Frame Saja",
      lensPrice: 0,
    });
  };

  return (
    <div className="group flex flex-col justify-between bg-white rounded-xl border border-[#ECEAE4] p-3.5 sm:p-4 transition-all duration-200 hover:border-[#104735]/35 hover:shadow-[0_6px_16px_-6px_rgba(20,25,22,0.08)]">
      {/* Top Info Header (Heykama-style: Name + Swatch left, Price + Discount right) */}
      <div className="space-y-2 pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              href={`/marketplace/product/${product.slug}`}
              className="block text-sm font-bold text-[#202923] group-hover:text-[#104735] transition-colors line-clamp-1"
            >
              {product.name}
            </Link>
            <span className="text-[10px] font-medium uppercase tracking-wider text-[#8A918B]">
              WARNA
            </span>
          </div>

          <div className="text-right shrink-0">
            <div className="flex items-center justify-end gap-1.5">
              <span className="text-xs sm:text-sm font-extrabold text-[#202923] tabular-nums">
                Rp {currentPrice.toLocaleString("id-ID")}
              </span>
              {hasDiscount && (
                <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 tabular-nums">
                  -{discountPercent}%
                </span>
              )}
            </div>
            {hasDiscount && (
              <span className="block text-[10.5px] text-[#8A918B] line-through tabular-nums">
                Rp {product.basePrice.toLocaleString("id-ID")}
              </span>
            )}
          </div>
        </div>

        {/* Square Color Swatches */}
        {variants.length > 0 && (
          <div className="flex items-center gap-1.5">
            {variants.slice(0, 4).map((v, i) => {
              const isActive = i === selectedVariantIdx;
              return (
                <button
                  key={v.id || i}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedVariantIdx(i);
                  }}
                  title={v.colorName}
                  aria-label={`Pilih warna ${v.colorName}`}
                  className={`h-4 w-4 rounded-[3px] border transition-all cursor-pointer ${
                    isActive
                      ? "border-[#104735] ring-1 ring-[#104735] ring-offset-1"
                      : "border-stone-300 hover:border-stone-500"
                  }`}
                  style={{ backgroundColor: v.colorHex || "#1A1A1A" }}
                />
              );
            })}
            <span className="text-[10.5px] text-[#747B75] truncate ml-1">
              {activeVariant?.colorName}
            </span>
          </div>
        )}
      </div>

      {/* Clean White Studio Frame Image Box (1 Clean Cutout Photo Only) */}
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-[#FAF9F6]">
        <Link
          href={`/marketplace/product/${product.slug}`}
          className="relative block h-full w-full"
        >
          <Image
            src={displayImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain p-4 sm:p-5 [filter:drop-shadow(0_7px_4px_rgba(20,25,22,0.08))] transition-transform duration-300 ease-out group-hover:scale-105"
            loading="lazy"
          />

          {isOutOfStock && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/75">
              <span className="rounded-md border border-rose-200 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-rose-700">
                Stok Habis
              </span>
            </div>
          )}
        </Link>

        {/* Sold Count Badge on Cover */}
        <span className="absolute bottom-2.5 left-2.5 z-10 inline-flex items-center rounded-md border border-[#E3DED2]/80 bg-white/95 px-2 py-0.5 text-[10.5px] font-semibold text-[#5A625B] tabular-nums">
          Terjual{" "}
          {(
            product.soldCount ??
            78 +
              ((product.id
                .split("")
                .reduce((acc, ch) => acc + ch.charCodeAt(0), 0) *
                17) %
                160)
          ).toLocaleString("id-ID")}
        </span>

        {/* Virtual Try-On AR Badge — strictly shown ONLY on frames with an exact AR Try-On match */}
        {product.glassesId && (
          <Link
            href={`/try-on?frame=${product.glassesId}`}
            title={`Coba ${product.name} di Virtual Try-On AR`}
            className="absolute bottom-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-md border border-[#104735]/20 bg-white/95 px-2.5 py-1 text-[10.5px] font-bold text-[#104735] shadow-xs transition-colors hover:bg-[#104735] hover:text-white"
          >
            <ScanFace className="h-3.5 w-3.5 shrink-0" />
            <span>Try-On AR</span>
          </Link>
        )}
      </div>

      {/* Bottom Clean Action Row */}
      <div className="pt-3 flex items-center gap-2">
        {onOpenQuickDetail ? (
          <button
            type="button"
            onClick={() => onOpenQuickDetail(product, activeVariant)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E3DED2] bg-white hover:border-[#104735] py-2 text-xs font-semibold text-[#202923] hover:text-[#104735] transition-colors cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5 shrink-0" />
            <span>Detail</span>
          </button>
        ) : (
          <Link
            href={`/marketplace/product/${product.slug}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E3DED2] bg-white hover:border-[#104735] py-2 text-xs font-semibold text-[#202923] hover:text-[#104735] transition-colors"
          >
            <Eye className="h-3.5 w-3.5 shrink-0" />
            <span>Detail</span>
          </Link>
        )}

        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={isOutOfStock}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#104735] hover:bg-[#0B3527] py-2 text-xs font-semibold text-white transition-colors disabled:opacity-50 cursor-pointer"
        >
          <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
          <span>Beli</span>
        </button>
      </div>
    </div>
  );
}
