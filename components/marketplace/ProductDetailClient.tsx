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
  ScanFace,
} from "lucide-react";
import { MarketplaceProduct, LensOption, MarketplaceSettings } from "@/lib/marketplace/types";
import { useMarketplaceCart } from "@/hooks/useMarketplaceCart";
import MarketplaceProductCard from "./MarketplaceProductCard";

const LENS_TIER_OPTIONS = [
  { id: "standard", label: "Lensa Standar" },
  { id: "premium", label: "Lensa Premium" },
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
  const [lensTier, setLensTier] = useState<"standard" | "premium">("standard");
  const [selectedLensId, setSelectedLensId] = useState<string>("lens-std-crmc");
  const [quantity, setQuantity] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);
  const [detailTab, setDetailTab] = useState<"material" | "ukuran" | "deskripsi">("material");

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

  // Pricing & Active Tier Lenses
  const framePrice = product.promotionalPrice || product.basePrice;
  const standardLenses = lensOptions.filter(
    (l) => l.id !== "lens-frame-only" && l.tier !== "premium"
  );
  const premiumLenses = lensOptions.filter((l) => l.tier === "premium");
  const activeTierLenses = lensTier === "premium" ? premiumLenses : standardLenses;
  const selectedLens =
    purchaseType === "frame_and_lens"
      ? activeTierLenses.find((l) => l.id === selectedLensId) || activeTierLenses[0] || null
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
      id: `${product.id}-${activeVariant?.id || "default"}-${purchaseType === "frame_and_lens" ? (selectedLens?.id || "lens") : "frame-only"}`,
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

      {/* Main Product Layout (Heykama-style: Clean Square Gallery Left, Compact Editorial Config Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Clean Square Studio Image */}
        <div className="space-y-3 lg:col-span-6">
          <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6]">
            <Image
              src={currentDisplayImage}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain p-6 sm:p-10 [filter:drop-shadow(0_18px_16px_rgba(20,25,22,0.16))_drop-shadow(0_3px_4px_rgba(20,25,22,0.08))] transition-all duration-300"
            />
          </div>

          {galleryImages.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border transition-all cursor-pointer ${
                    idx === activeImageIdx
                      ? "border-[#104735] ring-1 ring-[#104735] bg-white"
                      : "border-[#ECEAE4] bg-[#FAF9F6] hover:border-stone-400"
                  }`}
                >
                  <Image src={img} alt={`Preview ${idx + 1}`} fill className="object-contain p-1.5" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Configuration & Actions */}
        <div className="space-y-5 lg:col-span-6">
          {/* Title & Share */}
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#202923] tracking-tight leading-tight">
              {product.name}
            </h1>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E3DED2] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#747B75] hover:text-[#104735] hover:border-[#104735]/40 transition-colors shrink-0 cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>{copiedLink ? "Disalin!" : "Bagikan"}</span>
            </button>
          </div>

          {/* Metadata Row: Varian | SKU | Stok */}
          <div className="space-y-1.5 text-xs text-[#747B75]">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
              <span>
                Varian :{" "}
                <strong className="font-semibold text-[#202923] uppercase">
                  {activeVariant?.colorName || "Standard"}
                </strong>
              </span>
              <span>
                SKU :{" "}
                <strong className="font-semibold text-[#202923] tabular-nums">
                  {activeVariant?.variantSku || product.sku}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span>
                Stok : <strong className="font-semibold text-[#202923]">{currentStock} pcs</strong>
              </span>
              <span
                className={`inline-block rounded px-2 py-0.5 text-[10.5px] font-bold ${
                  isOutOfStock
                    ? "bg-rose-100 text-rose-700"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {isOutOfStock ? "Stok Habis" : "Tersedia"}
              </span>
            </div>
          </div>

          {/* Color Swatches (Heykama Square Swatches) */}
          {variants.length > 0 && (
            <div className="space-y-2 pt-1">
              <span className="block text-xs font-medium text-[#747B75]">Warna :</span>
              <div className="flex flex-wrap items-center gap-2">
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
                      title={v.colorName}
                      aria-label={`Pilih warna ${v.colorName}`}
                      className={`h-7 w-7 rounded-[4px] border transition-all cursor-pointer ${
                        isSelected
                          ? "border-[#104735] ring-2 ring-[#104735] ring-offset-2"
                          : "border-stone-300 hover:border-stone-500"
                      }`}
                      style={{ backgroundColor: v.colorHex || "#1A1A1A" }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Price Block (Strikethrough above, Bold Price + Discount Pill) */}
          <div className="pt-1">
            {hasDiscount && (
              <span className="block text-xs text-[#8A918B] line-through tabular-nums">
                Rp {(product.basePrice + lensPrice).toLocaleString("id-ID")}
              </span>
            )}
            <div className="flex items-center gap-2.5 mt-0.5">
              <span className="text-2xl sm:text-[28px] font-extrabold text-[#202923] tabular-nums">
                Rp {totalPricePerUnit.toLocaleString("id-ID")}
              </span>
              {hasDiscount && (
                <span className="rounded bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700 tabular-nums">
                  -{discountPercent}%
                </span>
              )}
            </div>
          </div>

          {/* Primary Compact Action Bar (Try-On + Qty + Cart + Beli Sekarang) */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {product.glassesId && (
              <Link
                href={`/try-on?frame=${product.glassesId}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E3DED2] bg-white hover:border-[#104735] hover:text-[#104735] px-3.5 py-2.5 text-xs font-semibold text-[#202923] transition-colors"
              >
                <ScanFace className="h-4 w-4 shrink-0" />
                <span>Coba Virtual</span>
              </Link>
            )}

            <div className="flex items-center rounded-lg border border-[#E3DED2] bg-white">
              <button
                type="button"
                disabled={quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-9 w-8 items-center justify-center text-xs font-bold text-stone-600 hover:bg-stone-50 disabled:opacity-40 cursor-pointer"
                aria-label="Kurangi kuantiti"
              >
                -
              </button>
              <span className="w-8 text-center text-xs font-bold text-[#202923] tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                disabled={quantity >= currentStock}
                onClick={() => setQuantity((q) => Math.min(currentStock, q + 1))}
                className="flex h-9 w-8 items-center justify-center text-xs font-bold text-stone-600 hover:bg-stone-50 disabled:opacity-40 cursor-pointer"
                aria-label="Tambah kuantiti"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => handleAddToCart(false)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E3DED2] bg-white px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                isOutOfStock
                  ? "text-stone-400 bg-stone-100 cursor-not-allowed"
                  : "text-[#104735] hover:border-[#104735]"
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
              <span>+ Keranjang</span>
            </button>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => handleAddToCart(true)}
              className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                isOutOfStock
                  ? "bg-stone-300 text-stone-500 cursor-not-allowed"
                  : "bg-[#104735] text-white hover:bg-[#0B3527]"
              }`}
            >
              <span>Beli Sekarang</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </button>
          </div>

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
                  Mulai +Rp 90.000
                </span>
              </button>
            </div>
          </div>

          {/* 2-Tier Lens Package Selector (Lensa Standar vs Lensa Premium HOYA) */}
          {purchaseType === "frame_and_lens" && (
            <div className="rounded-2xl border border-isy-line bg-[#FAF7F0] p-4 space-y-4 animate-in fade-in duration-200">
              {/* Step 1: Tier Category (2 separate options: Lensa Standar / Lensa Premium) */}
              <div className="space-y-2">
                <span className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                  1. Kategori Paket Lensa
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {LENS_TIER_OPTIONS.map((tier) => {
                    const isSelected = lensTier === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => {
                          setLensTier(tier.id);
                          const nextList = tier.id === "premium" ? premiumLenses : standardLenses;
                          if (nextList.length > 0) {
                            setSelectedLensId(nextList[0].id);
                          }
                        }}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition-all cursor-pointer ${
                          isSelected
                            ? "border-isy-emerald bg-white text-isy-emerald ring-1 ring-isy-emerald shadow-2xs"
                            : "border-isy-line/80 bg-white/70 text-isy-ink hover:bg-white"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            {tier.id === "premium" && (
                              <Image
                                src="/marketplace/hoya-logo.svg"
                                alt="HOYA"
                                width={48}
                                height={14}
                                unoptimized
                                className="h-3.5 w-auto object-contain shrink-0"
                              />
                            )}
                            <span className="text-xs font-bold">{tier.label}</span>
                          </div>
                          <p className="text-[10.5px] font-medium text-stone-500">
                            {tier.id === "premium" ? "Mulai +Rp 350.000" : "Mulai +Rp 90.000"}
                          </p>
                        </div>
                        {isSelected && <Check className="h-4 w-4 text-isy-emerald shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Lens Options for Selected Tier */}
              <div className="space-y-2">
                <span className="block text-[11px] font-bold text-stone-600 uppercase tracking-wider">
                  2. Pilihan {lensTier === "premium" ? "Lensa Premium (HOYA)" : "Lensa Standar"}
                </span>
                <div className="space-y-1.5">
                  {activeTierLenses.map((lens) => {
                    const isSelected = selectedLens?.id === lens.id;
                    return (
                      <button
                        key={lens.id}
                        type="button"
                        onClick={() => setSelectedLensId(lens.id)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs transition-all cursor-pointer ${
                          isSelected
                            ? "border-isy-emerald bg-white ring-1 ring-isy-emerald shadow-2xs"
                            : "border-isy-line/80 bg-white/70 hover:bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 text-left">
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                              isSelected
                                ? "border-isy-emerald bg-isy-emerald text-white"
                                : "border-stone-300 bg-white"
                            }`}
                          >
                            {isSelected && <Check className="h-2.5 w-2.5" />}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {lens.brandLogoUrl && (
                                <Image
                                  src={lens.brandLogoUrl}
                                  alt="HOYA"
                                  width={48}
                                  height={14}
                                  unoptimized
                                  className="h-3.5 w-auto object-contain shrink-0"
                                />
                              )}
                              <span className="font-bold text-isy-ink">{lens.name}</span>
                            </div>
                            {lens.features?.[0] && (
                              <p className="text-[10.5px] text-stone-500 truncate mt-0.5">
                                {lens.features[0]}
                              </p>
                            )}
                          </div>
                        </div>
                        <span className="font-bold text-isy-emerald tabular-nums shrink-0">
                          +Rp {lens.price.toLocaleString("id-ID")}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="text-[11px] text-stone-500 pt-0.5">
                * Ukuran minus, silinder, atau foto resep dokter diisi saat Checkout.
              </p>
            </div>
          )}

          {/* Direct WhatsApp CS Link */}
          <div className="pt-1">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#104735] underline underline-offset-4 hover:text-[#0B3527]"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Tanya CS WhatsApp atau cek estimasi ongkir ke kota Anda</span>
            </a>
          </div>
        </div>
      </div>

      {/* Heykama-style Clean Tabbed Info Section (Material / Ukuran / Deskripsi) */}
      <section className="border-t border-[#E3DED2] pt-6 space-y-5">
        <div className="flex items-center gap-8 border-b border-[#E3DED2]">
          {(
            [
              { id: "material", label: "Material" },
              { id: "ukuran", label: "Ukuran" },
              { id: "deskripsi", label: "Deskripsi" },
            ] as const
          ).map((tab) => {
            const active = detailTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDetailTab(tab.id)}
                className={`pb-3 text-xs sm:text-sm font-semibold transition-colors border-b-2 -mb-px cursor-pointer ${
                  active
                    ? "border-[#104735] text-[#104735]"
                    : "border-transparent text-[#747B75] hover:text-[#202923]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {detailTab === "material" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div className="rounded-xl border border-[#ECEAE4] bg-white p-4">
              <span className="text-[11px] text-[#747B75] block">Material Frame</span>
              <span className="font-bold text-[#202923] mt-0.5 block">
                {product.material || "High Quality Acetate / Metal"}
              </span>
            </div>
            <div className="rounded-xl border border-[#ECEAE4] bg-white p-4">
              <span className="text-[11px] text-[#747B75] block">Bentuk Frame</span>
              <span className="font-bold text-[#202923] mt-0.5 block">
                {product.shape}
              </span>
            </div>
            <div className="rounded-xl border border-[#ECEAE4] bg-white p-4">
              <span className="text-[11px] text-[#747B75] block">Kelengkapan</span>
              <span className="font-bold text-[#202923] mt-0.5 block">
                Hardcase &amp; Lap Microfiber Optik I See You
              </span>
            </div>
          </div>
        )}

        {detailTab === "ukuran" && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
            <div className="rounded-xl border border-[#ECEAE4] bg-white p-3.5">
              <span className="text-[11px] text-[#747B75] block">Lebar Lensa</span>
              <span className="font-bold text-[#104735] mt-0.5 block">
                {product.dimensions?.lensWidth ? `${product.dimensions.lensWidth} mm` : "Standar (50–52 mm)"}
              </span>
            </div>
            <div className="rounded-xl border border-[#ECEAE4] bg-white p-3.5">
              <span className="text-[11px] text-[#747B75] block">Nose Bridge</span>
              <span className="font-bold text-[#104735] mt-0.5 block">
                {product.dimensions?.bridgeWidth ? `${product.dimensions.bridgeWidth} mm` : "Standar (18–20 mm)"}
              </span>
            </div>
            <div className="rounded-xl border border-[#ECEAE4] bg-white p-3.5">
              <span className="text-[11px] text-[#747B75] block">Panjang Gagang</span>
              <span className="font-bold text-[#104735] mt-0.5 block">
                {product.dimensions?.templeLength ? `${product.dimensions.templeLength} mm` : "Standar (140–145 mm)"}
              </span>
            </div>
            <div className="rounded-xl border border-[#ECEAE4] bg-white p-3.5">
              <span className="text-[11px] text-[#747B75] block">Lebar Frame</span>
              <span className="font-bold text-[#104735] mt-0.5 block">
                {product.dimensions?.frameWidth ? `${product.dimensions.frameWidth} mm` : "Universal Fit"}
              </span>
            </div>
            <div className="rounded-xl border border-[#ECEAE4] bg-white p-3.5">
              <span className="text-[11px] text-[#747B75] block">Tinggi Frame</span>
              <span className="font-bold text-[#104735] mt-0.5 block">
                {product.dimensions?.lensHeight ? `${product.dimensions.lensHeight} mm` : "Medium"}
              </span>
            </div>
          </div>
        )}

        {detailTab === "deskripsi" && (
          <div className="rounded-xl border border-[#ECEAE4] bg-white p-5">
            <p className="text-xs sm:text-sm text-[#747B75] leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>
        )}
      </section>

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
