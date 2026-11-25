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
  MessageSquare,
  Truck,
  CheckCircle2,
  ChevronRight,
  ShoppingBag,
} from "lucide-react";
import {
  getMarketplaceProducts,
  getInventoryLedger,
  getAllLensOptions,
  getMarketplaceSettings,
  getMarketplaceOrders,
} from "@/lib/marketplace/repository";
import { MarketplaceProduct, MarketplaceVariant } from "@/lib/marketplace/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pusat Kendali Toko Online | Admin Optik I See You",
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
  const processingOrders = orders.filter(
    (o) => o.orderStatus === "PROCESSING" || o.orderStatus === "PAID"
  );
  const shippedOrders = orders.filter((o) => o.orderStatus === "SHIPPED");
  const completedOrders = orders.filter((o) => o.orderStatus === "COMPLETED");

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
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* ═══ EXECUTIVE HERO / COMMAND BANNER (DERMAYU PUSDALOPS AESTHETIC) ═══ */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#104735] via-[#0E3D2E] to-[#08261B] text-white p-6 sm:p-8 shadow-md border border-emerald-900/60">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-emerald-200 border border-white/15 backdrop-blur-xs">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Pusat Kendali Toko Online • Optik I See You</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
              Pusat Operasional Toko &amp; CS Marketplace
            </h1>

            <p className="text-xs sm:text-sm text-emerald-100/85 leading-relaxed">
              Pantau pesanan kacamata masuk secara aktual, verifikasi bukti transfer pembayaran via WhatsApp, pemrosesan lab faset lensa resep, dan ketersediaan stok fisik katalog secara terpusat.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <Link
              href="/admin/marketplace/pesanan"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#104735] hover:bg-emerald-50 transition shadow-sm active:scale-95 touch-manipulation"
            >
              <ClipboardCheck className="h-4 w-4 text-[#104735]" />
              <span>Kelola Pesanan CS</span>
              {pendingOrders.length > 0 && (
                <span className="rounded-full bg-rose-600 px-1.5 py-0.2 text-[10px] font-black text-white">
                  {pendingOrders.length}
                </span>
              )}
            </Link>

            <Link
              href="/admin/marketplace/chat"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/25 border border-white/20 transition shadow-2xs active:scale-95 touch-manipulation"
            >
              <MessageSquare className="h-4 w-4" />
              <span>Live Chat CS</span>
            </Link>

            <Link
              href="/marketplace"
              target="_blank"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-white/20 border border-white/15 transition shadow-2xs active:scale-95 touch-manipulation"
              title="Buka Website Etalase Marketplace"
            >
              <ExternalLink className="h-4 w-4" />
              <span className="hidden sm:inline">Kunjungi Toko</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ═══ CLEAN EXECUTIVE KPI STAT CARDS ═══ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Orders */}
        <Link
          href="/admin/marketplace/pesanan"
          className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs hover:border-[#104735] transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Total Pesanan Masuk
            </span>
            <ClipboardCheck className="h-4 w-4 text-stone-400 group-hover:text-[#104735] transition" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-mono">
              {orders.length}
            </span>
            <span className="text-xs text-stone-500">pesanan</span>
          </div>
          <div className="mt-2 text-xs">
            {pendingOrders.length > 0 ? (
              <span className="inline-flex items-center gap-1 font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                <Clock className="h-3 w-3 animate-spin" />
                {pendingOrders.length} perlu verifikasi ACC
              </span>
            ) : (
              <span className="text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3" />
                Semua pesanan terproses
              </span>
            )}
          </div>
        </Link>

        {/* Card 2: Processing in Lab */}
        <Link
          href="/admin/marketplace/pesanan"
          className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs hover:border-[#104735] transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Diproses Lab Lensa
            </span>
            <CheckCircle2 className="h-4 w-4 text-stone-400 group-hover:text-emerald-700 transition" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#104735] font-mono">
              {processingOrders.length}
            </span>
            <span className="text-xs text-stone-500">antrean faset</span>
          </div>
          <div className="mt-2 text-xs text-stone-500">
            Pengerjaan lensa CNC presisi di optik
          </div>
        </Link>

        {/* Card 3: Physical Stock */}
        <Link
          href="/admin/marketplace/inventori"
          className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs hover:border-[#104735] transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Total Fisik Stok
            </span>
            <Layers className="h-4 w-4 text-stone-400 group-hover:text-blue-700 transition" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-mono">
              {totalStock}
            </span>
            <span className="text-xs text-stone-500">unit kacamata</span>
          </div>
          <div className="mt-2 text-xs">
            {lowStockVariants.length > 0 ? (
              <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                <AlertTriangle className="h-3 w-3" />
                {lowStockVariants.length} varian menipis (&le; 3 pcs)
              </span>
            ) : (
              <span className="text-emerald-700 font-semibold">
                Ketersediaan stok aman
              </span>
            )}
          </div>
        </Link>

        {/* Card 4: Active Frames */}
        <Link
          href="/admin/marketplace/produk"
          className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs hover:border-[#104735] transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Katalog Frame Aktif
            </span>
            <Package className="h-4 w-4 text-stone-400 group-hover:text-purple-700 transition" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-mono">
              {activeProducts.length}
            </span>
            <span className="text-xs text-stone-500">model live</span>
          </div>
          <div className="mt-2 text-xs text-stone-500">
            Dari {products.length} model frame terdaftar
          </div>
        </Link>
      </div>

      {/* ═══ ORDER FLOW PIPELINE PROGRESS ═══ */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-stone-900">
              Alur Pipeline Pesanan Toko Online
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Status perjalanan pesanan pembeli dari pembayaran hingga paket selesai diterima.
            </p>
          </div>
          <Link
            href="/admin/marketplace/pesanan"
            className="text-xs font-bold text-[#104735] hover:underline inline-flex items-center gap-1"
          >
            <span>Buka Semua Pesanan</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
          {/* Step 1 */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 space-y-1">
            <div className="flex items-center justify-between text-xs text-amber-900 font-semibold">
              <span>1. Perlu ACC Bayar</span>
              <span className="font-mono font-bold text-amber-950 text-sm">{pendingOrders.length}</span>
            </div>
            <p className="text-[11px] text-amber-800/80">Verifikasi manual bukti transfer CS</p>
          </div>

          {/* Step 2 */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 space-y-1">
            <div className="flex items-center justify-between text-xs text-emerald-900 font-semibold">
              <span>2. Diproses Lab Lensa</span>
              <span className="font-mono font-bold text-emerald-950 text-sm">{processingOrders.length}</span>
            </div>
            <p className="text-[11px] text-emerald-800/80">Faset kacamata &amp; pemasangan lensa</p>
          </div>

          {/* Step 3 */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3.5 space-y-1">
            <div className="flex items-center justify-between text-xs text-blue-900 font-semibold">
              <span>3. Dikirim Kurir</span>
              <span className="font-mono font-bold text-blue-950 text-sm">{shippedOrders.length}</span>
            </div>
            <p className="text-[11px] text-blue-800/80">Nomor resi aktif &amp; terlacak</p>
          </div>

          {/* Step 4 */}
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 space-y-1">
            <div className="flex items-center justify-between text-xs text-stone-700 font-semibold">
              <span>4. Pesanan Selesai</span>
              <span className="font-mono font-bold text-stone-900 text-sm">{completedOrders.length}</span>
            </div>
            <p className="text-[11px] text-stone-500">Telah diterima oleh pembeli</p>
          </div>
        </div>
      </div>

      {/* ═══ CLEAN MODUL OPERASIONAL MARKETPLACE ═══ */}
      <div className="space-y-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-stone-900">
            Modul Operasional Toko
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Akses langsung menu pengelolaan katalog, stok, pesanan CS, dan konfigurasi pembayaran.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Module 1: Pesanan & Verifikasi */}
          <Link
            href="/admin/marketplace/pesanan"
            className="group block p-5 rounded-2xl border border-stone-200 bg-white shadow-2xs hover:border-[#104735] hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <ClipboardCheck className="h-5 w-5 text-[#104735]" />
              {pendingOrders.length > 0 && (
                <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-black text-rose-800">
                  {pendingOrders.length} Perlu ACC
                </span>
              )}
            </div>
            <h3 className="text-sm sm:text-base font-bold text-stone-900 mt-3 group-hover:text-[#104735] transition">
              Pesanan &amp; Verifikasi CS
            </h3>
            <p className="text-xs text-stone-500 mt-1 leading-relaxed">
              Pantau pesanan masuk secara aktual, ACC pembayaran via WhatsApp, dan input nomor resi kurir pengiriman.
            </p>
          </Link>

          {/* Module 2: Live Chat */}
          <Link
            href="/admin/marketplace/chat"
            className="group block p-5 rounded-2xl border border-stone-200 bg-white shadow-2xs hover:border-[#104735] hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <MessageSquare className="h-5 w-5 text-emerald-700" />
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                Real-time
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-stone-900 mt-3 group-hover:text-[#104735] transition">
              Live Chat CS Marketplace
            </h3>
            <p className="text-xs text-stone-500 mt-1 leading-relaxed">
              Layanan interaksi pesan langsung dengan calon pembeli kacamata di website secara real-time.
            </p>
          </Link>

          {/* Module 3: Katalog Produk */}
          <Link
            href="/admin/marketplace/produk"
            className="group block p-5 rounded-2xl border border-stone-200 bg-white shadow-2xs hover:border-[#104735] hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <Package className="h-5 w-5 text-stone-700" />
              <span className="text-xs text-stone-400 font-mono font-bold">
                {products.length} model
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-stone-900 mt-3 group-hover:text-[#104735] transition">
              Katalog Produk &amp; Varian
            </h3>
            <p className="text-xs text-stone-500 mt-1 leading-relaxed">
              Atur frame kacamata, foto produk, varian warna, harga dasar, diskon promo, dan status publish etalase.
            </p>
          </Link>

          {/* Module 4: Stok Inventori */}
          <Link
            href="/admin/marketplace/inventori"
            className="group block p-5 rounded-2xl border border-stone-200 bg-white shadow-2xs hover:border-[#104735] hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <Layers className="h-5 w-5 text-stone-700" />
              <span className="text-xs text-stone-400 font-mono font-bold">
                {totalStock} pcs
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-stone-900 mt-3 group-hover:text-[#104735] transition">
              Inventori &amp; Stok Fisik
            </h3>
            <p className="text-xs text-stone-500 mt-1 leading-relaxed">
              Monitoring ketersediaan stok fisik per varian kacamata, threshold menipis, dan riwayat mutasi audit ledger.
            </p>
          </Link>

          {/* Module 5: Paket Lensa */}
          <Link
            href="/admin/marketplace/lensa"
            className="group block p-5 rounded-2xl border border-stone-200 bg-white shadow-2xs hover:border-[#104735] hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <Sparkles className="h-5 w-5 text-stone-700" />
              <span className="text-xs text-stone-400 font-mono font-bold">
                {lenses.length} paket
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-stone-900 mt-3 group-hover:text-[#104735] transition">
              Paket Lensa Resep
            </h3>
            <p className="text-xs text-stone-500 mt-1 leading-relaxed">
              Konfigurasi pilihan jenis lensa (Blueray, Photocromic, Bluechromic), batas resep silinder/minus, dan biaya pasang.
            </p>
          </Link>

          {/* Module 6: Pengaturan Toko */}
          <Link
            href="/admin/marketplace/pengaturan"
            className="group block p-5 rounded-2xl border border-stone-200 bg-white shadow-2xs hover:border-[#104735] hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <Sliders className="h-5 w-5 text-stone-700" />
              <span className="text-xs text-stone-400 font-semibold">Aktif</span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-stone-900 mt-3 group-hover:text-[#104735] transition">
              Pengaturan Pembayaran &amp; Toko
            </h3>
            <p className="text-xs text-stone-500 mt-1 leading-relaxed">
              Atur rekening bank BCA ({settings.bcaAccountNumber}), QRIS statis merchant, dan nomor CS WhatsApp resmi.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
