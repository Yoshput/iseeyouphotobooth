"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
  Sparkles,
  ChevronDown,
  Check,
  Glasses,
} from "lucide-react";
import { MarketplaceProduct } from "@/lib/marketplace/types";
import MarketplaceProductCard from "./MarketplaceProductCard";

interface MarketplaceCatalogClientProps {
  initialProducts: MarketplaceProduct[];
}

export default function MarketplaceCatalogClient({
  initialProducts,
}: MarketplaceCatalogClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedShape, setSelectedShape] = useState<string>("all");
  const [selectedMaterial, setSelectedMaterial] = useState<string>("all");
  const [selectedColor, setSelectedColor] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"latest" | "price_asc" | "price_desc" | "popular">("latest");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(1000000);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Initialize from URL search parameters on mount
  useEffect(() => {
    const shapeParam = searchParams.get("shape");
    const sortParam = searchParams.get("sortBy");
    const searchParam = searchParams.get("search");

    if (shapeParam) setSelectedShape(shapeParam);
    if (sortParam && ["latest", "price_asc", "price_desc", "popular"].includes(sortParam)) {
      setSortBy(sortParam as any);
    }
    if (searchParam) setSearchQuery(searchParam);
  }, [searchParams]);

  // Extract available unique shapes, materials, and colors from products
  const availableShapes = useMemo(() => {
    const set = new Set<string>();
    initialProducts.forEach((p) => {
      if (p.shape) set.add(p.shape);
    });
    return Array.from(set);
  }, [initialProducts]);

  const availableMaterials = useMemo(() => {
    const set = new Set<string>();
    initialProducts.forEach((p) => {
      if (p.material) set.add(p.material);
    });
    return Array.from(set);
  }, [initialProducts]);

  // Filtered & Sorted products computation
  const filteredProducts = useMemo(() => {
    return initialProducts
      .filter((product) => {
        // Keyword Search
        if (searchQuery.trim() !== "") {
          const q = searchQuery.toLowerCase().trim();
          const matches =
            product.name.toLowerCase().includes(q) ||
            product.sku.toLowerCase().includes(q) ||
            product.shape.toLowerCase().includes(q) ||
            (product.material && product.material.toLowerCase().includes(q)) ||
            (product.collectionName && product.collectionName.toLowerCase().includes(q));
          if (!matches) return false;
        }

        // Shape filter
        if (selectedShape !== "all") {
          if (product.shape.toLowerCase() !== selectedShape.toLowerCase()) return false;
        }

        // Material filter
        if (selectedMaterial !== "all") {
          if (!product.material || !product.material.toLowerCase().includes(selectedMaterial.toLowerCase()))
            return false;
        }

        // In Stock filter
        if (inStockOnly && product.totalStock <= 0) {
          return false;
        }

        // Price filter
        const price = product.promotionalPrice || product.basePrice;
        if (price > maxPrice) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        const priceA = a.promotionalPrice || a.basePrice;
        const priceB = b.promotionalPrice || b.basePrice;

        if (sortBy === "price_asc") return priceA - priceB;
        if (sortBy === "price_desc") return priceB - priceA;
        if (sortBy === "popular") return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [
    initialProducts,
    searchQuery,
    selectedShape,
    selectedMaterial,
    inStockOnly,
    maxPrice,
    sortBy,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedShape !== "all" ||
    selectedMaterial !== "all" ||
    inStockOnly ||
    maxPrice < 1000000;

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedShape("all");
    setSelectedMaterial("all");
    setSelectedColor("all");
    setInStockOnly(false);
    setMaxPrice(1000000);
    setSortBy("latest");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-10">
      {/* Catalog Title & Search Bar */}
      <div className="mb-6 sm:mb-8 space-y-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-isy-green-bright">
            Katalog Belanja Resmi
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-isy-ink mt-0.5">
            Pilihan Frame Kacamata Optik &amp; Sunglasses
          </h1>
          <p className="text-xs sm:text-sm text-isy-text-secondary mt-1">
            Gunakan filter bentuk wajah, material, dan harga untuk menemukan kacamata ternyaman bagi Anda.
          </p>
        </div>

        {/* Search & Mobile Filter Bar */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama kacamata, SKU (misal: CF33013), bentuk..."
              className="w-full rounded-xl border border-isy-line bg-white py-2.5 pl-10 pr-10 text-xs sm:text-sm text-isy-ink placeholder:text-stone-400 focus:border-isy-emerald focus:outline-none focus:ring-1 focus:ring-isy-emerald transition-all shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-1"
                aria-label="Bersihkan pencarian"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Mobile Filter Button */}
          <button
            type="button"
            onClick={() => setIsMobileFilterOpen(true)}
            className="flex lg:hidden items-center gap-1.5 rounded-xl border border-isy-line bg-white px-3.5 py-2.5 text-xs font-bold text-isy-emerald shadow-xs hover:bg-isy-mist active:scale-95 transition-all shrink-0 min-h-[42px]"
          >
            <SlidersHorizontal className="h-4 w-4 text-isy-green-bright" />
            <span>Filter</span>
            {hasActiveFilters && (
              <span className="h-2 w-2 rounded-full bg-isy-green-bright" />
            )}
          </button>
        </div>

        {/* Active Filter Badges */}
        {hasActiveFilters && (
          <div className="flex items-center gap-2 flex-wrap pt-1">
            <span className="text-[11px] text-stone-500 font-medium">Filter aktif:</span>
            {selectedShape !== "all" && (
              <button
                onClick={() => setSelectedShape("all")}
                className="inline-flex items-center gap-1 rounded-full bg-isy-mist px-2.5 py-1 text-[11px] font-bold text-isy-emerald border border-isy-line"
              >
                <span>Bentuk: {selectedShape}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {selectedMaterial !== "all" && (
              <button
                onClick={() => setSelectedMaterial("all")}
                className="inline-flex items-center gap-1 rounded-full bg-isy-mist px-2.5 py-1 text-[11px] font-bold text-isy-emerald border border-isy-line"
              >
                <span>Material: {selectedMaterial}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {inStockOnly && (
              <button
                onClick={() => setInStockOnly(false)}
                className="inline-flex items-center gap-1 rounded-full bg-isy-mist px-2.5 py-1 text-[11px] font-bold text-isy-emerald border border-isy-line"
              >
                <span>Ready Stock Saja</span>
                <X className="h-3 w-3" />
              </button>
            )}
            {maxPrice < 1000000 && (
              <button
                onClick={() => setMaxPrice(1000000)}
                className="inline-flex items-center gap-1 rounded-full bg-isy-mist px-2.5 py-1 text-[11px] font-bold text-isy-emerald border border-isy-line"
              >
                <span>Maks: Rp {maxPrice.toLocaleString("id-ID")}</span>
                <X className="h-3 w-3" />
              </button>
            )}
            <button
              onClick={resetFilters}
              className="text-[11px] font-bold text-red-500 hover:underline flex items-center gap-1 ml-1"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Semua</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Catalog Layout (Sidebar Filters + Products Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Sidebar Filters (Hidden on mobile) */}
        <aside className="hidden lg:block lg:col-span-3 space-y-6 rounded-2xl border border-isy-line bg-white p-5 shadow-xs sticky top-24">
          <div className="flex items-center justify-between border-b border-isy-line/80 pb-3">
            <h3 className="text-sm font-bold text-isy-ink flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-isy-green-bright" />
              <span>Filter Produk</span>
            </h3>
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="text-[11px] font-bold text-stone-500 hover:text-red-500 transition-colors"
              >
                Reset
              </button>
            )}
          </div>

          {/* Shape Filter */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Bentuk Frame
            </h4>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setSelectedShape("all")}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  selectedShape === "all"
                    ? "bg-isy-emerald text-white"
                    : "text-isy-text-primary hover:bg-isy-mist"
                }`}
              >
                <span>Semua Bentuk</span>
                {selectedShape === "all" && <Check className="h-3.5 w-3.5" />}
              </button>
              {availableShapes.map((shape) => (
                <button
                  key={shape}
                  type="button"
                  onClick={() => setSelectedShape(shape)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    selectedShape.toLowerCase() === shape.toLowerCase()
                      ? "bg-isy-emerald text-white"
                      : "text-isy-text-primary hover:bg-isy-mist"
                  }`}
                >
                  <span>{shape}</span>
                  {selectedShape.toLowerCase() === shape.toLowerCase() && (
                    <Check className="h-3.5 w-3.5" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Material Filter */}
          {availableMaterials.length > 0 && (
            <div className="space-y-2 border-t border-isy-line/80 pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Material Frame
              </h4>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setSelectedMaterial("all")}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    selectedMaterial === "all"
                      ? "bg-isy-emerald text-white"
                      : "text-isy-text-primary hover:bg-isy-mist"
                  }`}
                >
                  <span>Semua Material</span>
                  {selectedMaterial === "all" && <Check className="h-3.5 w-3.5" />}
                </button>
                {availableMaterials.map((mat) => (
                  <button
                    key={mat}
                    type="button"
                    onClick={() => setSelectedMaterial(mat)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      selectedMaterial.toLowerCase() === mat.toLowerCase()
                        ? "bg-isy-emerald text-white"
                        : "text-isy-text-primary hover:bg-isy-mist"
                    }`}
                  >
                    <span>{mat}</span>
                    {selectedMaterial.toLowerCase() === mat.toLowerCase() && (
                      <Check className="h-3.5 w-3.5" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Max Price Range Slider */}
          <div className="space-y-2 border-t border-isy-line/80 pt-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Batas Harga Maksimal
              </h4>
              <span className="text-xs font-bold text-isy-emerald tabular-nums">
                Rp {maxPrice.toLocaleString("id-ID")}
              </span>
            </div>
            <input
              type="range"
              min="200000"
              max="1000000"
              step="50000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-isy-emerald cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-stone-400">
              <span>Rp 200rb</span>
              <span>Rp 1jt+</span>
            </div>
          </div>

          {/* Ready Stock Checkbox */}
          <div className="border-t border-isy-line/80 pt-4">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="h-4 w-4 rounded border-isy-line text-isy-emerald focus:ring-isy-emerald"
              />
              <span className="text-xs font-bold text-isy-ink">
                Hanya Tampilkan Ready Stock
              </span>
            </label>
          </div>
        </aside>

        {/* Right Section: Products Grid + Header Toolbar */}
        <section className="lg:col-span-9 space-y-4">
          {/* Toolbar: Counter & Sorting */}
          <div className="flex items-center justify-between rounded-xl bg-white border border-isy-line px-4 py-2.5 shadow-2xs">
            <p className="text-xs text-isy-text-secondary">
              Menampilkan <strong className="text-isy-ink">{filteredProducts.length}</strong> model kacamata
            </p>

            <div className="flex items-center gap-2 text-xs">
              <span className="hidden sm:inline text-stone-500 font-medium">Urutkan:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="rounded-lg border border-isy-line bg-[#FAF7F0] px-2.5 py-1 text-xs font-bold text-isy-emerald focus:outline-none focus:ring-1 focus:ring-isy-emerald cursor-pointer"
              >
                <option value="latest">Terbaru</option>
                <option value="popular">Paling Populer</option>
                <option value="price_asc">Harga: Rendah ke Tinggi</option>
                <option value="price_desc">Harga: Tinggi ke Rendah</option>
              </select>
            </div>
          </div>

          {/* Products Grid */}
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-isy-line bg-white p-12 text-center shadow-xs">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-isy-mist text-isy-emerald mb-3">
                <Glasses className="h-8 w-8 text-isy-text-secondary/60" />
              </div>
              <h3 className="text-base font-bold text-isy-ink mb-1">
                Kacamata Tidak Ditemukan
              </h3>
              <p className="text-xs text-isy-text-secondary max-w-sm mb-5">
                Tidak ada frame yang cocok dengan kriteria filter Anda. Coba ubah kata kunci atau reset filter.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl bg-isy-emerald px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-isy-emerald-hover transition-all active:scale-95"
              >
                Reset Semua Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 sm:grid-cols-2 md:grid-cols-3">
              {filteredProducts.map((product) => (
                <MarketplaceProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Mobile Filter Sheet Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={() => setIsMobileFilterOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
          />

          <div className="relative ml-auto flex h-full w-full max-w-xs flex-col bg-white shadow-2xl p-5 border-l border-isy-line">
            <div className="flex items-center justify-between border-b border-isy-line pb-3 mb-4">
              <h3 className="text-sm font-bold text-isy-ink flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-isy-green-bright" />
                <span>Filter Kacamata</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="rounded-lg p-1.5 text-stone-500 hover:bg-isy-mist"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-5 pr-1">
              {/* Shape */}
              <div>
                <h4 className="text-xs font-bold uppercase text-stone-500 mb-2">Bentuk Frame</h4>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => setSelectedShape("all")}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                      selectedShape === "all" ? "bg-isy-emerald text-white" : "bg-isy-mist text-isy-ink"
                    }`}
                  >
                    Semua
                  </button>
                  {availableShapes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSelectedShape(s)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        selectedShape.toLowerCase() === s.toLowerCase()
                          ? "bg-isy-emerald text-white"
                          : "bg-isy-mist text-isy-ink"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div className="border-t border-isy-line pt-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-bold text-stone-500">Maksimal Harga:</span>
                  <span className="font-bold text-isy-emerald">Rp {maxPrice.toLocaleString("id-ID")}</span>
                </div>
                <input
                  type="range"
                  min="200000"
                  max="1000000"
                  step="50000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-isy-emerald"
                />
              </div>

              {/* Ready Stock */}
              <div className="border-t border-isy-line pt-3">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="h-4 w-4 rounded border-isy-line text-isy-emerald"
                  />
                  <span className="text-xs font-bold text-isy-ink">Ready Stock Saja</span>
                </label>
              </div>
            </div>

            <div className="border-t border-isy-line pt-4 mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-isy-line py-2.5 text-xs font-bold text-stone-600 hover:bg-isy-mist"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(false)}
                className="rounded-xl bg-isy-emerald py-2.5 text-xs font-bold text-white shadow-xs"
              >
                Terapkan ({filteredProducts.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
