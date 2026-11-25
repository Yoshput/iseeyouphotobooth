import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Package,
  Layers,
  Sparkles,
  Sliders,
  ExternalLink,
  AlertTriangle,
  ClipboardCheck,
  Clock,
  MessageSquare,
  Truck,
  CheckCircle2,
  ChevronRight,
  ShoppingBag,
  LayoutDashboard,
  Boxes,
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
  title: "Pusat Operasional Toko | Admin Optik I See You",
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
    <div className="space-y-6 max-w-7xl mx-auto pb-28 lg:pb-16">
      {/* ═══ EXECUTIVE HERO / COMMAND BANNER (DERMAYU PUSDALOPS AUTO-LAYOUT) ═══ */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#104735] via-[#0E3D2E] to-[#08261B] text-white p-5 sm:p-7 shadow-md border border-emerald-900/60">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
          {/* Left Text & Actions */}
          <div className="space-y-2.5 max-w-2xl flex-1">
            <div className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-emerald-200/90 flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Lokasi: Pusat Operasional Toko Online Optik I See You</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
              Pusat Operasional Toko
            </h1>

            <p className="text-xs sm:text-sm text-emerald-100/85 leading-relaxed">
              Pantau pesanan kacamata masuk secara aktual, verifikasi bukti transfer via WhatsApp, pemrosesan lab faset lensa resep, dan stok fisik katalog terpusat.
            </p>

            {/* Action CTAs */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-1">
              <Link
                href="/admin/marketplace/pesanan"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#104735] hover:bg-emerald-50 transition shadow-sm active:scale-95 touch-manipulation"
              >
                <ClipboardCheck className="h-4 w-4 text-[#104735]" />
                <span>Kelola Pesanan CS</span>
                {pendingOrders.length > 0 && (
                  <span className="rounded-full bg-[#104735] px-1.5 py-0.2 text-[9.5px] font-black text-white">
                    {pendingOrders.length}
                  </span>
                )}
              </Link>

              <Link
                href="/admin/marketplace/chat"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/25 border border-white/20 transition shadow-2xs active:scale-95 touch-manipulation"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Live Chat CS</span>
              </Link>

              <Link
                href="/marketplace"
                target="_blank"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20 border border-white/15 transition shadow-2xs active:scale-95 touch-manipulation"
                title="Buka Website Etalase Toko"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Kunjungi Toko</span>
              </Link>
            </div>
          </div>

          {/* Right 3D Floating Glasses Asset (Exclusive Luxury Visual Effect) */}
          <div className="relative shrink-0 flex items-center justify-center self-center md:self-auto pt-1 md:pt-0">
            {/* Ambient emerald radial glow aura */}
            <div className="absolute inset-0 bg-emerald-400/20 rounded-full blur-2xl -z-10 animate-pulse" />
            <div className="relative animate-float-gentle transition-transform duration-500">
              <Image
                src="/glasses/Transparan-Frame%20Depan/Frame%20Aviator.png"
                alt="Optik I See You Luxury Frame"
                width={260}
                height={140}
                priority
                className="w-36 xs:w-44 sm:w-56 md:w-60 h-auto object-contain drop-shadow-[0_16px_28px_rgba(0,0,0,0.55)] select-none pointer-events-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ═══ AKSES CEPAT OPERASIONAL (3-COLUMN AUTO LAYOUT ON MOBILE MATCHING SCREENSHOT 2) ═══ */}
      <div className="space-y-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold tracking-tight text-stone-900">
            Akses Cepat Operasional
          </h2>
          <p className="text-xs text-stone-500">
            Pintasan navigasi langsung ke seluruh modul pengelolaan toko online.
          </p>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-3.5">
          {/* Quick 1: Pesanan CS */}
          <Link
            href="/admin/marketplace/pesanan"
            className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-4 flex flex-col items-center justify-center text-center gap-2 shadow-2xs hover:border-[#104735] hover:shadow-xs transition-all active:scale-95 touch-manipulation"
          >
            <div className="absolute -top-3 -right-3 h-8 w-8 rounded-full bg-stone-50 border border-stone-100/60 pointer-events-none" />
            <div className="relative h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center text-[#104735] group-hover:bg-[#104735] group-hover:text-white transition">
              <ClipboardCheck className="h-5 w-5" />
              {pendingOrders.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-black text-white shadow-xs">
                  {pendingOrders.length}
                </span>
              )}
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-stone-800 leading-tight">
              Pesanan CS
            </span>
          </Link>

          {/* Quick 2: Live Chat */}
          <Link
            href="/admin/marketplace/chat"
            className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-4 flex flex-col items-center justify-center text-center gap-2 shadow-2xs hover:border-[#104735] hover:shadow-xs transition-all active:scale-95 touch-manipulation"
          >
            <div className="absolute -top-3 -right-3 h-8 w-8 rounded-full bg-stone-50 border border-stone-100/60 pointer-events-none" />
            <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center text-[#104735] group-hover:bg-[#104735] group-hover:text-white transition">
              <MessageSquare className="h-5 w-5" />
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-stone-800 leading-tight">
              Live Chat
            </span>
          </Link>

          {/* Quick 3: Katalog Produk */}
          <Link
            href="/admin/marketplace/produk"
            className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-4 flex flex-col items-center justify-center text-center gap-2 shadow-2xs hover:border-[#104735] hover:shadow-xs transition-all active:scale-95 touch-manipulation"
          >
            <div className="absolute -top-3 -right-3 h-8 w-8 rounded-full bg-stone-50 border border-stone-100/60 pointer-events-none" />
            <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center text-[#104735] group-hover:bg-[#104735] group-hover:text-white transition">
              <Package className="h-5 w-5" />
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-stone-800 leading-tight">
              Katalog Frame
            </span>
          </Link>

          {/* Quick 4: Stok Inventori */}
          <Link
            href="/admin/marketplace/inventori"
            className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-4 flex flex-col items-center justify-center text-center gap-2 shadow-2xs hover:border-[#104735] hover:shadow-xs transition-all active:scale-95 touch-manipulation"
          >
            <div className="absolute -top-3 -right-3 h-8 w-8 rounded-full bg-stone-50 border border-stone-100/60 pointer-events-none" />
            <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center text-[#104735] group-hover:bg-[#104735] group-hover:text-white transition">
              <Layers className="h-5 w-5" />
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-stone-800 leading-tight">
              Stok Fisik
            </span>
          </Link>

          {/* Quick 5: Paket Lensa */}
          <Link
            href="/admin/marketplace/lensa"
            className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-4 flex flex-col items-center justify-center text-center gap-2 shadow-2xs hover:border-[#104735] hover:shadow-xs transition-all active:scale-95 touch-manipulation"
          >
            <div className="absolute -top-3 -right-3 h-8 w-8 rounded-full bg-stone-50 border border-stone-100/60 pointer-events-none" />
            <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center text-[#104735] group-hover:bg-[#104735] group-hover:text-white transition">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-stone-800 leading-tight">
              Paket Lensa
            </span>
          </Link>

          {/* Quick 6: Pengaturan */}
          <Link
            href="/admin/marketplace/pengaturan"
            className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-4 flex flex-col items-center justify-center text-center gap-2 shadow-2xs hover:border-[#104735] hover:shadow-xs transition-all active:scale-95 touch-manipulation"
          >
            <div className="absolute -top-3 -right-3 h-8 w-8 rounded-full bg-stone-50 border border-stone-100/60 pointer-events-none" />
            <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center text-[#104735] group-hover:bg-[#104735] group-hover:text-white transition">
              <Sliders className="h-5 w-5" />
            </div>
            <span className="text-[11px] sm:text-xs font-bold text-stone-800 leading-tight">
              Pengaturan
            </span>
          </Link>
        </div>
      </div>

      {/* ═══ RINGKASAN OPERASIONAL TOKO (2-COLUMN AUTO LAYOUT ON MOBILE) ═══ */}
      <div className="space-y-3">
        <h2 className="text-sm sm:text-base font-bold tracking-tight text-stone-900">
          Ringkasan Operasional Toko
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Card 1: Orders */}
          <Link
            href="/admin/marketplace/pesanan"
            className="group rounded-2xl border border-stone-200 bg-white p-4 sm:p-5 shadow-2xs hover:border-[#104735] transition block"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Pesanan Masuk
              </span>
              <ClipboardCheck className="h-4 w-4 text-stone-400 group-hover:text-[#104735] transition" />
            </div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-mono">
                {orders.length}
              </span>
              <span className="text-xs text-stone-500">pesanan</span>
            </div>
            <div className="mt-2 text-[11px] sm:text-xs text-stone-600">
              {pendingOrders.length > 0 ? (
                <span className="font-semibold text-stone-800">
                  {pendingOrders.length} perlu verifikasi CS
                </span>
              ) : (
                <span className="text-[#104735] font-semibold flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-[#104735]" />
                  Semua terproses
                </span>
              )}
            </div>
          </Link>

          {/* Card 2: Processing in Lab */}
          <Link
            href="/admin/marketplace/pesanan"
            className="group rounded-2xl border border-stone-200 bg-white p-4 sm:p-5 shadow-2xs hover:border-[#104735] transition block"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Diproses Lab Lensa
              </span>
              <CheckCircle2 className="h-4 w-4 text-stone-400 group-hover:text-[#104735] transition" />
            </div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#104735] font-mono">
                {processingOrders.length}
              </span>
              <span className="text-xs text-stone-500">antrean</span>
            </div>
            <div className="mt-2 text-[11px] sm:text-xs text-stone-500">
              Faset CNC presisi di optik
            </div>
          </Link>

          {/* Card 3: Physical Stock */}
          <Link
            href="/admin/marketplace/inventori"
            className="group rounded-2xl border border-stone-200 bg-white p-4 sm:p-5 shadow-2xs hover:border-[#104735] transition block"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Total Fisik Stok
              </span>
              <Layers className="h-4 w-4 text-stone-400 group-hover:text-[#104735] transition" />
            </div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-mono">
                {totalStock}
              </span>
              <span className="text-xs text-stone-500">unit</span>
            </div>
            <div className="mt-2 text-[11px] sm:text-xs">
              {lowStockVariants.length > 0 ? (
                <span className="font-semibold text-stone-700">
                  {lowStockVariants.length} varian menipis
                </span>
              ) : (
                <span className="text-[#104735] font-semibold">
                  Ketersediaan aman
                </span>
              )}
            </div>
          </Link>

          {/* Card 4: Active Frames */}
          <Link
            href="/admin/marketplace/produk"
            className="group rounded-2xl border border-stone-200 bg-white p-4 sm:p-5 shadow-2xs hover:border-[#104735] transition block"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Katalog Frame Aktif
              </span>
              <Package className="h-4 w-4 text-stone-400 group-hover:text-[#104735] transition" />
            </div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-extrabold text-stone-900 font-mono">
                {activeProducts.length}
              </span>
              <span className="text-xs text-stone-500">model</span>
            </div>
            <div className="mt-2 text-[11px] sm:text-xs text-stone-500">
              Dari {products.length} terdaftar
            </div>
          </Link>
        </div>
      </div>

      {/* ═══ ALUR PIPELINE PESANAN (CLEAN WHITE CARDS WITH SHADOW & STROKE) ═══ */}
      <div className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 shadow-2xs space-y-3.5">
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
            <span className="hidden sm:inline">Buka Semua Pesanan</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
          {/* Step 1 */}
          <div className="rounded-2xl border border-stone-200 bg-white p-3.5 sm:p-4 space-y-1 shadow-2xs hover:border-[#104735] transition">
            <div className="flex items-center justify-between text-xs text-stone-800 font-bold">
              <span>1. Perlu ACC</span>
              <span className="font-mono font-black text-[#104735] text-base">{pendingOrders.length}</span>
            </div>
            <p className="text-[11px] text-stone-500">Verifikasi bukti transfer CS</p>
          </div>

          {/* Step 2 */}
          <div className="rounded-2xl border border-stone-200 bg-white p-3.5 sm:p-4 space-y-1 shadow-2xs hover:border-[#104735] transition">
            <div className="flex items-center justify-between text-xs text-stone-800 font-bold">
              <span>2. Lab Lensa</span>
              <span className="font-mono font-black text-[#104735] text-base">{processingOrders.length}</span>
            </div>
            <p className="text-[11px] text-stone-500">Faset kacamata &amp; lensa</p>
          </div>

          {/* Step 3 */}
          <div className="rounded-2xl border border-stone-200 bg-white p-3.5 sm:p-4 space-y-1 shadow-2xs hover:border-[#104735] transition">
            <div className="flex items-center justify-between text-xs text-stone-800 font-bold">
              <span>3. Dikirim Kurir</span>
              <span className="font-mono font-black text-[#104735] text-base">{shippedOrders.length}</span>
            </div>
            <p className="text-[11px] text-stone-500">Nomor resi kurir aktif</p>
          </div>

          {/* Step 4 */}
          <div className="rounded-2xl border border-stone-200 bg-white p-3.5 sm:p-4 space-y-1 shadow-2xs hover:border-[#104735] transition">
            <div className="flex items-center justify-between text-xs text-stone-800 font-bold">
              <span>4. Selesai</span>
              <span className="font-mono font-black text-stone-900 text-base">{completedOrders.length}</span>
            </div>
            <p className="text-[11px] text-stone-500">Diterima oleh pembeli</p>
          </div>
        </div>
      </div>

      {/* ═══ MOBILE BOTTOM NAVIGATION DOCK (FIXED APP BAR ON MOBILE ONLY) ═══ */}
      <nav
        aria-label="Navigasi Bawah Mobile"
        className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 py-1.5 px-2 flex items-center justify-around shadow-[0_-4px_24px_rgba(0,0,0,0.08)] lg:hidden"
      >
        <Link
          href="/admin/marketplace"
          className="flex flex-col items-center justify-center py-1 px-3 text-[#104735] font-bold text-[10px] gap-0.5"
        >
          <LayoutDashboard className="h-5 w-5" />
          <span>Dasbor</span>
        </Link>

        <Link
          href="/admin/marketplace/pesanan"
          className="flex flex-col items-center justify-center py-1 px-3 text-stone-600 hover:text-[#104735] font-semibold text-[10px] gap-0.5 relative"
        >
          <ClipboardCheck className="h-5 w-5" />
          <span>Pesanan</span>
          {pendingOrders.length > 0 && (
            <span className="absolute top-0.5 right-2 h-2 w-2 rounded-full bg-rose-600 ring-2 ring-white" />
          )}
        </Link>

        <Link
          href="/admin/marketplace/chat"
          className="flex flex-col items-center justify-center py-1 px-3 text-stone-600 hover:text-[#104735] font-semibold text-[10px] gap-0.5"
        >
          <MessageSquare className="h-5 w-5" />
          <span>Live Chat</span>
        </Link>

        <Link
          href="/admin/marketplace/produk"
          className="flex flex-col items-center justify-center py-1 px-3 text-stone-600 hover:text-[#104735] font-semibold text-[10px] gap-0.5"
        >
          <Package className="h-5 w-5" />
          <span>Produk</span>
        </Link>

        <Link
          href="/admin/marketplace/inventori"
          className="flex flex-col items-center justify-center py-1 px-3 text-stone-600 hover:text-[#104735] font-semibold text-[10px] gap-0.5"
        >
          <Layers className="h-5 w-5" />
          <span>Stok</span>
        </Link>
      </nav>
    </div>
  );
}
