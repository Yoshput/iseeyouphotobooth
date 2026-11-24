"use client";

import { useState } from "react";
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
} from "lucide-react";
import { MarketplaceProduct, MarketplaceVariant } from "@/lib/marketplace/types";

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
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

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
    <div className="space-y-5 max-w-7xl mx-auto pb-16">
      {/* ═══ STICKY CONTROL PANE (Title, Metrics, Search & Filter) ═══ */}
      <div className="sticky top-0 z-20 bg-isy-ivory pt-4 sm:pt-6 pb-4 -mx-3.5 sm:-mx-6 lg:-mx-8 px-3.5 sm:px-6 lg:px-8 border-b border-stone-200/80 shadow-2xs space-y-4">
        {/* Header Info */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900">
              Manajemen Produk &amp; Varian Marketplace
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
              Atur status jual frame kacamata, harga dasar, diskon promo, dan stok varian di toko online.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#104735] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#167B48] transition-all active:scale-95 touch-manipulation self-start sm:self-auto min-h-[40px] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>+ Tambah Produk Baru</span>
          </button>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-isy-line bg-white p-3.5 sm:p-4 shadow-2xs">
            <span className="text-[11px] font-bold uppercase text-stone-500 block">Total Produk</span>
            <span className="text-lg sm:text-2xl font-black text-isy-emerald mt-1 block font-mono">
              {totalProducts}
            </span>
            <span className="text-[10.5px] text-stone-400">Model terdaftar</span>
          </div>

          <div className="rounded-2xl border border-isy-line bg-white p-3.5 sm:p-4 shadow-2xs">
            <span className="text-[11px] font-bold uppercase text-stone-500 block">Aktif di Toko</span>
            <span className="text-lg sm:text-2xl font-black text-isy-green-bright mt-1 block font-mono">
              {activeProducts}
            </span>
            <span className="text-[10.5px] text-stone-400">Bisa di-checkout</span>
          </div>

          <div className="rounded-2xl border border-isy-line bg-white p-3.5 sm:p-4 shadow-2xs">
            <span className="text-[11px] font-bold uppercase text-stone-500 block">Total Varian Warna</span>
            <span className="text-lg sm:text-2xl font-black text-blue-600 mt-1 block font-mono">
              {totalVariants}
            </span>
            <span className="text-[10.5px] text-stone-400">Pilihan warna ready</span>
          </div>

          <div className="rounded-2xl border border-isy-line bg-white p-3.5 sm:p-4 shadow-2xs">
            <span className="text-[11px] font-bold uppercase text-stone-500 block">Stok Menipis</span>
            <span className="text-lg sm:text-2xl font-black text-amber-600 mt-1 block font-mono">
              {lowStockProducts}
            </span>
            <span className="text-[10.5px] text-stone-400">&lt; 5 pcs</span>
          </div>
        </div>

        {/* Toolbar Filter & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-2xs">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama kacamata, SKU..."
              className="w-full rounded-xl border border-stone-200 bg-[#FAF7F0] py-2 pl-9 pr-3 text-xs text-isy-ink focus:outline-hidden focus:ring-1 focus:ring-[#104735]"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-stone-500 font-medium">Bentuk:</span>
            <select
              value={selectedShape}
              onChange={(e) => setSelectedShape(e.target.value)}
              className="rounded-xl border border-stone-200 bg-[#FAF7F0] px-3 py-2 text-xs font-bold text-[#104735] focus:outline-hidden focus:ring-1 focus:ring-[#104735] cursor-pointer"
            >
              <option value="all">Semua Bentuk</option>
              <option value="Cat-Eye">Cat-Eye</option>
              <option value="Square">Square</option>
              <option value="Round">Round</option>
              <option value="Oval">Oval</option>
              <option value="Browline">Browline</option>
            </select>
          </div>
        </div>
      </div>

      {/* Success Banner */}
      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-800">
          <Check className="h-4 w-4 text-isy-green-bright" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Products Table (Desktop) / Cards (Mobile) */}
      <div className="rounded-2xl border border-isy-line bg-white shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-stone-500">
            Tidak ada produk yang cocok dengan pencarian.
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs text-isy-text-primary">
                <thead className="bg-[#FAF7F0] border-b border-isy-line text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                  <tr>
                    <th className="px-5 py-3.5">Produk</th>
                    <th className="px-4 py-3.5">Bentuk &amp; Bahan</th>
                    <th className="px-4 py-3.5">Harga Dasar / Promo</th>
                    <th className="px-4 py-3.5">Stok Varian</th>
                    <th className="px-4 py-3.5 text-center">Status Toko</th>
                    <th className="px-4 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-isy-line/60">
                  {filtered.map((product) => {
                    const price = product.promotionalPrice || product.basePrice;
                    const hasPromo = product.promotionalPrice && product.promotionalPrice < product.basePrice;

                    return (
                      <tr key={product.id} className="hover:bg-isy-mist/30 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="relative h-12 w-12 shrink-0 rounded-xl border border-isy-line bg-[#FAF7F0] overflow-hidden">
                              <Image
                                src={product.coverImage || product.images[0] || "/placeholder-glasses.png"}
                                alt={product.name}
                                fill
                                className="object-contain p-1"
                              />
                            </div>
                            <div className="min-w-0">
                              <span className="font-bold text-isy-ink block truncate max-w-xs">
                                {product.name}
                              </span>
                              <span className="font-mono text-[10.5px] text-stone-400 font-semibold block">
                                SKU: {product.sku}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <span className="rounded bg-isy-mist px-2 py-0.5 text-[10px] font-bold text-isy-emerald border border-isy-line block w-fit mb-0.5">
                            {product.shape}
                          </span>
                          <span className="text-[11px] text-stone-500 block truncate max-w-[140px]">
                            {product.material || "Composite"}
                          </span>
                        </td>

                        <td className="px-4 py-3.5">
                          <span className="font-extrabold text-isy-emerald font-mono block text-xs">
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
                              product.totalStock < 5 ? "text-amber-600" : "text-isy-ink"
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
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold transition-all ${
                              product.isMarketplaceEligible
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                : "bg-stone-100 text-stone-600 border border-stone-300"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                product.isMarketplaceEligible ? "bg-isy-green-bright" : "bg-stone-400"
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
                              className="rounded-lg p-1.5 text-isy-emerald hover:bg-isy-mist transition-colors"
                              title="Edit produk"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(product.id, product.name)}
                              className="rounded-lg p-1.5 text-stone-400 hover:text-red-600 transition-colors"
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

            {/* Mobile Card View */}
            <div className="grid grid-cols-1 divide-y divide-isy-line md:hidden">
              {filtered.map((product) => (
                <div key={product.id} className="p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-14 w-14 shrink-0 rounded-xl border border-isy-line bg-[#FAF7F0] overflow-hidden">
                      <Image
                        src={product.coverImage || product.images[0] || "/placeholder-glasses.png"}
                        alt={product.name}
                        fill
                        className="object-contain p-1"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="font-bold text-isy-ink block text-xs leading-tight">
                        {product.name}
                      </span>
                      <span className="font-mono text-[10px] text-stone-400">
                        {product.sku} • {product.shape}
                      </span>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="font-extrabold text-isy-emerald text-xs">
                          Rp {(product.promotionalPrice || product.basePrice).toLocaleString("id-ID")}
                        </span>
                        <span className="text-[10px] text-stone-500 font-mono">
                          Stok: {product.totalStock} pcs
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => handleToggleEligibility(product)}
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        product.isMarketplaceEligible
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {product.isMarketplaceEligible ? "Aktif di Toko" : "Nonaktif"}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(product)}
                        className="flex items-center gap-1 rounded-lg border border-isy-line bg-isy-mist px-2.5 py-1 text-xs font-bold text-isy-emerald"
                      >
                        <Edit2 className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product.id, product.name)}
                        className="rounded-lg p-1.5 text-stone-400 hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Edit / Create Product Modal */}
      {isModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          <div className="relative w-full max-w-2xl rounded-3xl border border-isy-line bg-white shadow-2xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto admin-scrollbar">
            <div className="flex items-center justify-between border-b border-isy-line pb-3 mb-4">
              <h2 className="text-base font-black text-isy-emerald">
                {editingProduct.id?.startsWith("prod-") ? "Tambah Produk Baru" : "Edit Produk Marketplace"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-stone-400 hover:bg-isy-mist"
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

              {/* Color Variants Sub-Form */}
              <div className="border-t border-isy-line pt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-isy-emerald uppercase tracking-wider text-[11px]">
                    Varian Warna &amp; Stok Fisik
                  </span>
                  <button
                    type="button"
                    onClick={handleAddVariant}
                    className="rounded-lg bg-isy-mist px-2.5 py-1 text-[11px] font-bold text-isy-emerald border border-isy-line hover:bg-white"
                  >
                    + Tambah Varian Warna
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {(editingProduct.variants || []).map((v, vIdx) => (
                    <div
                      key={v.id || vIdx}
                      className="grid grid-cols-12 gap-2 items-center rounded-xl bg-[#FAF7F0] p-2 border border-isy-line/80 text-[11px]"
                    >
                      <div className="col-span-4">
                        <input
                          type="text"
                          required
                          value={v.colorName}
                          onChange={(e) => {
                            const vars = [...(editingProduct.variants || [])];
                            vars[vIdx].colorName = e.target.value;
                            setEditingProduct({ ...editingProduct, variants: vars });
                          }}
                          placeholder="Nama Warna (Clear Gray)"
                          className="w-full rounded-lg border border-isy-line bg-white px-2 py-1"
                        />
                      </div>

                      <div className="col-span-2">
                        <input
                          type="color"
                          value={v.colorHex || "#333333"}
                          onChange={(e) => {
                            const vars = [...(editingProduct.variants || [])];
                            vars[vIdx].colorHex = e.target.value;
                            setEditingProduct({ ...editingProduct, variants: vars });
                          }}
                          className="w-full h-7 rounded border border-isy-line cursor-pointer"
                        />
                      </div>

                      <div className="col-span-3">
                        <input
                          type="text"
                          value={v.variantSku}
                          onChange={(e) => {
                            const vars = [...(editingProduct.variants || [])];
                            vars[vIdx].variantSku = e.target.value;
                            setEditingProduct({ ...editingProduct, variants: vars });
                          }}
                          placeholder="SKU Varian"
                          className="w-full rounded-lg border border-isy-line bg-white px-2 py-1 font-mono uppercase"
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
                          className="w-full rounded-lg border border-isy-line bg-white px-2 py-1 font-mono font-bold"
                        />
                      </div>

                      <div className="col-span-1 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveVariant(vIdx)}
                          className="text-stone-400 hover:text-red-600 p-1"
                          title="Hapus varian"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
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
              <div className="border-t border-isy-line pt-4 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-isy-line px-4 py-2 font-bold text-stone-600 hover:bg-isy-mist"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-xl bg-isy-emerald px-5 py-2 font-bold text-white shadow-xs hover:bg-isy-emerald-hover active:scale-95 disabled:opacity-50"
                >
                  {isSaving ? "Menyimpan..." : "Simpan Produk"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
