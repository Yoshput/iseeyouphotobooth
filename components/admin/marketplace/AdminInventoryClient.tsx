"use client";

import { useState } from "react";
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
} from "lucide-react";
import { InventoryLedgerEntry } from "@/lib/marketplace/types";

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
    <div className="space-y-5 max-w-7xl mx-auto pb-16">
      {/* ═══ STICKY CONTROL PANE (Title, Tab Switcher, Metrics, Search & Filter) ═══ */}
      <div className="sticky top-0 z-20 bg-isy-ivory pt-4 sm:pt-6 pb-4 -mx-3.5 sm:-mx-6 lg:-mx-8 px-3.5 sm:px-6 lg:px-8 border-b border-stone-200/80 shadow-2xs space-y-4">
        {/* Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900">
              Inventori &amp; Stok Kacamata
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
              Pantau ketersediaan stok fisik per varian warna kacamata dan riwayat mutasi audit ledger.
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex items-center gap-1 rounded-xl bg-isy-mist p-1 border border-isy-line self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab("stock")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                activeTab === "stock"
                  ? "bg-white text-isy-emerald shadow-2xs"
                  : "text-stone-500 hover:text-isy-ink"
              }`}
            >
              Stok Fisik ({inventory.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("ledger")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                activeTab === "ledger"
                  ? "bg-white text-isy-emerald shadow-2xs"
                  : "text-stone-500 hover:text-isy-ink"
              }`}
            >
              Audit Mutasi ({ledger.length})
            </button>
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-isy-line bg-white p-3.5 sm:p-4 shadow-2xs">
            <span className="text-[11px] font-bold uppercase text-stone-500 block">Total Unit Stok</span>
            <span className="text-lg sm:text-2xl font-black text-isy-emerald mt-1 block font-mono">
              {totalStockUnits} pcs
            </span>
            <span className="text-[10.5px] text-stone-400">Siap kirim</span>
          </div>

          <div className="rounded-2xl border border-isy-line bg-white p-3.5 sm:p-4 shadow-2xs">
            <span className="text-[11px] font-bold uppercase text-stone-500 block">Total Varian</span>
            <span className="text-lg sm:text-2xl font-black text-blue-600 mt-1 block font-mono">
              {totalVariants}
            </span>
            <span className="text-[10.5px] text-stone-400">SKU Varian warna</span>
          </div>

          <div className="rounded-2xl border border-isy-line bg-white p-3.5 sm:p-4 shadow-2xs">
            <span className="text-[11px] font-bold uppercase text-stone-500 block">Stok Menipis</span>
            <span className="text-lg sm:text-2xl font-black text-amber-600 mt-1 block font-mono">
              {lowStockCount}
            </span>
            <span className="text-[10.5px] text-stone-400">1 - 9 pcs tersisa</span>
          </div>

          <div className="rounded-2xl border border-isy-line bg-white p-3.5 sm:p-4 shadow-2xs">
            <span className="text-[11px] font-bold uppercase text-stone-500 block">Stok Habis</span>
            <span className="text-lg sm:text-2xl font-black text-red-600 mt-1 block font-mono">
              {outOfStockCount}
            </span>
            <span className="text-[10.5px] text-stone-400">Perlu restock segera</span>
          </div>
        </div>

        {feedbackMsg && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-800">
            <Check className="h-4 w-4 text-isy-green-bright" />
            <span>{feedbackMsg}</span>
          </div>
        )}

        {/* Toolbar Filter & Search for Stock Tab */}
        {activeTab === "stock" && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-2xs">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kacamata, SKU varian, warna..."
                className="w-full rounded-xl border border-stone-200 bg-[#FAF7F0] py-2 pl-9 pr-3 text-xs text-stone-800 focus:outline-hidden focus:ring-1 focus:ring-isy-emerald"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-stone-500 font-medium">Status:</span>
              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value as any)}
                className="rounded-xl border border-stone-200 bg-[#FAF7F0] px-3 py-2 text-xs font-bold text-isy-emerald focus:outline-hidden focus:ring-1 focus:ring-isy-emerald cursor-pointer"
              >
                <option value="all">Semua Stok</option>
                <option value="low">Menipis (&lt; 10 pcs)</option>
                <option value="out">Stok Habis (0 pcs)</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Main Tab Content (Scrolls independently below sticky controls) */}
      {activeTab === "stock" ? (
        <div className="space-y-4">

          {/* Table / Cards */}
          <div className="rounded-2xl border border-isy-line bg-white shadow-xs overflow-hidden">
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs text-isy-text-primary">
                <thead className="bg-[#FAF7F0] border-b border-isy-line text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                  <tr>
                    <th className="px-5 py-3.5">Kacamata &amp; Varian</th>
                    <th className="px-4 py-3.5">SKU Varian</th>
                    <th className="px-4 py-3.5">Bentuk</th>
                    <th className="px-4 py-3.5 text-center">Stok Fisik</th>
                    <th className="px-4 py-3.5 text-center">Status</th>
                    <th className="px-4 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-isy-line/60">
                  {filteredItems.map((item) => {
                    const isLow = item.stock > 0 && item.stock < 10;
                    const isOut = item.stock <= 0;

                    return (
                      <tr key={item.variantId} className="hover:bg-isy-mist/30 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="relative h-11 w-11 shrink-0 rounded-xl border border-isy-line bg-[#FAF7F0] overflow-hidden">
                              <Image
                                src={item.productImage || "/placeholder-glasses.png"}
                                alt={item.productName}
                                fill
                                className="object-contain p-1"
                              />
                            </div>
                            <div className="min-w-0">
                              <span className="font-bold text-isy-ink block truncate max-w-xs">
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
                          <span className="rounded bg-isy-mist px-2 py-0.5 text-[10px] font-bold text-isy-emerald border border-isy-line">
                            {item.shape}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 text-center">
                          <span className="font-mono text-sm font-black text-isy-emerald">
                            {item.stock}
                          </span>
                          <span className="text-[10px] text-stone-400 block">unit</span>
                        </td>

                        <td className="px-4 py-3.5 text-center">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              isOut
                                ? "bg-red-100 text-red-700"
                                : isLow
                                ? "bg-amber-100 text-amber-800"
                                : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {isOut ? "Habis" : isLow ? "Menipis" : "Aman"}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleOpenAdjust(item)}
                            className="rounded-xl border border-isy-line bg-isy-mist/70 px-3 py-1.5 text-xs font-bold text-isy-emerald hover:bg-isy-emerald hover:text-white transition-all"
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

            {/* Mobile Stacked Cards */}
            <div className="grid grid-cols-1 divide-y divide-isy-line md:hidden">
              {filteredItems.map((item) => (
                <div key={item.variantId} className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative h-12 w-12 shrink-0 rounded-xl border border-isy-line bg-[#FAF7F0] overflow-hidden">
                      <Image
                        src={item.productImage || "/placeholder-glasses.png"}
                        alt={item.productName}
                        fill
                        className="object-contain p-1"
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-isy-ink text-xs truncate">
                        {item.productName}
                      </h4>
                      <p className="text-[10.5px] text-stone-500 font-mono">
                        {item.variantSku} • {item.variantColor}
                      </p>
                      <p className="text-xs font-black text-isy-emerald mt-0.5 font-mono">
                        Stok: {item.stock} pcs
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenAdjust(item)}
                    className="rounded-xl border border-isy-line bg-isy-mist px-3 py-1.5 text-xs font-bold text-isy-emerald shrink-0"
                  >
                    Ubah
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Audit Ledger Tab */
        <div className="rounded-2xl border border-isy-line bg-white shadow-xs overflow-hidden">
          <div className="border-b border-isy-line bg-[#FAF7F0] p-4 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-isy-emerald flex items-center gap-2">
                <History className="h-4 w-4" />
                <span>Riwayat Audit Mutasi Inventori</span>
              </h3>
              <p className="text-[11px] text-stone-500">
                Pencatatan otomatis setiap penambahan, pengurangan, dan pesanan yang terjadi.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-isy-text-primary">
              <thead className="bg-[#FAF7F0]/60 border-b border-isy-line text-[10.5px] font-bold uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3">Produk &amp; Varian</th>
                  <th className="px-4 py-3">Perubahan</th>
                  <th className="px-4 py-3">Stok Akhir</th>
                  <th className="px-4 py-3">Tipe</th>
                  <th className="px-4 py-3">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-isy-line/60">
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
                      <tr key={entry.id} className="hover:bg-isy-mist/30">
                        <td className="px-4 py-3 text-[11px] text-stone-400 font-mono">
                          {new Date(entry.createdAt).toLocaleString("id-ID")}
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-bold text-isy-ink block">{entry.productName}</span>
                          <span className="text-[10px] text-stone-500 font-mono">{entry.variantSku}</span>
                        </td>
                        <td className="px-4 py-3 font-mono font-black">
                          <span className={isPositive ? "text-emerald-600" : "text-red-500"}>
                            {isPositive ? `+${entry.changeQty}` : entry.changeQty}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-isy-emerald">
                          {entry.balanceAfter} pcs
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded bg-isy-mist px-2 py-0.5 text-[9.5px] font-bold uppercase text-isy-emerald border border-isy-line">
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

      {/* Stock Adjustment Modal */}
      {adjustingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setAdjustingItem(null)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          />

          <div className="relative w-full max-w-md rounded-3xl border border-isy-line bg-white shadow-2xl p-6">
            <div className="flex items-center justify-between border-b border-isy-line pb-3 mb-4">
              <div>
                <h3 className="text-sm font-bold text-isy-emerald">Ubah Stok Fisik Varian</h3>
                <p className="text-[11px] text-stone-500 font-mono">{adjustingItem.variantSku}</p>
              </div>
              <button
                type="button"
                onClick={() => setAdjustingItem(null)}
                className="text-stone-400 hover:text-stone-600 p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdjustment} className="space-y-4 text-xs">
              <div className="rounded-xl bg-[#FAF7F0] p-3 border border-isy-line">
                <span className="font-bold text-isy-ink block">{adjustingItem.productName}</span>
                <span className="text-[11px] text-stone-500 block">Warna: {adjustingItem.variantColor}</span>
                <span className="text-[11px] text-stone-500 block mt-1">
                  Stok saat ini: <strong className="text-isy-emerald font-mono">{adjustingItem.stock} pcs</strong>
                </span>
              </div>

              <div>
                <label className="font-bold text-isy-ink block mb-1">Stok Fisik Baru (pcs) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={newStockInput}
                  onChange={(e) => setNewStockInput(Number(e.target.value))}
                  className="w-full rounded-xl border border-isy-line px-3 py-2.5 text-sm font-mono font-bold text-isy-emerald"
                />
              </div>

              <div>
                <label className="font-bold text-isy-ink block mb-1">Tipe Mutasi</label>
                <select
                  value={changeType}
                  onChange={(e) => setChangeType(e.target.value as any)}
                  className="w-full rounded-xl border border-isy-line px-3 py-2 text-xs font-semibold"
                >
                  <option value="manual_adjustment">Penyesuaian Manual (Koreksi Fisik)</option>
                  <option value="restock">Restock Pembelian Baru dari Supplier</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-isy-ink block mb-1">Catatan / Alasan</label>
                <input
                  type="text"
                  value={adjustmentNotes}
                  onChange={(e) => setAdjustmentNotes(e.target.value)}
                  placeholder="Contoh: Restock batch 10 pcs dari gudang"
                  className="w-full rounded-xl border border-isy-line px-3 py-2 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-isy-line pt-4">
                <button
                  type="button"
                  onClick={() => setAdjustingItem(null)}
                  className="rounded-xl border border-isy-line px-4 py-2 font-bold text-stone-600 hover:bg-isy-mist"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-isy-emerald px-5 py-2 font-bold text-white shadow-xs hover:bg-isy-emerald-hover active:scale-95 disabled:opacity-50"
                >
                  {isSubmitting ? "Menyimpan..." : "Simpan Perubahan Stok"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
