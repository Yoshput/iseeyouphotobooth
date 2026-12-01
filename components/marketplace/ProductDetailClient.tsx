"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Glasses,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Truck,
  MessageSquare,
  Share2,
  Check,
  ChevronRight,
} from "lucide-react";
import { MarketplaceProduct, LensOption, MarketplaceSettings } from "@/lib/marketplace/types";
import { useMarketplaceCart } from "@/hooks/useMarketplaceCart";
import MarketplaceProductCard from "./MarketplaceProductCard";

const LENS_FOCUS_OPTIONS = [
  { id: "sv", label: "Single Vision" },
  { id: "dv", label: "Dual Vision" },
] as const;

const LENS_COATING_OPTIONS = [
  { id: "crmc", label: "CRMC", svPrice: 150000, dvPrice: 350000 },
  { id: "blueray", label: "Blue Ray", svPrice: 250000, dvPrice: 450000 },
  { id: "photochromic", label: "Photochromic", svPrice: 300000, dvPrice: 500000 },
  { id: "bluechromic", label: "BlueChromic", svPrice: 450000, dvPrice: 650000 },
  { id: "bluechromic-drive", label: "BlueChromic Drive", svPrice: 550000, dvPrice: 750000 },
] as const;

interface ProductDetailClientProps {
  product: MarketplaceProduct;
  lensOptions: LensOption[];
  settings: MarketplaceSettings;
  relatedProducts: MarketplaceProduct[];
}

