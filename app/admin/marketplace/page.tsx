import { Metadata } from "next";
import Link from "next/link";
import {
  Package,
  Layers,
  Sparkles,
  Sliders,
  ExternalLink,
  AlertTriangle,
  CreditCard,
  ShieldCheck,
  ClipboardCheck,
  Clock,
  ArrowRight,
} from "lucide-react";
import {
  getMarketplaceProducts,
  getInventoryLedger,
  getAllLensOptions,
  getMarketplaceSettings,
  getMarketplaceOrders,
} from "@/lib/marketplace/repository";
import { MarketplaceProduct, MarketplaceVariant, MarketplaceOrder } from "@/lib/marketplace/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ringkasan Marketplace | Admin CMS Optik I See You",
};

export default async function AdminMarketplaceOverviewPage() {
  const [{ products }, ledger, lenses, settings, orders] = await Promise.all([
    getMarketplaceProducts(),
    getInventoryLedger(),
    getAllLensOptions(),
    getMarketplaceSettings(),
    getMarketplaceOrders(),
  ]);

  const pendingOrders = orders.filter((o) => o.orderStatus === "WAITING_PAYMENT");
  const processingOrders = orders.filter((o) => o.orderStatus === "PROCESSING" || o.orderStatus === "PAID");

  const activeProducts = products.filter((p: MarketplaceProduct) => p.isMarketplaceEligible);
  const totalStock = products.reduce(
    (sum: number, p: MarketplaceProduct) =>
      sum + p.variants.reduce((vSum: number, v: MarketplaceVariant) => vSum + (v.stock || 0), 0),
    0
  );
  const lowStockVariants = products.flatMap((p: MarketplaceProduct) =>
    p.variants
      .filter((v: MarketplaceVariant) => v.stock <= 3)
      .map((v: MarketplaceVariant) => ({ product: p.name, variant: v.colorName, stock: v.stock }))
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-stone-900">
              I See You Marketplace
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
              <ShieldCheck className="w-3.5 h-3.5" /> Phase 2 Active
            </span>
          </div>
          <p className="text-sm text-stone-600 mt-1">
            Pusat manajemen katalog produk, stok inventori, paket lensa resep, dan pengaturan pembayaran toko online resmi.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/marketplace"
            target="_blank"
            className="inline-flex items-center gap-2 px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold rounded-xl transition shadow-sm"
          >
            <ExternalLink className="w-4 h-4" /> Kunjungi Marketplace
          </Link>
        </div>
      </div>

      {/* Pending Orders Alert Banner if any */}
      {pendingOrders.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/90 p-4 sm:p-5 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-amber-200/80 p-2 text-amber-900 shrink-0">
              <Clock className="h-5 w-5 animate-spin" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-amber-950">
                Ada {pendingOrders.length} Pesanan Masuk Membutuhkan Konfirmasi / ACC CS!
              </h3>
              <p className="text-xs text-amber-900/80 mt-0.5">
                Segera periksa bukti pembayaran atau konfirmasi via WhatsApp pembeli agar kacamata dapat segera diproses di lab lensa.
              </p>
            </div>
          </div>
          <Link
            href="/admin/marketplace/pesanan"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#104735] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#167B48] transition shadow-xs shrink-0"
          >
            <span>Verifikasi Pesanan ({pendingOrders.length})</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Orders Card */}
        <Link
          href="/admin/marketplace/pesanan"
          className="group bg-white p-5 rounded-2xl border border-stone-200 shadow-sm hover:border-[#104735] transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Pesanan Masuk
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition">
              <ClipboardCheck className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-stone-900 mt-3">
            {orders.length}
          </p>
          <p className="text-xs text-stone-600 mt-1">
            {pendingOrders.length > 0 ? (
              <span className="text-amber-700 font-bold">
                ● {pendingOrders.length} perlu ACC / verifikasi
              </span>
            ) : (
              <span className="text-emerald-700 font-semibold">Semua pesanan terproses</span>
            )}
          </p>
        </Link>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Total Produk Frame
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-stone-900 mt-3">
            {products.length}
          </p>
          <p className="text-xs text-stone-600 mt-1">
            <span className="text-emerald-700 font-semibold">{activeProducts.length} aktif</span> di etalase pembeli
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Total Fisik Stok
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-stone-900 mt-3">
            {totalStock} <span className="text-sm font-normal text-stone-500">unit</span>
          </p>
          <p className="text-xs text-stone-600 mt-1">
            {lowStockVariants.length > 0 ? (
              <span className="text-amber-600 font-semibold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 inline" /> {lowStockVariants.length} varian menipis
              </span>
            ) : (
              <span className="text-emerald-700 font-semibold">Semua varian stok aman</span>
            )}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Paket Lensa Resep
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-stone-900 mt-3">
            {lenses.length}
          </p>
          <p className="text-xs text-stone-600 mt-1">
            Siap untuk add-on checkout resep dokter
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Metode Pembayaran
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-xs font-bold bg-blue-100 text-blue-800">
              BCA
            </span>
            <span className="px-2 py-0.5 rounded text-xs font-bold bg-purple-100 text-purple-800">
              QRIS
            </span>
            <span className="text-xs text-stone-500 font-medium">Aktif</span>
          </div>
          <p className="text-xs text-stone-600 mt-1">
            Verifikasi manual CS via WhatsApp
          </p>
        </div>
      </div>

      {/* Quick Action Navigation Grid */}
      <div>
        <h2 className="text-lg font-bold text-stone-900 mb-4">
          Modul Marketplace
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          <Link
            href="/admin/marketplace/pesanan"
            className="group block p-5 bg-gradient-to-br from-emerald-50/40 via-white to-white rounded-2xl border-2 border-emerald-500/30 shadow-xs hover:border-[#104735] hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center group-hover:scale-105 transition">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              {pendingOrders.length > 0 && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-900 border border-amber-300">
                  {pendingOrders.length} Perlu ACC
                </span>
              )}
            </div>
            <h3 className="text-sm sm:text-base font-bold text-stone-900 mt-3 group-hover:text-emerald-800 transition">
              Pesanan &amp; Verifikasi CS
            </h3>
            <p className="text-xs text-stone-600 mt-1 leading-relaxed">
              Pantau pesanan masuk, verifikasi &amp; ACC bukti transfer pembeli via WhatsApp, dan input nomor resi kurir.
            </p>
          </Link>
          <Link
            href="/admin/marketplace/produk"
            className="group block p-6 bg-white rounded-2xl border border-stone-200 shadow-sm hover:border-emerald-500 hover:shadow-md transition"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:scale-105 transition">
              <Package className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-stone-900 mt-4 group-hover:text-emerald-700 transition">
              Katalog Produk & Varian
            </h3>
            <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
              Tambah frame baru, edit foto, warna varian, harga frame, dan sinkronisasi manifest virtual try-on.
            </p>
          </Link>

          <Link
            href="/admin/marketplace/inventori"
            className="group block p-6 bg-white rounded-2xl border border-stone-200 shadow-sm hover:border-blue-500 hover:shadow-md transition"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center group-hover:scale-105 transition">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-stone-900 mt-4 group-hover:text-blue-700 transition">
              Manajemen Stok & Mutasi
            </h3>
            <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
              Monitoring stok per varian warna frame, threshold peringatan menipis, dan riwayat mutasi keluar masuk.
            </p>
          </Link>

          <Link
            href="/admin/marketplace/lensa"
            className="group block p-6 bg-white rounded-2xl border border-stone-200 shadow-sm hover:border-purple-500 hover:shadow-md transition"
          >
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center group-hover:scale-105 transition">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-stone-900 mt-4 group-hover:text-purple-700 transition">
              Paket Lensa Resep
            </h3>
            <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
              Konfigurasi pilihan jenis lensa (Blueray, Photocromic, Bluechromic), range minus/silinder, dan harga pasang.
            </p>
          </Link>

          <Link
            href="/admin/marketplace/pengaturan"
            className="group block p-6 bg-white rounded-2xl border border-stone-200 shadow-sm hover:border-amber-500 hover:shadow-md transition"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center group-hover:scale-105 transition">
              <Sliders className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-stone-900 mt-4 group-hover:text-amber-700 transition">
              Pengaturan Pembayaran
            </h3>
            <p className="text-xs text-stone-600 mt-1.5 leading-relaxed">
              Atur rekening bank BCA ({settings.bcaAccountNumber}), gambar QRIS statis merchant, dan nomor CS WhatsApp.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
