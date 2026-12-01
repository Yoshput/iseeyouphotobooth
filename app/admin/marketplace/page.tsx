import { Metadata } from "next";
import { headers } from "next/headers";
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
  const reqHeaders = await headers();
  const host = (reqHeaders.get("x-forwarded-host") || reqHeaders.get("host") || "").toLowerCase();
  const shopHref = host.startsWith("admin.")
    ? host.includes("localhost")
      ? "http://localhost:3000/marketplace"
      : "https://optikiseeyou.com/marketplace"
    : "/marketplace";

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
    <div className="space-y-6 max-w-7xl mx-auto pb-36 sm:pb-20">
      {/* ═══ EXECUTIVE HERO / COMMAND BANNER (COMPACT MOBILE-FIRST AUTO-LAYOUT) ═══ */}
      <div
        data-tour="marketplace-hero"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#104735] via-[#0E3D2E] to-[#08261B] text-white p-5 sm:p-7 md:p-8 shadow-md border border-emerald-900/60"
      >
        {/* Floating Pastel Glasses Asset in Top-Right Corner (Kanan Atas) */}
        <div className="absolute top-3.5 right-3.5 sm:top-5 sm:right-6 md:right-8 w-20 sm:w-32 md:w-40 pointer-events-none select-none z-10">
          <div className="relative flex items-center justify-center">
            {/* Ambient emerald radial glow aura */}
            <div className="absolute inset-0 bg-emerald-400/20 rounded-full blur-xl -z-10 animate-pulse" />
            <div className="relative animate-float-gentle transition-transform duration-500">
              <Image
                src="/glasses/Transparan-Frame%20Depan/Cat%20Eye%20Pastel.png"
                alt="Optik I See You Pastel Frame"
                width={200}
                height={100}
                priority
                className="w-full h-auto object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)]"
              />
            </div>
          </div>
        </div>

        {/* Content Area — Generous Breathing Room */}
        <div className="relative z-20 space-y-4 max-w-2xl">
          <div className="pr-24 sm:pr-36 md:pr-44 space-y-1.5">
            <h1 className="text-lg sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight">
              Pusat Operasional Toko
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/85 leading-relaxed max-w-md">
              Pantau pesanan masuk, verifikasi pembayaran, dan kelola stok katalog toko.
            </p>
          </div>

          {/* Action CTAs with Structured Mobile Hierarchy & iOS Tactile Bounce */}
          <div className="pt-1.5 flex flex-col sm:flex-row sm:items-center gap-2">
            {/* Primary Action: Kelola Pesanan CS */}
            <Link
              href="/admin/marketplace/pesanan"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-[#104735] hover:bg-emerald-50 transition-all shadow-sm active:scale-95 touch-manipulation ios-tap-bounce min-h-[40px]"
            >
              <ClipboardCheck className="h-4 w-4 text-[#104735]" />
              <span>Kelola Pesanan CS</span>
              {pendingOrders.length > 0 && (
                <span className="rounded-full bg-[#104735] px-1.5 py-0.2 text-[9.5px] font-black text-white">
                  {pendingOrders.length}
                </span>
              )}
            </Link>

            {/* Secondary Actions: Live Chat CS and Kunjungi Toko (Side-by-side 2 cols on mobile) */}
            <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
              <Link
                href="/admin/marketplace/chat"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs sm:text-sm font-bold text-white hover:bg-white/25 border border-white/20 transition-all shadow-2xs active:scale-95 touch-manipulation ios-tap-bounce min-h-[38px] text-center"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Live Chat CS</span>
              </Link>

              <a
                href={shopHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs sm:text-sm font-bold text-white hover:bg-white/20 border border-white/15 transition-all shadow-2xs active:scale-95 touch-manipulation ios-tap-bounce min-h-[38px] text-center"
                title="Buka Website Etalase Toko"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Kunjungi Toko</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ═══ AKSES CEPAT OPERASIONAL (3-COLUMN AUTO LAYOUT ON MOBILE MATCHING SCREENSHOT 2) ═══ */}
      <div data-tour="marketplace-quick-access" className="space-y-3">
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
            className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-4 flex flex-col items-center justify-center text-center gap-2 shadow-2xs hover:border-[#104735] hover:shadow-xs transition-all active:scale-95 touch-manipulation ios-tap-bounce"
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
            className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-4 flex flex-col items-center justify-center text-center gap-2 shadow-2xs hover:border-[#104735] hover:shadow-xs transition-all active:scale-95 touch-manipulation ios-tap-bounce"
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
            className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-4 flex flex-col items-center justify-center text-center gap-2 shadow-2xs hover:border-[#104735] hover:shadow-xs transition-all active:scale-95 touch-manipulation ios-tap-bounce"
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
            className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-4 flex flex-col items-center justify-center text-center gap-2 shadow-2xs hover:border-[#104735] hover:shadow-xs transition-all active:scale-95 touch-manipulation ios-tap-bounce"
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
            className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-4 flex flex-col items-center justify-center text-center gap-2 shadow-2xs hover:border-[#104735] hover:shadow-xs transition-all active:scale-95 touch-manipulation ios-tap-bounce"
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
            className="group relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-3 sm:p-4 flex flex-col items-center justify-center text-center gap-2 shadow-2xs hover:border-[#104735] hover:shadow-xs transition-all active:scale-95 touch-manipulation ios-tap-bounce"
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
      <div data-tour="marketplace-summary" className="space-y-3">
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
      <div data-tour="marketplace-pipeline" className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6 shadow-2xs space-y-3.5">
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
    </div>
  );
}