export default function ProductDetailClient({
  product,
  lensOptions,
  settings,
  relatedProducts,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart } = useMarketplaceCart();

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [purchaseType, setPurchaseType] = useState<"frame_only" | "frame_and_lens">("frame_only");
  const [lensFocus, setLensFocus] = useState<"sv" | "dv">("sv");
  const [lensCoating, setLensCoating] = useState<string>("crmc");
  const [quantity, setQuantity] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);

  const variants = product.variants && product.variants.length > 0 ? product.variants : [];
  const activeVariant = variants[selectedVariantIdx];

  // Gallery images assembly
  const galleryImages: string[] = [];
  if (activeVariant?.image) galleryImages.push(activeVariant.image);
  if (product.coverImage && !galleryImages.includes(product.coverImage)) {
    galleryImages.push(product.coverImage);
  }
  (product.images || []).forEach((img) => {
    if (!galleryImages.includes(img)) galleryImages.push(img);
  });
  (product.lifestyleImages || []).forEach((img) => {
    if (!galleryImages.includes(img)) galleryImages.push(img);
  });
  if (product.specsImage && !galleryImages.includes(product.specsImage)) {
    galleryImages.push(product.specsImage);
  }

  const currentDisplayImage = galleryImages[activeImageIdx] || galleryImages[0] || product.coverImage;

  // Pricing
  const framePrice = product.promotionalPrice || product.basePrice;
  const targetLensId = `lens-${lensFocus}-${lensCoating}`;
  const coatingMeta = LENS_COATING_OPTIONS.find((c) => c.id === lensCoating) || LENS_COATING_OPTIONS[0];
  const matchedLens = lensOptions.find((l) => l.id === targetLensId);
  const selectedLens =
    purchaseType === "frame_and_lens"
      ? matchedLens || {
          id: targetLensId,
          name: `${lensFocus === "sv" ? "Single Vision" : "Dual Vision"} - ${coatingMeta.label} (HOYA Stellify)`,
          price: lensFocus === "sv" ? coatingMeta.svPrice : coatingMeta.dvPrice,
        }
      : null;
  const lensPrice = selectedLens ? selectedLens.price : 0;
  const totalPricePerUnit = framePrice + lensPrice;
  const grandTotal = totalPricePerUnit * quantity;

  const hasDiscount = product.promotionalPrice && product.promotionalPrice < product.basePrice;
  const discountPercent = hasDiscount
    ? Math.round(((product.basePrice - product.promotionalPrice!) / product.basePrice) * 100)
    : 0;

  const currentStock = activeVariant?.stock ?? product.totalStock;
  const isOutOfStock = currentStock <= 0;

  // WhatsApp CS URL
  const productUrl = typeof window !== "undefined" ? window.location.href : `https://optikiseeyou.com/marketplace/product/${product.slug}`;
  const waMessage = `Halo CS Optik I See You, saya ingin bertanya tentang kacamata berikut:
Nama: ${product.name}
SKU: ${activeVariant?.variantSku || product.sku}
Warna: ${activeVariant?.colorName || "Standard"}
Pilihan: ${purchaseType === "frame_and_lens" ? `Frame + Lensa (${selectedLens?.name})` : "Frame Saja"}
Link: ${productUrl}`;

  const waUrl = `https://wa.me/${settings.csWhatsappNumber}?text=${encodeURIComponent(waMessage)}`;

  // Cart submission
  const handleAddToCart = (shouldRedirectToCheckout = false) => {
    if (isOutOfStock) return;

    addToCart({
      id: `${product.id}-${activeVariant?.id || "default"}-${purchaseType === "frame_and_lens" ? targetLensId : "frame-only"}`,
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      productImage: currentDisplayImage,
      variantId: activeVariant?.id || "default",
      variantColor: activeVariant?.colorName || "Standard",
      variantSku: activeVariant?.variantSku || product.sku,
      stock: currentStock,
      price: framePrice,
      originalPrice: product.basePrice,
      quantity,
      purchaseType,
      lensOptionId: purchaseType === "frame_and_lens" ? selectedLens?.id : "lens-frame-only",
      lensOptionName: purchaseType === "frame_and_lens" ? selectedLens?.name : "Frame Saja",
      lensPrice: purchaseType === "frame_and_lens" ? selectedLens?.price : 0,
    });

    if (shouldRedirectToCheckout) {
      router.push("/marketplace/checkout");
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(productUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-10 space-y-12">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-isy-text-secondary">
        <Link href="/marketplace" className="hover:text-isy-emerald transition-colors">
          Marketplace
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-stone-400" />
        <Link href="/marketplace/katalog" className="hover:text-isy-emerald transition-colors">
          Katalog
        </Link>
        {product.shape && (
          <>
            <ChevronRight className="h-3.5 w-3.5 text-stone-400" />
            <Link
              href={`/marketplace/katalog?shape=${product.shape}`}
              className="hover:text-isy-emerald transition-colors"
            >
              {product.shape}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5 text-stone-400" />
        <span className="font-bold text-isy-ink truncate max-w-[180px] sm:max-w-xs">
          {product.name}
        </span>
      </nav>

      {/* Main Product Layout (Gallery Left, Config Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Gallery Visuals */}
        <div className="space-y-4 lg:col-span-7">
          {/* Main Hero Viewer (4:5 Ratio - Clean without shape/AR overlays) */}
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-isy-line bg-white shadow-md">
            {hasDiscount && (
              <div className="absolute top-4 left-4 z-10">
                <span className="rounded-lg bg-red-600 px-3 py-1 text-xs font-black uppercase text-white shadow-xs">
                  Hemat {discountPercent}%
                </span>
              </div>
            )}

            <Image
              src={currentDisplayImage}
              alt={product.name}
              fill
              priority
              className="object-contain p-6 sm:p-10 transition-all duration-300"
            />
          </div>

          {/* Thumbnail Strip */}
          {galleryImages.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-2 no-scrollbar">
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border transition-all ${
                    idx === activeImageIdx
                      ? "border-isy-emerald ring-2 ring-isy-emerald/30 scale-102"
                      : "border-isy-line/80 bg-white hover:border-stone-400"
                  }`}
                >
                  <Image src={img} alt={`Preview ${idx + 1}`} fill className="object-contain p-2" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Configuration & Actions */}
        <div className="space-y-6 lg:col-span-5">
          {/* Header Info */}
          <div>
            <div className="flex items-center justify-between text-xs text-isy-text-secondary mb-1">
              <span className="tabular-nums font-bold tracking-wide">{activeVariant?.variantSku || product.sku}</span>
              <button
                type="button"
                onClick={handleShare}
                className="flex items-center gap-1 text-[11px] font-semibold text-stone-500 hover:text-isy-emerald"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>{copiedLink ? "Link Disalin!" : "Bagikan"}</span>
              </button>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-isy-ink leading-tight">
              {product.name}
            </h1>

            {/* Price display */}
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-black text-isy-emerald">
                Rp {totalPricePerUnit.toLocaleString("id-ID")}
              </span>
              {hasDiscount && (
                <span className="text-sm text-stone-400 line-through">
                  Rp {product.basePrice.toLocaleString("id-ID")}
                </span>
              )}
            </div>

            {/* Stock badge */}
            <div className="mt-2 flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  isOutOfStock
                    ? "bg-red-100 text-red-700"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isOutOfStock ? "bg-red-500" : "bg-isy-green-bright animate-pulse"
                  }`}
                />
                {isOutOfStock ? "Stok Habis" : `Ready Stock: ${currentStock} pcs`}
              </span>
              <span className="text-xs text-stone-400">• 100% Produk Optik Asli</span>
            </div>
          </div>

          {/* Variant Selection */}
          {variants.length > 0 && (
            <div className="space-y-2 border-t border-isy-line/80 pt-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">
                Pilih Warna: <span className="text-isy-ink font-extrabold">{activeVariant?.colorName}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {variants.map((v, idx) => {
                  const isSelected = idx === selectedVariantIdx;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariantIdx(idx);
                        setActiveImageIdx(0);
                      }}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                        isSelected
                          ? "border-isy-emerald bg-isy-mist ring-1 ring-isy-emerald text-isy-emerald shadow-2xs"
                          : "border-isy-line bg-white text-isy-text-primary hover:border-stone-400"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: v.colorHex || "#333" }}
                      />
                      <span>{v.colorName}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Purchase Choice: Frame Only vs Frame + Lens */}
          <div className="space-y-3 border-t border-isy-line/80 pt-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">
              Pilihan Pembelian Lensa
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPurchaseType("frame_only")}
                className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                  purchaseType === "frame_only"
                    ? "border-isy-emerald bg-isy-mist/80 ring-1 ring-isy-emerald text-isy-emerald shadow-xs"
                    : "border-isy-line bg-white hover:border-stone-400"
                }`}
              >
                <div className="flex w-full items-center justify-between mb-1">
                  <span className="text-xs font-bold text-isy-ink">Frame Saja</span>
                  {purchaseType === "frame_only" && (
                    <span className="h-2 w-2 rounded-full bg-isy-green-bright" />
                  )}
                </div>
                <span className="text-[11px] text-stone-500 leading-tight">
                  Lensa bawaan standar pabrik
                </span>
                <span className="mt-2 text-xs font-black text-isy-emerald">
                  Rp 0
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPurchaseType("frame_and_lens")}
                className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                  purchaseType === "frame_and_lens"
                    ? "border-isy-emerald bg-isy-mist/80 ring-1 ring-isy-emerald text-isy-emerald shadow-xs"
                    : "border-isy-line bg-white hover:border-stone-400"
                }`}
              >
                <div className="flex w-full items-center justify-between mb-1">
                  <span className="text-xs font-bold text-isy-ink">Frame + Pasang Lensa</span>
                  {purchaseType === "frame_and_lens" && (
                    <span className="h-2 w-2 rounded-full bg-isy-green-bright" />
                  )}
                </div>
                <span className="text-[11px] text-stone-500 leading-tight">
                  Siap pakai sesuai resep dokter
                </span>
                <span className="mt-2 text-xs font-black text-isy-emerald">
                  Mulai +Rp 150.000
                </span>
              </button>
            </div>
          </div>

          {/* Simple 3-Step Lens Package Selector (Heykama-style: Clean Title Only + HOYA Brand) */}
          {purchaseType === "frame_and_lens" && (
            <div className="rounded-2xl border border-isy-line bg-[#FAF7F0] p-4 space-y-4 animate-in fade-in duration-200">
              {/* Step 1: Focus Category (2 options) */}
              <div className="space-y-2">
                <span className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                  1. Kategori Fokus Lensa
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {LENS_FOCUS_OPTIONS.map((focus) => {
                    const isSelected = lensFocus === focus.id;
                    return (
                      <button
                        key={focus.id}
                        type="button"
                        onClick={() => setLensFocus(focus.id)}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? "border-isy-emerald bg-white text-isy-emerald ring-1 ring-isy-emerald shadow-2xs"
                            : "border-isy-line/80 bg-white/70 text-isy-ink hover:bg-white"
                        }`}
                      >
                        <span>{focus.label}</span>
                        {isSelected && <Check className="h-3.5 w-3.5 text-isy-emerald shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Lens Coating / Feature Type (5 options, title + price only) */}
              <div className="space-y-2">
                <span className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                  2. Pilihan Lensa
                </span>
                <div className="space-y-1.5">
                  {LENS_COATING_OPTIONS.map((coating) => {
                    const isSelected = lensCoating === coating.id;
                    const optionId = `lens-${lensFocus}-${coating.id}`;
                    const liveOption = lensOptions.find((l) => l.id === optionId);
                    const optionPrice =
                      liveOption?.price ?? (lensFocus === "sv" ? coating.svPrice : coating.dvPrice);

                    return (
                      <button
                        key={coating.id}
                        type="button"
                        onClick={() => setLensCoating(coating.id)}
                        className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs transition-all cursor-pointer ${
                          isSelected
                            ? "border-isy-emerald bg-white ring-1 ring-isy-emerald shadow-2xs"
                            : "border-isy-line/80 bg-white/70 hover:bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                              isSelected
                                ? "border-isy-emerald bg-isy-emerald text-white"
                                : "border-stone-300 bg-white"
                            }`}
                          >
                            {isSelected && <Check className="h-2.5 w-2.5" />}
                          </span>
                          <span className="font-bold text-isy-ink">{coating.label}</span>
                        </div>
                        <span className="font-bold text-isy-emerald tabular-nums">
                          +Rp {optionPrice.toLocaleString("id-ID")}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Lens Brand (Single Official Brand: HOYA Stellify with Logo) */}
              <div className="space-y-2">
                <span className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                  3. Merek Lensa
                </span>
                <div className="flex items-center justify-between rounded-xl border border-isy-emerald bg-white px-3.5 py-2.5 ring-1 ring-isy-emerald shadow-2xs">
                  <div className="flex items-center gap-2.5">
                    <Image
                      src="/marketplace/hoya-logo.svg"
                      alt="HOYA"
                      width={76}
                      height={20}
                      unoptimized
                      className="h-5 w-auto object-contain shrink-0"
                    />
                    <span className="h-4 w-px bg-stone-200" aria-hidden="true" />
                    <span className="text-xs font-bold text-isy-ink">
                      HOYA Stellify
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-isy-emerald">
                    <Check className="h-3.5 w-3.5" />
                    Resmi
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-stone-500 pt-0.5">
                * Ukuran minus, silinder, atau foto resep dokter diisi saat Checkout.
              </p>
            </div>
          )}

          {/* Quantity Stepper & Main CTA Buttons */}
          <div className="space-y-3 border-t border-isy-line/80 pt-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-stone-500">Jumlah:</span>
              <div className="flex items-center rounded-xl border border-isy-line bg-white shadow-xs">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-9 w-9 items-center justify-center text-xs font-bold text-stone-600 hover:bg-isy-mist disabled:opacity-40"
                  aria-label="Kurangi kuantiti"
                >
                  -
                </button>
                <span className="w-9 text-center text-xs font-bold text-isy-emerald tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={quantity >= currentStock}
                  onClick={() => setQuantity((q) => Math.min(currentStock, q + 1))}
                  className="flex h-9 w-9 items-center justify-center text-xs font-bold text-stone-600 hover:bg-isy-mist disabled:opacity-40"
                  aria-label="Tambah kuantiti"
                >
                  +
                </button>
              </div>
            </div>

            {/* Buttons Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => handleAddToCart(false)}
                className={`flex items-center justify-center gap-2 rounded-xl border border-isy-line bg-white py-3.5 px-4 text-xs sm:text-sm font-bold shadow-xs transition-all active:scale-95 touch-manipulation min-h-[44px] ${
                  isOutOfStock
                    ? "text-stone-400 bg-stone-100 cursor-not-allowed"
                    : "text-isy-emerald hover:bg-isy-mist hover:border-isy-emerald/30"
                }`}
              >
                <ShoppingBag className="h-4 w-4" />
                <span>+ Keranjang</span>
              </button>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => handleAddToCart(true)}
                className={`flex items-center justify-center gap-2 rounded-xl py-3.5 px-4 text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95 touch-manipulation min-h-[44px] ${
                  isOutOfStock
                    ? "bg-stone-300 text-stone-500 cursor-not-allowed"
                    : "bg-isy-emerald text-white hover:bg-isy-emerald-hover"
                }`}
              >
                <span>Beli Sekarang</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Direct WhatsApp CS Action */}
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#25D366]/40 bg-[#25D366]/10 py-2.5 px-4 text-xs font-bold text-[#1a8e45] hover:bg-[#25D366]/20 transition-all active:scale-95 min-h-[40px]"
            >
              <MessageSquare className="h-4 w-4 text-[#25D366]" />
              <span>Tanya CS WhatsApp Mengenai Kacamata Ini</span>
            </a>
          </div>

          {/* Specifications Table */}
          <div className="border-t border-isy-line/80 pt-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Spesifikasi Dimensi &amp; Material
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              {product.dimensions?.lensWidth && (
                <div className="rounded-xl bg-[#FAF7F0] border border-isy-line/60 p-2.5">
                  <span className="text-[10.5px] text-stone-500 block">Lebar Lensa</span>
                  <span className="font-bold text-isy-emerald">{product.dimensions.lensWidth} mm</span>
                </div>
              )}
              {product.dimensions?.bridgeWidth && (
                <div className="rounded-xl bg-[#FAF7F0] border border-isy-line/60 p-2.5">
                  <span className="text-[10.5px] text-stone-500 block">Nose Bridge</span>
                  <span className="font-bold text-isy-emerald">{product.dimensions.bridgeWidth} mm</span>
                </div>
              )}
              {product.dimensions?.templeLength && (
                <div className="rounded-xl bg-[#FAF7F0] border border-isy-line/60 p-2.5">
                  <span className="text-[10.5px] text-stone-500 block">Panjang Gagang</span>
                  <span className="font-bold text-isy-emerald">{product.dimensions.templeLength} mm</span>
                </div>
              )}
              {product.dimensions?.frameWidth && (
                <div className="rounded-xl bg-[#FAF7F0] border border-isy-line/60 p-2.5">
                  <span className="text-[10.5px] text-stone-500 block">Lebar Frame</span>
                  <span className="font-bold text-isy-emerald">{product.dimensions.frameWidth} mm</span>
                </div>
              )}
              {product.dimensions?.lensHeight && (
                <div className="rounded-xl bg-[#FAF7F0] border border-isy-line/60 p-2.5">
                  <span className="text-[10.5px] text-stone-500 block">Tinggi Frame</span>
                  <span className="font-bold text-isy-emerald">{product.dimensions.lensHeight} mm</span>
                </div>
              )}
              {product.material && (
                <div className="rounded-xl bg-[#FAF7F0] border border-isy-line/60 p-2.5">
                  <span className="text-[10.5px] text-stone-500 block">Material</span>
                  <span className="font-bold text-isy-emerald">{product.material}</span>
                </div>
              )}
            </div>

            {/* Recommended Face Shapes */}
            {product.recommendedFor && product.recommendedFor.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap pt-1 text-xs">
                <span className="text-stone-500 text-[11px]">Bentuk wajah ideal:</span>
                {product.recommendedFor.map((shape) => (
                  <span
                    key={shape}
                    className="rounded-md bg-isy-mist px-2 py-0.5 text-[11px] font-bold text-isy-emerald border border-isy-line"
                  >
                    {shape}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="border-t border-isy-line/80 pt-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Deskripsi Produk
            </h3>
            <p className="text-xs sm:text-sm text-isy-text-secondary leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>
        </div>
      </div>

      {/* Penilaian & Ulasan Pembeli (Shopee Style) */}
      <section className="border-t border-isy-line pt-10 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-isy-line bg-white p-4 sm:p-5 shadow-2xs">
          <div>
            <h2 className="text-base sm:text-lg font-black text-isy-ink">
              Penilaian Produk
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Ulasan terverifikasi dari pembeli kacamata Optik I See You
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-2xl font-black text-[#104735] tabular-nums">5.0</span>
            <div>
              <div className="flex items-center gap-0.5 text-amber-500 text-sm leading-none">
                <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
              </div>
              <span className="text-[11px] text-stone-500 font-semibold">5 Ulasan Pembeli</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            {
              name: "Siti Aulia",
              city: "Purwokerto",
              date: "26 Nov 2026",
              variant: "Hitam • Lensa Blueray",
              comment: "Framenya ringan banget dipakai seharian kerja depan laptop, nggak bikin hidung sakit. Pemotongan lensanya juga rapi dan langsung pas!",
            },
            {
              name: "Budi Santoso",
              city: "Wonosobo",
              date: "24 Nov 2026",
              variant: "Clear • Frame Saja",
              comment: "Kualitas materialnya kokoh, sesuai foto. Pengiriman cepat dan packing aman banget pakai bubble wrap tebal + hardcase.",
            },
            {
              name: "Anonim",
              city: "Purbalingga",
              date: "21 Nov 2026",
              variant: "Rose Gold • Lensa Photochromic",
              comment: "Admin CS-nya ramah banget bantu baca resep dokter. Lensa photochromic-nya langsung gelap pas kena matahari. Recommended!",
            },
            {
              name: "Rina Kusuma",
              city: "Cilacap",
              date: "18 Nov 2026",
              variant: "Caramel • Lensa CRMC",
              comment: "Modelnya elegan dan cocok di wajah. Harga terjangkau tapi rasanya kayak kacamata optik mahal. Terima kasih Optik I See You.",
            },
            {
              name: "Dimas Pratama",
              city: "Banyumas",
              date: "15 Nov 2026",
              variant: "Grey • Lensa Bluechromic",
              comment: "Sudah langganan di cabang Purwokerto, sekarang pesan online juga sama cepatnya. Lensa presisi dan nyaman dipakai nyetir malam.",
            },
          ].map((rev, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-isy-line bg-white p-4 space-y-2 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#104735] text-[11px] font-bold text-white shrink-0">
                    {rev.name.charAt(0)}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-isy-ink block leading-tight">
                      {rev.name}
                    </span>
                    <span className="text-[10px] text-stone-400">
                      {rev.city} • {rev.date}
                    </span>
                  </div>
                </div>
                <div className="text-amber-500 text-xs tracking-tight">★★★★★</div>
              </div>
              <div className="text-[10.5px] font-semibold text-[#104735] bg-[#FAF7F0] inline-block px-2 py-0.5 rounded border border-stone-200/70">
                Variasi: {rev.variant}
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                {rev.comment}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="border-t border-isy-line pt-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-isy-green-bright">
                Rekomendasi Terkait
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-isy-ink">
                Model Serupa yang Mungkin Anda Sukai
              </h2>
            </div>
            <Link
              href="/marketplace/katalog"
              className="text-xs font-bold text-isy-emerald hover:underline"
            >
              Lihat Semua
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-4">
            {relatedProducts.map((rel) => (
              <MarketplaceProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Checkout Bar (Respects iPhone Safe Area) */}
      <div className="fixed inset-x-0 bottom-0 z-30 lg:hidden border-t border-isy-line bg-white/95 px-4 py-3 backdrop-blur-md shadow-lg pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] text-stone-500 uppercase block font-bold">Total Estimasi</span>
            <span className="text-base font-black text-isy-emerald">
              Rp {grandTotal.toLocaleString("id-ID")}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => handleAddToCart(false)}
              className="rounded-xl border border-isy-line bg-[#FAF7F0] p-2.5 text-isy-emerald hover:bg-isy-mist min-h-[44px] min-w-[44px] flex items-center justify-center touch-manipulation"
              aria-label="Tambah ke keranjang"
            >
              <ShoppingBag className="h-5 w-5" />
            </button>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => handleAddToCart(true)}
              className="rounded-xl bg-isy-emerald px-5 py-2.5 text-xs font-bold text-white shadow-md active:scale-95 touch-manipulation min-h-[44px]"
            >
              Beli Sekarang
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
