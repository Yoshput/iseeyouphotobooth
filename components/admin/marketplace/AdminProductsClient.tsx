"use client";

import { useState, useEffect, ReactNode } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  Layers,
  Plus,
  Search,
  Edit2,
  Trash2,
  Check,
  X,
  AlertCircle,
  Eye,
  Sparkles,
  Boxes,
  Tag,
  CheckCircle2,
  Upload,
  Image as ImageIcon,
  RefreshCw,
} from "lucide-react";
import { MarketplaceProduct, MarketplaceVariant } from "@/lib/marketplace/types";

const PRESET_COLOR_OPTIONS = [
  "Caramel",
  "Hitam",
  "Clear",
  "Silver",
  "Rose Gold",
  "Gold",
  "Grey",
  "Coklat",
  "Green",
  "Hitam Rosegold",
  "Coklat Rose Gold",
  "Black RoseGold",
  "Brown RoseGold",
  "Black Silver",
  "Caramel Black",
  "Champagne",
];

// Portals modal dialogs directly into document.body to prevent containing block trap
function ModalPortal({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || typeof document === "undefined") return null;
  return createPortal(children, document.body);
}

interface AdminProductsClientProps {
  initialProducts: MarketplaceProduct[];
}

export default function AdminProductsClient({
  initialProducts,
}: AdminProductsClientProps) {
  const [products, setProducts] = useState<MarketplaceProduct[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [selectedShape, setSelectedShape] = useState("all");
  const [editingProduct, setEditingProduct] = useState<Partial<MarketplaceProduct> | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const resolveColorHex = (colorName: string): string => {
    const c = colorName.toLowerCase();
    if (c.includes("hitam") || c.includes("black") || c.includes("noir") || c.includes("obsidian")) return "#18181b";
    if (c.includes("hijau") || c.includes("green") || c.includes("emerald")) return "#104735";
    if (c.includes("abu") || c.includes("grey") || c.includes("gray")) return "#78716c";
    if (c.includes("coklat") || c.includes("brown") || c.includes("tortoise")) return "#78350f";
    if (c.includes("emas") || c.includes("gold")) return "#ca8a04";
    if (c.includes("silver") || c.includes("perak")) return "#9ca3af";
    if (c.includes("biru") || c.includes("blue") || c.includes("navy")) return "#1d4ed8";
    if (c.includes("merah") || c.includes("red") || c.includes("maroon")) return "#b91c1c";
    if (c.includes("pink") || c.includes("rose")) return "#ec4899";
    if (c.includes("putih") || c.includes("white") || c.includes("clear") || c.includes("bening")) return "#e7e5e4";
    return "#57534e";
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;

    setIsUploadingImage(true);
    setErrorMsg("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("category", "marketplace-products");
      formData.append("altText", editingProduct.name || file.name);

      const res = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.data?.url) {
        throw new Error(data.error || "Gagal mengunggah foto produk.");
      }

      const uploadedUrl = data.data.url as string;
      const existingImages = Array.isArray(editingProduct.images)
        ? editingProduct.images.filter((img) => img && img !== "/placeholder-glasses.png")
        : [];
      setEditingProduct({
        ...editingProduct,
        coverImage: uploadedUrl,
        images: [uploadedUrl, ...existingImages.filter((img) => img !== uploadedUrl)],
      });
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal mengunggah foto.");
    } finally {
      setIsUploadingImage(false);
      e.target.value = "";
    }
  };

  // Filtered products
  const filtered = products.filter((p) => {
    if (search.trim() !== "") {
      const q = search.toLowerCase().trim();
      const match =
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.shape.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (selectedShape !== "all" && p.shape.toLowerCase() !== selectedShape.toLowerCase()) {
      return false;
    }
    return true;
  });

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.isMarketplaceEligible).length;
  const lowStockProducts = products.filter((p) => p.totalStock < 5).length;
  const totalVariants = products.reduce((sum, p) => sum + (p.variants?.length || 0), 0);

  const handleOpenCreate = () => {
    setErrorMsg("");
    setEditingProduct({
      id: `prod-${Date.now()}`,
      name: "",
      sku: "",
      slug: "",
      shape: "Square",
      material: "High Quality Composite Acetate",
      basePrice: 250000,
      promotionalPrice: undefined,
      coverImage: "/placeholder-glasses.png",
      images: ["/placeholder-glasses.png"],
      description: "",
      isMarketplaceEligible: true,
      isFeatured: false,
      isNewArrival: true,
      variants: [
        {
          id: `var-${Date.now()}-1`,
          productId: `prod-${Date.now()}`,
          colorName: "Black",
          colorHex: "#111111",
          variantSku: "",
          stock: 10,
          isActive: true,
        },
      ],
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: MarketplaceProduct) => {
    setErrorMsg("");
    setEditingProduct(JSON.parse(JSON.stringify(p)));
    setIsModalOpen(true);
  };

  const handleAddVariant = () => {
    if (!editingProduct) return;
    const vIdx = (editingProduct.variants?.length || 0) + 1;
    const newVar: MarketplaceVariant = {
      id: `var-${editingProduct.id || Date.now()}-${vIdx}`,
      productId: editingProduct.id || "",
      colorName: `Warna ${vIdx}`,
      colorHex: "#555555",
      variantSku: `${editingProduct.sku || "ISY"}-${vIdx}`,
      stock: 10,
      isActive: true,
    };
    setEditingProduct({
      ...editingProduct,
      variants: [...(editingProduct.variants || []), newVar],
    });
  };

  const handleRemoveVariant = (vIdx: number) => {
    if (!editingProduct || !editingProduct.variants) return;
    const updated = editingProduct.variants.filter((_, i) => i !== vIdx);
    setEditingProduct({
      ...editingProduct,
      variants: updated,
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name || !editingProduct.sku || !editingProduct.basePrice) {
      setErrorMsg("Nama, SKU, dan Harga Dasar wajib diisi!");
      return;
    }

    setIsSaving(true);
    setErrorMsg("");

    try {
      // Auto-generate slug if empty
      const slug =
        editingProduct.slug?.trim() ||
        editingProduct.name
          .toLowerCase()
          .replace(/[^\w\s-]/g, "")
          .replace(/[\s_-]+/g, "-");

      const productToSave: MarketplaceProduct = {
        ...(editingProduct as MarketplaceProduct),
        slug,
        variants: editingProduct.variants || [],
      };

      const res = await fetch("/api/admin/marketplace/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: productToSave }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal menyimpan produk.");
      }

      // Update state
      setProducts((prev) => {
        const idx = prev.findIndex((p) => p.id === data.product.id);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = data.product;
          return updated;
        }
        return [data.product, ...prev];
      });

      setSuccessMsg("Produk berhasil disimpan!");
      setTimeout(() => setSuccessMsg(""), 3000);
      setIsModalOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan saat menyimpan.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async (productId: string, productName: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus produk "${productName}" dari Marketplace?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/marketplace/products?id=${productId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal menghapus produk.");
      }

      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setSuccessMsg(`Produk "${productName}" berhasil dihapus.`);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleToggleEligibility = async (p: MarketplaceProduct) => {
    const updated = { ...p, isMarketplaceEligible: !p.isMarketplaceEligible };
    try {
      const res = await fetch("/api/admin/marketplace/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: updated }),
      });
      if (res.ok) {
        setProducts((prev) => prev.map((item) => (item.id === p.id ? updated : item)));
      }
    } catch (err) {
      console.error("Toggle error:", err);
    }
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto pb-32 lg:pb-12">
      {/* ═══ COMPACT CONTROL PANE (Title, Metrics, Search & Horizontal Filters) ═══ */}
      <div className="sticky top-0 z-20 bg-isy-ivory pt-3 sm:pt-5 pb-3 -mx-3.5 sm:-mx-6 lg:-mx-8 px-3.5 sm:px-6 lg:px-8 border-b border-stone-200/80 shadow-2xs space-y-3">
        {/* Header Info & Primary CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-stone-900 leading-snug">
              Manajemen Produk &amp; Varian Marketplace
            </h1>
            <p className="text-[11px] sm:text-xs text-stone-600 mt-0.5 line-clamp-1 sm:line-clamp-none">
              Atur status jual frame kacamata, harga dasar, diskon promo, dan stok varian di toko online.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#104735] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-[#0E3D2E] transition-all active:scale-95 touch-manipulation min-h-[42px] cursor-pointer ios-tap-bounce shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>+ Tambah Produk Baru</span>
          </button>
        </div>

        {/* Metric Cards - Strict 76-84px Compact Height (2 Cols on Mobile, 4 on Desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
          {/* Stat 1: Total Produk */}
          <div className="rounded-2xl border border-stone-200/90 bg-white p-2.5 sm:p-3 shadow-2xs h-[76px] sm:h-[84px] flex flex-col justify-between">
            <div className="flex items-center justify-between text-stone-500">
              <span className="text-[10px] sm:text-[10.5px] font-bold uppercase tracking-wider truncate">
                Total Produk
              </span>
              <Boxes className="h-3.5 w-3.5 text-stone-400 shrink-0" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-black text-[#104735] font-mono leading-none">
                {totalProducts}
              </span>
              <span className="text-[10px] text-stone-400">model</span>
            </div>
            <span className="text-[9.5px] text-stone-400 truncate leading-none">
              Model terdaftar
            </span>
          </div>

          {/* Stat 2: Aktif di Toko */}
          <div className="rounded-2xl border border-stone-200/90 bg-white p-2.5 sm:p-3 shadow-2xs h-[76px] sm:h-[84px] flex flex-col justify-between">
            <div className="flex items-center justify-between text-stone-500">
              <span className="text-[10px] sm:text-[10.5px] font-bold uppercase tracking-wider truncate">
                Aktif di Toko
              </span>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-black text-[#167B48] font-mono leading-none">
                {activeProducts}
              </span>
              <span className="text-[10px] text-stone-400">live</span>
            </div>
            <span className="text-[9.5px] text-stone-400 truncate leading-none">
              Bisa di-checkout
            </span>
          </div>

          {/* Stat 3: Total Varian Warna */}
          <div className="rounded-2xl border border-stone-200/90 bg-white p-2.5 sm:p-3 shadow-2xs h-[76px] sm:h-[84px] flex flex-col justify-between">
            <div className="flex items-center justify-between text-stone-500">
              <span className="text-[10px] sm:text-[10.5px] font-bold uppercase tracking-wider truncate">
                Total Varian
              </span>
              <Layers className="h-3.5 w-3.5 text-stone-400 shrink-0" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-black text-[#104735] font-mono leading-none">
                {totalVariants}
              </span>
              <span className="text-[10px] text-stone-400">opsi</span>
            </div>
            <span className="text-[9.5px] text-stone-400 truncate leading-none">
              Pilihan warna ready
            </span>
          </div>

          {/* Stat 4: Stok Menipis */}
          <div className="rounded-2xl border border-stone-200/90 bg-white p-2.5 sm:p-3 shadow-2xs h-[76px] sm:h-[84px] flex flex-col justify-between">
            <div className="flex items-center justify-between text-stone-500">
              <span className="text-[10px] sm:text-[10.5px] font-bold uppercase tracking-wider truncate">
                Stok Menipis
              </span>
              <AlertCircle className={`h-3.5 w-3.5 shrink-0 ${lowStockProducts > 0 ? "text-amber-600" : "text-stone-300"}`} />
            </div>
            <div className="flex items-baseline gap-1">
              <span className={`text-xl sm:text-2xl font-black font-mono leading-none ${lowStockProducts > 0 ? "text-amber-700" : "text-stone-400"}`}>
                {lowStockProducts}
              </span>
              <span className="text-[10px] text-stone-400">kategori</span>
            </div>
            <span className="text-[9.5px] text-stone-400 truncate leading-none">
              Stok &lt; 5 pcs
            </span>
          </div>
        </div>

        {/* 100% Width Search Bar & Horizontal Shape Chips */}
        <div className="space-y-2">
          {/* Search Bar */}
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama kacamata, SKU, atau model..."
              className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:outline-hidden focus:border-[#104735] focus:ring-1 focus:ring-[#104735] shadow-2xs transition"
            />
          </div>

          {/* Horizontal Shape Filter Chips with Mobile Scroll */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {["all", "Cat-Eye", "Square", "Round", "Oval", "Browline"].map((shape) => {
              const isActive = selectedShape.toLowerCase() === shape.toLowerCase();
              const count =
                shape === "all"
                  ? products.length
                  : products.filter(
                      (p) => p.shape.toLowerCase() === shape.toLowerCase()
                    ).length;

              return (
                <button
                  key={shape}
                  type="button"
                  onClick={() => setSelectedShape(shape)}
                  className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition-all active:scale-95 touch-manipulation ios-tap-bounce cursor-pointer ${
                    isActive
                      ? "bg-[#104735] text-white shadow-2xs"
                      : "bg-white text-stone-600 border border-stone-200 hover:border-stone-300"
                  }`}
                >
                  <span>{shape === "all" ? "Semua Bentuk" : shape}</span>
                  <span
                    className={`ml-1 text-[10px] font-semibold ${
                      isActive ? "text-emerald-200" : "text-stone-400"
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Success Notification Banner */}
      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-800 animate-in fade-in">
          <Check className="h-4 w-4 text-[#167B48]" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* ═══ PRODUCT LIST (MOBILE-FIRST CARDS + DESKTOP TABLE) ═══ */}
      <div>
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center text-xs text-stone-500 shadow-2xs">
            <Boxes className="h-10 w-10 text-stone-300 mx-auto mb-2" />
            <p className="font-bold text-stone-700">Tidak ada produk ditemukan</p>
            <p className="text-stone-400 mt-0.5">Coba ubah kata kunci pencarian atau filter bentuk.</p>
          </div>
        ) : (
          <>
            {/* MOBILE PRODUCT CARDS (Full-Width Mobile Experience) */}
            <div className="space-y-3 md:hidden">
              {filtered.map((product) => {
                const price = product.promotionalPrice || product.basePrice;
                const hasPromo =
                  product.promotionalPrice && product.promotionalPrice < product.basePrice;

                return (
                  <div
                    key={product.id}
                    className="rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-2xs hover:border-[#104735]/40 transition-all space-y-3"
                  >
                    {/* Top Row: Thumbnail + Info */}
                    <div className="flex items-start gap-3">
                      {/* Product Thumbnail (76-88px proportional) */}
                      <div className="relative h-20 w-20 shrink-0 rounded-xl border border-stone-200/80 bg-[#FAF7F0] p-1.5 flex items-center justify-center overflow-hidden">
                        <Image
                          src={product.coverImage || product.images[0] || "/placeholder-glasses.png"}
                          alt={product.name}
                          fill
                          className="object-contain p-1 select-none"
                        />
                      </div>

                      {/* Info Column */}
                      <div className="flex-1 min-w-0">
                        {/* Badges: Shape + Status */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="rounded-md bg-stone-100 text-stone-600 text-[9.5px] font-bold px-2 py-0.5 border border-stone-200/60">
                            {product.shape}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold inline-flex items-center gap-1 ${
                              product.isMarketplaceEligible
                                ? "bg-emerald-50 text-[#104735] border border-emerald-200"
                                : "bg-stone-100 text-stone-500 border border-stone-200"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                product.isMarketplaceEligible ? "bg-[#167B48]" : "bg-stone-400"
                              }`}
                            />
                            <span>{product.isMarketplaceEligible ? "Aktif di Toko" : "Nonaktif"}</span>
                          </span>
                        </div>

                        {/* Title (Max 2 lines) */}
                        <h3 className="font-bold text-stone-900 text-xs sm:text-sm line-clamp-2 leading-snug mt-1.5">
                          {product.name}
                        </h3>

                        {/* SKU & Material */}
                        <p className="font-mono text-[10.5px] text-stone-400 mt-0.5 truncate">
                          SKU: {product.sku}
                        </p>

                        {/* Price & Stock Display */}
                        <div className="mt-1.5 flex items-baseline justify-between gap-2 flex-wrap">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-sm font-black text-[#104735] font-mono">
                              Rp {price.toLocaleString("id-ID")}
                            </span>
                            {hasPromo && (
                              <span className="text-[10px] text-stone-400 line-through font-mono">
                                Rp {product.basePrice.toLocaleString("id-ID")}
                              </span>
                            )}
                          </div>

                          <span
                            className={`text-[10.5px] font-bold font-mono px-2 py-0.5 rounded border ${
                              product.totalStock < 5
                                ? "bg-amber-50 text-amber-800 border-amber-200"
                                : "bg-stone-50 text-stone-700 border-stone-200"
                            }`}
                          >
                            Stok: {product.totalStock} pcs
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action Row: Toggle & Actions */}
                    <div className="pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleEligibility(product)}
                        className={`text-[11px] font-bold inline-flex items-center gap-1.5 transition touch-manipulation cursor-pointer ${
                          product.isMarketplaceEligible
                            ? "text-stone-500 hover:text-stone-800"
                            : "text-[#104735] hover:underline"
                        }`}
                      >
                        <span className={`h-2 w-2 rounded-full ${product.isMarketplaceEligible ? "bg-emerald-500 animate-pulse" : "bg-stone-300"}`} />
                        <span>{product.isMarketplaceEligible ? "Jadikan Nonaktif" : "Aktifkan ke Toko"}</span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(product)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-bold text-[#104735] hover:bg-stone-100 transition shadow-2xs active:scale-95 touch-manipulation min-h-[36px] cursor-pointer"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product.id, product.name)}
                          className="inline-flex items-center justify-center rounded-xl border border-stone-200 bg-white p-2 text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition active:scale-95 touch-manipulation min-h-[36px] min-w-[36px] shadow-2xs cursor-pointer"
                          title="Hapus produk"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* DESKTOP TABLE VIEW */}
            <div className="hidden md:block rounded-2xl border border-stone-200 bg-white shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-stone-800">
                  <thead className="bg-[#FAF7F0] border-b border-stone-200 text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                    <tr>
                      <th className="px-5 py-3.5">Produk</th>
                      <th className="px-4 py-3.5">Bentuk &amp; Bahan</th>
                      <th className="px-4 py-3.5">Harga Dasar / Promo</th>
                      <th className="px-4 py-3.5">Stok Varian</th>
                      <th className="px-4 py-3.5 text-center">Status Toko</th>
                      <th className="px-4 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filtered.map((product) => {
                      const price = product.promotionalPrice || product.basePrice;
                      const hasPromo =
                        product.promotionalPrice && product.promotionalPrice < product.basePrice;

                      return (
                        <tr key={product.id} className="hover:bg-stone-50/70 transition-colors">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="relative h-12 w-12 shrink-0 rounded-xl border border-stone-200 bg-[#FAF7F0] overflow-hidden">
                                <Image
                                  src={product.coverImage || product.images[0] || "/placeholder-glasses.png"}
                                  alt={product.name}
                                  fill
                                  className="object-contain p-1"
                                />
                              </div>
                              <div className="min-w-0">
                                <span className="font-bold text-stone-900 block truncate max-w-xs">
                                  {product.name}
                                </span>
                                <span className="font-mono text-[10.5px] text-stone-400 font-semibold block">
                                  SKU: {product.sku}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-3.5">
                            <span className="rounded bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-700 border border-stone-200 block w-fit mb-0.5">
                              {product.shape}
                            </span>
                            <span className="text-[11px] text-stone-500 block truncate max-w-[140px]">
                              {product.material || "Composite"}
                            </span>
                          </td>

                          <td className="px-4 py-3.5">
                            <span className="font-extrabold text-[#104735] font-mono block text-xs">
                              Rp {price.toLocaleString("id-ID")}
                            </span>
                            {hasPromo && (
                              <span className="text-[10px] text-stone-400 line-through font-mono block">
                                Rp {product.basePrice.toLocaleString("id-ID")}
                              </span>
                            )}
                          </td>

                          <td className="px-4 py-3.5">
                            <span
                              className={`font-mono font-bold block ${
                                product.totalStock < 5 ? "text-amber-600" : "text-stone-900"
                              }`}
                            >
                              {product.totalStock} pcs
                            </span>
                            <span className="text-[10.5px] text-stone-400 block">
                              {product.variants?.length || 0} varian warna
                            </span>
                          </td>

                          <td className="px-4 py-3.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleEligibility(product)}
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold transition-all cursor-pointer ${
                                product.isMarketplaceEligible
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                  : "bg-stone-100 text-stone-600 border border-stone-300"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  product.isMarketplaceEligible ? "bg-[#167B48]" : "bg-stone-400"
                                }`}
                              />
                              {product.isMarketplaceEligible ? "Aktif di Toko" : "Nonaktif"}
                            </button>
                          </td>

                          <td className="px-4 py-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(product)}
                                className="rounded-lg p-1.5 text-[#104735] hover:bg-stone-100 transition-colors cursor-pointer"
                                title="Edit produk"
                              >
                                <Edit2 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(product.id, product.name)}
                                className="rounded-lg p-1.5 text-stone-400 hover:text-red-600 transition-colors cursor-pointer"
                                title="Hapus produk"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Edit / Create Product Modal (Portaled cleanly to document.body) */}
      {isModalOpen && editingProduct && (
        <ModalPortal>
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
            <div
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />

            <div className="relative w-full max-w-2xl rounded-3xl border border-stone-200 bg-white shadow-2xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto admin-scrollbar my-auto">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3 mb-4">
                <h2 className="text-base font-black text-[#104735]">
                  {editingProduct.id?.startsWith("prod-") ? "Tambah Produk Baru" : "Edit Produk Marketplace"}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 transition cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

            {errorMsg && (
              <div className="mb-4 flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              {/* Product Basic Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-isy-ink block mb-1">Nama Produk *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name || ""}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="w-full rounded-xl border border-isy-line px-3 py-2"
                    placeholder="Contoh: Luna Cat Eye CF33013"
                  />
                </div>

                <div>
                  <label className="font-bold text-isy-ink block mb-1">SKU Produk *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.sku || ""}
                    onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                    className="w-full rounded-xl border border-isy-line px-3 py-2 font-mono uppercase"
                    placeholder="CF33013"
                  />
                </div>
              </div>

              {/* Shape, Material & Prices */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="font-bold text-isy-ink block mb-1">Bentuk Frame</label>
                  <select
                    value={editingProduct.shape || "Square"}
                    onChange={(e) => setEditingProduct({ ...editingProduct, shape: e.target.value })}
                    className="w-full rounded-xl border border-isy-line px-2.5 py-2"
                  >
                    <option value="Cat-Eye">Cat-Eye</option>
                    <option value="Square">Square</option>
                    <option value="Round">Round</option>
                    <option value="Oval">Oval</option>
                    <option value="Browline">Browline</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-isy-ink block mb-1">Material</label>
                  <input
                    type="text"
                    value={editingProduct.material || ""}
                    onChange={(e) => setEditingProduct({ ...editingProduct, material: e.target.value })}
                    className="w-full rounded-xl border border-isy-line px-2.5 py-2"
                    placeholder="Titanium / Acetate"
                  />
                </div>

                <div>
                  <label className="font-bold text-isy-ink block mb-1">Harga Dasar (Rp) *</label>
                  <input
                    type="number"
                    required
                    min="1000"
                    step="1000"
                    value={editingProduct.basePrice || 0}
                    onChange={(e) => setEditingProduct({ ...editingProduct, basePrice: Number(e.target.value) })}
                    className="w-full rounded-xl border border-isy-line px-2.5 py-2 font-mono font-bold text-isy-emerald"
                  />
                </div>

                <div>
                  <label className="font-bold text-isy-ink block mb-1">Harga Promo (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={editingProduct.promotionalPrice || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        promotionalPrice: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    className="w-full rounded-xl border border-isy-line px-2.5 py-2 font-mono"
                    placeholder="Kosongkan jika tdk ada promo"
                  />
                </div>
              </div>

              {/* Foto Produk Upload Section */}
              <div className="border-t border-isy-line pt-3 space-y-2.5">
                <span className="font-bold text-isy-emerald uppercase tracking-wider text-[11px] block">
                  Foto Produk Kacamata
                </span>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded-2xl bg-[#FAF7F0] p-3 border border-isy-line/80">
                  <div className="relative h-20 w-20 shrink-0 rounded-xl border border-stone-200 bg-white overflow-hidden flex items-center justify-center">
                    {editingProduct.coverImage ? (
                      <Image
                        src={editingProduct.coverImage}
                        alt={editingProduct.name || "Preview Produk"}
                        fill
                        className="object-contain p-1.5"
                      />
                    ) : (
                      <ImageIcon className="h-6 w-6 text-stone-300" />
                    )}
                  </div>

                  <div className="flex-1 w-full space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#104735] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0E3D2E] transition cursor-pointer active:scale-95">
                        {isUploadingImage ? (
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5" />
                        )}
                        <span>{isUploadingImage ? "Mengunggah..." : "Upload Foto Produk"}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleUploadPhoto}
                          disabled={isUploadingImage}
                          className="hidden"
                        />
                      </label>
                      <span className="text-[10.5px] text-stone-500">
                        JPG, PNG, atau WebP (maks. 10MB)
                      </span>
                    </div>

                    <input
                      type="text"
                      value={editingProduct.coverImage || ""}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          coverImage: e.target.value,
                          images: e.target.value ? [e.target.value] : [],
                        })
                      }
                      placeholder="Atau tempel URL foto produk..."
                      className="w-full rounded-lg border border-isy-line bg-white px-2.5 py-1.5 text-[11px] text-stone-700"
                    />
                  </div>
                </div>
              </div>

              {/* Color Variants Sub-Form (Manual Color Text Only) */}
              <div className="border-t border-isy-line pt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-isy-emerald uppercase tracking-wider text-[11px]">
                    Varian Warna &amp; Stok Fisik
                  </span>
                  <button
                    type="button"
                    onClick={handleAddVariant}
                    className="rounded-lg bg-isy-mist px-2.5 py-1 text-[11px] font-bold text-isy-emerald border border-isy-line hover:bg-white cursor-pointer"
                  >
                    + Tambah Varian Warna
                  </button>
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {(editingProduct.variants || []).map((v, vIdx) => {
                    const isPreset = PRESET_COLOR_OPTIONS.includes(v.colorName);
                    const selectValue = isPreset ? v.colorName : "__custom__";

                    return (
                      <div
                        key={v.id || vIdx}
                        className="rounded-xl bg-[#FAF7F0] p-2.5 border border-isy-line/80 text-[11px] space-y-2"
                      >
                        <div className="grid grid-cols-12 gap-2 items-center">
                          <div className="col-span-5">
                            <select
                              value={selectValue}
                              onChange={(e) => {
                                const val = e.target.value;
                                const vars = [...(editingProduct.variants || [])];
                                if (val === "__custom__") {
                                  if (PRESET_COLOR_OPTIONS.includes(vars[vIdx].colorName)) {
                                    vars[vIdx].colorName = "";
                                  }
                                } else {
                                  vars[vIdx].colorName = val;
                                  vars[vIdx].colorHex = resolveColorHex(val);
                                }
                                setEditingProduct({ ...editingProduct, variants: vars });
                              }}
                              className="w-full rounded-lg border border-isy-line bg-white px-2 py-1.5 font-semibold text-stone-800"
                            >
                              {PRESET_COLOR_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                              <option value="__custom__">Lainnya (Isi Manual)...</option>
                            </select>
                          </div>

                          <div className="col-span-4">
                            <input
                              type="text"
                              value={v.variantSku}
                              onChange={(e) => {
                                const vars = [...(editingProduct.variants || [])];
                                vars[vIdx].variantSku = e.target.value;
                                setEditingProduct({ ...editingProduct, variants: vars });
                              }}
                              placeholder="SKU Varian"
                              className="w-full rounded-lg border border-isy-line bg-white px-2.5 py-1.5 font-mono uppercase"
                            />
                          </div>

                          <div className="col-span-2">
                            <input
                              type="number"
                              min="0"
                              value={v.stock}
                              onChange={(e) => {
                                const vars = [...(editingProduct.variants || [])];
                                vars[vIdx].stock = Number(e.target.value);
                                setEditingProduct({ ...editingProduct, variants: vars });
                              }}
                              placeholder="Stok"
                              className="w-full rounded-lg border border-isy-line bg-white px-2 py-1.5 font-mono font-bold"
                            />
                          </div>

                          <div className="col-span-1 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveVariant(vIdx)}
                              className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                              title="Hapus varian"
                            >
                              ✕
                            </button>
                          </div>
                        </div>

                        {selectValue === "__custom__" && (
                          <input
                            type="text"
                            required
                            value={v.colorName}
                            onChange={(e) => {
                              const vars = [...(editingProduct.variants || [])];
                              vars[vIdx].colorName = e.target.value;
                              vars[vIdx].colorHex = resolveColorHex(e.target.value);
                              setEditingProduct({ ...editingProduct, variants: vars });
                            }}
                            placeholder="Ketik warna manual (misal: Olive Matte)"
                            className="w-full rounded-lg border border-isy-line bg-white px-2.5 py-1.5"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Status Toggles */}
              <div className="border-t border-isy-line pt-3 flex flex-wrap gap-4 text-xs font-bold text-isy-ink">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.isMarketplaceEligible ?? true}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, isMarketplaceEligible: e.target.checked })
                    }
                    className="h-4 w-4 rounded text-isy-emerald"
                  />
                  <span>Tampilkan di Toko Marketplace</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.isFeatured ?? false}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, isFeatured: e.target.checked })
                    }
                    className="h-4 w-4 rounded text-isy-emerald"
                  />
                  <span>Koleksi Populer (Featured)</span>
                </label>
              </div>

              {/* Modal Action Buttons */}
              <div className="border-t border-stone-200 pt-4 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-stone-200 px-4 py-2 font-bold text-stone-600 hover:bg-stone-50 transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-xl bg-[#104735] px-5 py-2 font-bold text-white shadow-xs hover:bg-[#0E3D2E] active:scale-95 disabled:opacity-50 transition cursor-pointer"
                >
                  {isSaving ? "Menyimpan..." : "Simpan Produk"}
                </button>
              </div>
            </form>
          </div>
        </div>
        </ModalPortal>
      )}
    </div>
  );
}
