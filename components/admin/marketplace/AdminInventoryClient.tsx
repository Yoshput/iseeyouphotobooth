"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  Boxes,
  Search,
  ArrowUpDown,
  Check,
  AlertTriangle,
  History,
  X,
  PlusCircle,
  FileSpreadsheet,
  Layers,
  AlertCircle,
  CheckCircle2,
  Package,
} from "lucide-react";
import { InventoryLedgerEntry } from "@/lib/marketplace/types";

function ModalPortal({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  if (!mounted || typeof document === "undefined") return null;
  return createPortal(children, document.body);
}

interface InventoryItem {
  productId: string;
  productName: string;
  productSku: string;
  productImage: string;
  shape: string;
  variantId: string;
  variantColor: string;
  variantSku: string;
  stock: number;
  reservedStock: number;
  isActive: boolean;
}

interface AdminInventoryClientProps {
  initialInventory: InventoryItem[];
  initialLedger: InventoryLedgerEntry[];
}

export default function AdminInventoryClient({
  initialInventory,
  initialLedger,
}: AdminInventoryClientProps) {
  const [inventory, setInventory] = useState<InventoryItem[]>(initialInventory);
  const [ledger, setLedger] = useState<InventoryLedgerEntry[]>(initialLedger);
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState<"all" | "low" | "out">("all");
  const [activeTab, setActiveTab] = useState<"stock" | "ledger">("stock");

  // Adjustment modal state
  const [adjustingItem, setAdjustingItem] = useState<InventoryItem | null>(null);
  const [newStockInput, setNewStockInput] = useState<number>(0);
  const [adjustmentNotes, setAdjustmentNotes] = useState("");
  const [changeType, setChangeType] = useState<"manual_adjustment" | "restock">("manual_adjustment");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState("");

  const filteredItems = inventory.filter((item) => {
    if (search.trim() !== "") {
      const q = search.toLowerCase().trim();
      const match =
        item.productName.toLowerCase().includes(q) ||
        item.variantSku.toLowerCase().includes(q) ||
        item.variantColor.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (stockFilter === "low") return item.stock > 0 && item.stock < 10;
    if (stockFilter === "out") return item.stock <= 0;
    return true;
  });

  const totalStockUnits = inventory.reduce((sum, item) => sum + item.stock, 0);
  const totalVariants = inventory.length;
  const lowStockCount = inventory.filter((i) => i.stock > 0 && i.stock < 10).length;
  const outOfStockCount = inventory.filter((i) => i.stock <= 0).length;

  const handleOpenAdjust = (item: InventoryItem) => {
    setAdjustingItem(item);
    setNewStockInput(item.stock);
    setAdjustmentNotes("");
    setChangeType("manual_adjustment");
  };

  const handleSaveAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingItem) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/marketplace/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: adjustingItem.productId,
          variantId: adjustingItem.variantId,
          newStock: Number(newStockInput),
          changeType,
          notes: adjustmentNotes,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal mengupdate stok.");
      }

      // Update state
      setInventory((prev) =>
        prev.map((i) =>
          i.variantId === adjustingItem.variantId ? { ...i, stock: data.updatedStock } : i
        )
      );

      // Append ledger entry in UI
      const newLedgerEntry: InventoryLedgerEntry = {
        id: `led-${Date.now()}`,
        variantId: adjustingItem.variantId,
        productName: adjustingItem.productName,
        variantColor: adjustingItem.variantColor,
        variantSku: adjustingItem.variantSku,
        changeQty: Number(newStockInput) - adjustingItem.stock,
        balanceAfter: data.updatedStock,
        changeType,
        notes: adjustmentNotes || "Penyesuaian manual",
        createdAt: new Date().toISOString(),
      };
      setLedger((prev) => [newLedgerEntry, ...prev]);

      setFeedbackMsg(`Stok ${adjustingItem.productName} (${adjustingItem.variantColor}) berhasil diperbarui.`);
      setTimeout(() => setFeedbackMsg(""), 3000);
      setAdjustingItem(null);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto pb-32 lg:pb-12">
      {/* ═══ STICKY CONTROL PANE (Title, Tab Switcher, Metrics, Search & Filter) ═══ */}
      <div className="sticky top-0 z-20 bg-isy-ivory pt-3 sm:pt-5 pb-3 -mx-3.5 sm:-mx-6 lg:-mx-8 px-3.5 sm:px-6 lg:px-8 border-b border-stone-200/80 shadow-2xs space-y-3">
        {/* Title & Tab Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-stone-900 leading-snug">
              Inventori &amp; Stok Kacamata
            </h1>
            <p className="text-[11px] sm:text-xs text-stone-600 mt-0.5 line-clamp-1 sm:line-clamp-none">
              Pantau ketersediaan stok fisik per varian warna kacamata dan riwayat mutasi audit ledger.
            </p>
          </div>

          {/* Segmented Tab Switcher */}
          <div className="flex items-center gap-1 rounded-xl bg-stone-100 p-1 border border-stone-200/80 self-start sm:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab("stock")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer touch-manipulation ios-tap-bounce ${
                activeTab === "stock"
                  ? "bg-white text-[#104735] shadow-2xs"
                  : "text-stone-500 hover:text-stone-900"
              }`}
            >
              Stok Fisik ({inventory.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("ledger")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer touch-manipulation ios-tap-bounce ${
                activeTab === "ledger"
                  ? "bg-white text-[#104735] shadow-2xs"
                  : "text-stone-500 hover:text-stone-900"
              }`}
            >
              Audit Mutasi ({ledger.length})
            </button>
          </div>
        </div>

        {/* Compact 2×2 Metric Cards (Strict 76-84px Height) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
          {/* Card 1: Total Unit Stok */}
          <div className="rounded-2xl border border-stone-200/90 bg-white p-2.5 sm:p-3 shadow-2xs h-[76px] sm:h-[84px] flex flex-col justify-between">
            <div className="flex items-center justify-between text-stone-500">
              <span className="text-[10px] sm:text-[10.5px] font-bold uppercase tracking-wider truncate">
                Total Fisik
              </span>
              <Boxes className="h-3.5 w-3.5 text-stone-400 shrink-0" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-black text-[#104735] font-mono leading-none">
                {totalStockUnits}
              </span>
              <span className="text-[10px] text-stone-400">pcs</span>
            </div>
            <span className="text-[9.5px] text-stone-400 truncate leading-none">
              Katalog siap kirim
            </span>
          </div>

          {/* Card 2: Total Varian */}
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
              <span className="text-[10px] text-stone-400">SKU</span>
            </div>
            <span className="text-[9.5px] text-stone-400 truncate leading-none">
              Opsi warna kacamata
            </span>
          </div>

          {/* Card 3: Stok Menipis */}
          <div className="rounded-2xl border border-stone-200/90 bg-white p-2.5 sm:p-3 shadow-2xs h-[76px] sm:h-[84px] flex flex-col justify-between">
            <div className="flex items-center justify-between text-stone-500">
              <span className="text-[10px] sm:text-[10.5px] font-bold uppercase tracking-wider truncate">
                Stok Menipis
              </span>
              <AlertCircle className={`h-3.5 w-3.5 shrink-0 ${lowStockCount > 0 ? "text-amber-600" : "text-stone-300"}`} />
            </div>
            <div className="flex items-baseline gap-1">
              <span className={`text-xl sm:text-2xl font-black font-mono leading-none ${lowStockCount > 0 ? "text-amber-700" : "text-stone-400"}`}>
                {lowStockCount}
              </span>
              <span className="text-[10px] text-stone-400">varian</span>
            </div>
            <span className="text-[9.5px] text-stone-400 truncate leading-none">
              Tersisa &lt; 10 pcs
            </span>
          </div>

          {/* Card 4: Stok Habis */}
          <div className="rounded-2xl border border-stone-200/90 bg-white p-2.5 sm:p-3 shadow-2xs h-[76px] sm:h-[84px] flex flex-col justify-between">
            <div className="flex items-center justify-between text-stone-500">
              <span className="text-[10px] sm:text-[10.5px] font-bold uppercase tracking-wider truncate">
                Stok Habis
              </span>
              <AlertTriangle className={`h-3.5 w-3.5 shrink-0 ${outOfStockCount > 0 ? "text-rose-600" : "text-stone-300"}`} />
            </div>
            <div className="flex items-baseline gap-1">
              <span className={`text-xl sm:text-2xl font-black font-mono leading-none ${outOfStockCount > 0 ? "text-rose-700" : "text-stone-400"}`}>
                {outOfStockCount}
              </span>
              <span className="text-[10px] text-stone-400">kosong</span>
            </div>
            <span className="text-[9.5px] text-stone-400 truncate leading-none">
              Perlu restock segera
            </span>
          </div>
        </div>

        {feedbackMsg && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-800 animate-in fade-in">
            <Check className="h-4 w-4 text-[#167B48]" />
            <span>{feedbackMsg}</span>
          </div>
        )}

        {/* 100% Width Search Bar & Horizontal Status Chips */}
        {activeTab === "stock" && (
          <div className="space-y-2">
            {/* Search Bar */}
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama kacamata, SKU varian, atau warna..."
                className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:outline-hidden focus:border-[#104735] focus:ring-1 focus:ring-[#104735] shadow-2xs transition"
              />
            </div>

            {/* Horizontal Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              {[
                { id: "all", label: "Semua Stok", count: inventory.length },
                { id: "low", label: "Menipis (< 10 pcs)", count: lowStockCount },
                { id: "out", label: "Habis (0 pcs)", count: outOfStockCount },
              ].map((chip) => {
                const isActive = stockFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setStockFilter(chip.id as any)}
                    className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition-all active:scale-95 touch-manipulation ios-tap-bounce cursor-pointer ${
                      isActive
                        ? "bg-[#104735] text-white shadow-2xs"
                        : "bg-white text-stone-600 border border-stone-200 hover:border-stone-300"
                    }`}
                  >
                    <span>{chip.label}</span>
                    <span
                      className={`ml-1 text-[10px] font-semibold ${
                        isActive ? "text-emerald-200" : "text-stone-400"
                      }`}
                    >
                      ({chip.count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Main Tab Content */}
      {activeTab === "stock" ? (
        <div>
          {filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center text-xs text-stone-500 shadow-2xs">
              <Boxes className="h-10 w-10 text-stone-300 mx-auto mb-2" />
              <p className="font-bold text-stone-700">Tidak ada varian kacamata ditemukan</p>
              <p className="text-stone-400 mt-0.5">Coba ubah kata kunci pencarian atau filter stok.</p>
            </div>
          ) : (
            <>
              {/* MOBILE-FIRST PRODUCT INVENTORY CARDS (Full-Width Mobile Experience) */}
              <div className="space-y-3 md:hidden">
                {filteredItems.map((item) => {
                  const isLow = item.stock > 0 && item.stock < 10;
                  const isOut = item.stock <= 0;

                  return (
                    <div
                      key={item.variantId}
                      className="rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-2xs hover:border-[#104735]/40 transition-all space-y-3"
                    >
                      {/* Top Row: Thumbnail + Info */}
                      <div className="flex items-start gap-3">
                        {/* Thumbnail */}
                        <div className="relative h-20 w-20 shrink-0 rounded-xl border border-stone-200/80 bg-[#FAF7F0] p-1.5 flex items-center justify-center overflow-hidden">
                          <Image
                            src={item.productImage || "/placeholder-glasses.png"}
                            alt={item.productName}
                            fill
                            className="object-contain p-1 select-none"
                          />
                        </div>

                        {/* Info Column */}
                        <div className="flex-1 min-w-0">
                          {/* Badges: Shape + Status */}
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="rounded-md bg-stone-100 text-stone-600 text-[9.5px] font-bold px-2 py-0.5 border border-stone-200/60">
                              {item.shape}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold inline-flex items-center gap-1 ${
                                isOut
                                  ? "bg-rose-50 text-rose-700 border border-rose-200"
                                  : isLow
                                  ? "bg-amber-50 text-amber-800 border border-amber-200"
                                  : "bg-emerald-50 text-[#104735] border border-emerald-200"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  isOut ? "bg-rose-500" : isLow ? "bg-amber-500" : "bg-[#167B48]"
                                }`}
                              />
                              <span>{isOut ? "Habis" : isLow ? "Menipis" : "Aman"}</span>
                            </span>
                          </div>

                          {/* Product Name (Max 2 lines) */}
                          <h3 className="font-bold text-stone-900 text-xs sm:text-sm line-clamp-2 leading-snug mt-1.5">
                            {item.productName}
                          </h3>

                          {/* SKU & Color */}
                          <p className="font-mono text-[10.5px] text-stone-500 mt-0.5 truncate">
                            {item.variantSku} • Warna: <strong className="text-stone-700">{item.variantColor}</strong>
                          </p>

                          {/* Physical Stock Counter */}
                          <div className="mt-1.5 flex items-baseline justify-between gap-2">
                            <div className="flex items-baseline gap-1">
                              <span className="text-xs text-stone-500">Stok Fisik:</span>
                              <span className="text-sm font-black text-[#104735] font-mono">
                                {item.stock} unit
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Bottom Action Row */}
                      <div className="pt-2.5 border-t border-stone-100 flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => handleOpenAdjust(item)}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-bold text-[#104735] hover:bg-stone-100 transition shadow-2xs active:scale-95 touch-manipulation min-h-[38px] cursor-pointer ios-tap-bounce"
                        >
                          <ArrowUpDown className="h-3.5 w-3.5 text-[#104735]" />
                          <span>Ubah Stok Fisik</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* DESKTOP TABLE VIEW (hidden on mobile) */}
              <div className="hidden md:block rounded-2xl border border-stone-200/90 bg-white shadow-2xs overflow-hidden">
                <table className="w-full text-left text-xs text-stone-900">
                  <thead className="bg-[#FAF7F0] border-b border-stone-200/80 text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                    <tr>
                      <th className="px-5 py-3.5">Kacamata &amp; Varian</th>
                      <th className="px-4 py-3.5">SKU Varian</th>
                      <th className="px-4 py-3.5">Bentuk</th>
                      <th className="px-4 py-3.5 text-center">Stok Fisik</th>
                      <th className="px-4 py-3.5 text-center">Status</th>
                      <th className="px-4 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredItems.map((item) => {
                      const isLow = item.stock > 0 && item.stock < 10;
                      const isOut = item.stock <= 0;

                      return (
                        <tr key={item.variantId} className="hover:bg-stone-50/70 transition-colors">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="relative h-11 w-11 shrink-0 rounded-xl border border-stone-200 bg-[#FAF7F0] overflow-hidden">
                                <Image
                                  src={item.productImage || "/placeholder-glasses.png"}
                                  alt={item.productName}
                                  fill
                                  className="object-contain p-1"
                                />
                              </div>
                              <div className="min-w-0">
                                <span className="font-bold text-stone-900 block truncate max-w-xs">
                                  {item.productName}
                                </span>
                                <span className="text-[11px] text-stone-500 block">
                                  Warna: <strong>{item.variantColor}</strong>
                                </span>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-3.5 font-mono text-stone-600 font-bold text-[11px]">
                            {item.variantSku}
                          </td>

                          <td className="px-4 py-3.5">
                            <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-[#104735] border border-stone-200">
                              {item.shape}
                            </span>
                          </td>

                          <td className="px-4 py-3.5 text-center">
                            <span className="font-mono text-sm font-black text-[#104735]">
                              {item.stock}
                            </span>
                            <span className="text-[10px] text-stone-400 block">unit</span>
                          </td>

                          <td className="px-4 py-3.5 text-center">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                isOut
                                  ? "bg-rose-50 text-rose-700 border border-rose-200"
                                  : isLow
                                  ? "bg-amber-50 text-amber-800 border border-amber-200"
                                  : "bg-emerald-50 text-[#104735] border border-emerald-200"
                              }`}
                            >
                              {isOut ? "Habis" : isLow ? "Menipis" : "Aman"}
                            </span>
                          </td>

                          <td className="px-4 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => handleOpenAdjust(item)}
                              className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-bold text-[#104735] hover:bg-stone-100 transition-all shadow-2xs cursor-pointer active:scale-95 touch-manipulation ios-tap-bounce"
                            >
                              Ubah Stok
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      ) : (
        /* Audit Ledger Tab */
        <div className="rounded-2xl border border-stone-200/90 bg-white shadow-2xs overflow-hidden">
          <div className="border-b border-stone-200/80 bg-[#FAF7F0] p-4 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#104735] flex items-center gap-2">
                <History className="h-4 w-4" />
                <span>Riwayat Audit Mutasi Inventori</span>
              </h3>
              <p className="text-[11px] text-stone-500">
                Pencatatan otomatis setiap penambahan, pengurangan, dan pesanan yang terjadi.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-900">
              <thead className="bg-[#FAF7F0]/60 border-b border-stone-200/80 text-[10.5px] font-bold uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3">Produk &amp; Varian</th>
                  <th className="px-4 py-3">Perubahan</th>
                  <th className="px-4 py-3">Stok Akhir</th>
                  <th className="px-4 py-3">Tipe</th>
                  <th className="px-4 py-3">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {ledger.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-xs text-stone-500">
                      Belum ada mutasi stok yang tercatat.
                    </td>
                  </tr>
                ) : (
                  ledger.map((entry) => {
                    const isPositive = entry.changeQty > 0;
                    return (
                      <tr key={entry.id} className="hover:bg-stone-50/70">
                        <td className="px-4 py-3 text-[11px] text-stone-400 font-mono">
                          {new Date(entry.createdAt).toLocaleString("id-ID")}
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-bold text-stone-900 block">{entry.productName}</span>
                          <span className="text-[10px] text-stone-500 font-mono">{entry.variantSku}</span>
                        </td>
                        <td className="px-4 py-3 font-mono font-black">
                          <span className={isPositive ? "text-emerald-600" : "text-rose-600"}>
                            {isPositive ? `+${entry.changeQty}` : entry.changeQty}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-[#104735]">
                          {entry.balanceAfter} pcs
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[9.5px] font-bold uppercase text-[#104735] border border-stone-200">
                            {entry.changeType.replace("_", " ")}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[11px] text-stone-500 max-w-xs truncate">
                          {entry.notes || "-"}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stock Adjustment Modal Wrapped in ModalPortal */}
      {adjustingItem && (
        <ModalPortal>
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
            <div className="relative w-full max-w-md rounded-3xl border border-stone-200 bg-white shadow-2xl p-6 my-auto animate-in zoom-in-95 duration-200 space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-stone-900 flex items-center gap-2">
                    <ArrowUpDown className="h-4 w-4 text-[#104735]" />
                    <span>Ubah Stok Fisik Varian</span>
                  </h3>
                  <p className="text-[11px] text-stone-500 font-mono">{adjustingItem.variantSku}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setAdjustingItem(null)}
                  className="text-stone-400 hover:text-stone-700 p-1 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSaveAdjustment} className="space-y-3.5 text-xs">
                <div className="rounded-2xl bg-[#FAF7F0] p-3.5 border border-stone-200/80">
                  <span className="font-bold text-stone-900 block text-xs sm:text-sm">{adjustingItem.productName}</span>
                  <span className="text-[11px] text-stone-600 block mt-0.5">Warna: <strong>{adjustingItem.variantColor}</strong></span>
                  <span className="text-[11px] text-stone-600 block mt-1">
                    Stok saat ini: <strong className="text-[#104735] font-mono font-black">{adjustingItem.stock} pcs</strong>
                  </span>
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">Stok Fisik Baru (pcs) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={newStockInput}
                    onChange={(e) => setNewStockInput(Number(e.target.value))}
                    className="w-full rounded-xl border border-stone-300 p-2.5 text-base font-mono font-bold text-[#104735] focus:border-[#104735] focus:ring-1 focus:ring-[#104735]"
                  />
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">Tipe Mutasi</label>
                  <select
                    value={changeType}
                    onChange={(e) => setChangeType(e.target.value as any)}
                    className="w-full rounded-xl border border-stone-300 p-2.5 text-xs font-semibold text-stone-800 bg-white focus:border-[#104735]"
                  >
                    <option value="manual_adjustment">Penyesuaian Manual (Koreksi Fisik)</option>
                    <option value="restock">Restock Pembelian Baru dari Supplier</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-stone-700 block mb-1">Catatan / Alasan</label>
                  <input
                    type="text"
                    value={adjustmentNotes}
                    onChange={(e) => setAdjustmentNotes(e.target.value)}
                    placeholder="Contoh: Restock batch 10 pcs dari gudang"
                    className="w-full rounded-xl border border-stone-300 p-2.5 text-xs text-stone-800 focus:border-[#104735]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-stone-100 pt-3">
                  <button
                    type="button"
                    onClick={() => setAdjustingItem(null)}
                    className="rounded-xl border border-stone-200 px-4 py-2 font-bold text-stone-600 hover:bg-stone-50 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-xl bg-[#104735] px-5 py-2 font-bold text-white shadow-xs hover:bg-[#0E3D2E] active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    {isSubmitting ? "Menyimpan..." : "Simpan Perubahan Stok"}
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
