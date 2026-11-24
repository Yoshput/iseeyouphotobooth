"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Eye, Sparkles } from "lucide-react";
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
  const [isHovered, setIsHovered] = useState(false);
  const { addToCart } = useMarketplaceCart();

  const variants = product.variants && product.variants.length > 0 ? product.variants : [];
  const activeVariant = variants[selectedVariantIdx];

  const primaryImage =
    (activeVariant && activeVariant.image) ||
    product.coverImage ||
    product.images[0] ||
    "/placeholder-glasses.png";

  const hoverImage =
    (product.images.length > 1 && product.images[1] !== primaryImage ? product.images[1] : null) ||
    (product.lifestyleImages && product.lifestyleImages.length > 0 ? product.lifestyleImages[0] : null) ||
    product.specsImage;

  const displayImage = isHovered && hoverImage ? hoverImage : primaryImage;

  const currentPrice = product.promotionalPrice || product.basePrice;
  const hasDiscount = product.promotionalPrice && product.promotionalPrice < product.basePrice;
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
      productImage: primaryImage,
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
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E6E3D9] bg-white shadow-2xs transition-all duration-300 hover:border-[#104735]/40 hover:shadow-lg"
    >
      <div>
        {/* Product Image Canvas (4:5 Aspect Ratio) */}
        <Link
          href={`/marketplace/product/${product.slug}`}
          className="relative block aspect-[4/5] w-full overflow-hidden bg-[#F7F4EC] border-b border-[#E6E3D9]"
        >
          {/* Discount / New Badge */}
          <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1.5">
            {hasDiscount && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#C23A3A] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
                Hemat {discountPercent}%
              </span>
            )}
            {product.isNewArrival && !hasDiscount && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#104735] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
                <Sparkles className="h-3 w-3 text-[#167B48]" />
                Baru
              </span>
            )}
            {product.shape && (
              <span className="inline-flex items-center rounded-full bg-white/95 backdrop-blur-xs px-2.5 py-0.5 text-[10px] font-semibold text-[#104735] border border-[#E6E3D9] shadow-2xs">
                {product.shape}
              </span>
            )}
          </div>

          {/* AR Try-On Tag if glassesId exists */}
          {product.glassesId && (
            <div className="absolute top-2.5 right-2.5 z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-xs px-2.5 py-0.5 text-[10px] font-bold text-[#104735] border border-[#167B48]/30 shadow-2xs">
                <span className="h-1.5 w-1.5 rounded-full bg-[#167B48] animate-pulse" />
                AR Ready
              </span>
            </div>
          )}

          {/* Main Image */}
          <Image
            src={displayImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain p-4 sm:p-5 transition-transform duration-500 ease-out group-hover:scale-105"
            loading="lazy"
          />

          {/* Out of Stock Overlay */}
          {isOutOfStock && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
              <span className="rounded-full bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#C23A3A] shadow-md">
                Stok Habis
              </span>
            </div>
          )}
        </Link>

        {/* Content Info */}
        <div className="p-3 sm:p-4.5">
          {/* SKU & Collection */}
          <div className="flex items-center justify-between text-[11px] text-[#68746D] mb-1">
            <span className="font-mono tracking-tight font-semibold text-[#68746D]">{product.sku}</span>
            {product.collectionName && (
              <span className="truncate max-w-[120px] text-[10px] text-[#68746D]/80 font-medium">
                {product.collectionName}
              </span>
            )}
          </div>

          {/* Title */}
          <Link href={`/marketplace/product/${product.slug}`} className="block group-hover:text-[#104735]">
            <h3 className="text-xs sm:text-sm font-bold text-[#263B32] line-clamp-1 transition-colors leading-snug">
              {product.name}
            </h3>
          </Link>

          {/* Price */}
          <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
            <span className="text-sm sm:text-base font-extrabold text-[#104735]">
              Rp {currentPrice.toLocaleString("id-ID")}
            </span>
            {hasDiscount && (
              <span className="text-[11px] sm:text-xs text-[#68746D]/70 line-through">
                Rp {product.basePrice.toLocaleString("id-ID")}
              </span>
            )}
          </div>

          {/* Color Swatches */}
          {variants.length > 0 && (
            <div className="mt-3 flex items-center gap-1.5 overflow-x-auto py-0.5 no-scrollbar">
              {variants.map((v, i) => {
                const isActive = i === selectedVariantIdx;
                return (
                  <button
                    key={v.id}
                    type="button"
                    title={v.colorName}
                    aria-label={`Pilih warna ${v.colorName}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedVariantIdx(i);
                    }}
                    className={`relative h-4.5 w-4.5 shrink-0 rounded-full border transition-all ${
                      isActive
                        ? "border-[#104735] scale-110 ring-2 ring-[#104735]/25"
                        : "border-[#E6E3D9] hover:scale-105"
                    }`}
                    style={{ backgroundColor: v.colorHex || "#555" }}
                  />
                );
              })}
              <span className="text-[10px] text-[#68746D] ml-1">
                {variants.length} warna
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-3 sm:p-4.5 pt-0">
        <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
          <Link
            href={`/marketplace/product/${product.slug}`}
            className="flex items-center justify-center gap-1 sm:gap-1.5 rounded-full border border-[#E6E3D9] bg-[#F7F4EC] px-2 py-2 text-[10.5px] sm:text-xs font-bold text-[#104735] hover:bg-white hover:border-[#104735] transition-all active:scale-95 touch-manipulation min-h-[36px] sm:min-h-[38px] whitespace-nowrap shadow-2xs"
          >
            <Eye className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Detail</span>
          </Link>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            className={`flex items-center justify-center gap-1 sm:gap-1.5 rounded-full px-2 py-2 text-[10.5px] sm:text-xs font-bold transition-all active:scale-95 touch-manipulation min-h-[36px] sm:min-h-[38px] whitespace-nowrap ${
              isOutOfStock
                ? "bg-stone-200 text-stone-400 cursor-not-allowed"
                : "bg-[#104735] text-white hover:bg-[#167B48] shadow-xs hover:shadow-md"
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">+ Keranjang</span>
          </button>
        </div>
      </div>
    </div>
  );
}
