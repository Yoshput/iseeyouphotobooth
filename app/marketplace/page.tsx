import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Glasses,
  Sparkles,
  ShieldCheck,
  Check,
  Search,
  Truck,
  MessageSquare,
  HelpCircle,
} from "lucide-react";
import {
  getFeaturedMarketplaceProducts,
  getNewArrivalProducts,
  getLensOptions,
  getMarketplaceSettings,
} from "@/lib/marketplace/repository";
import MarketplaceProductCard from "@/components/marketplace/MarketplaceProductCard";

export const dynamic = "force-dynamic";

export default async function MarketplaceLandingPage() {
  const [featuredProducts, newArrivals, lensOptions, settings] = await Promise.all([
    getFeaturedMarketplaceProducts(4),
    getNewArrivalProducts(8),
    getLensOptions(),
    getMarketplaceSettings(),
  ]);

  const frameCategories = [
    { name: "Semua Frame", shape: "all", count: "100+ Model" },
    { name: "Cat-Eye", shape: "Cat-Eye", count: "Feminim & Chic" },
    { name: "Square", shape: "Square", count: "Tegas & Elegan" },
    { name: "Round", shape: "Round", count: "Klasik & Retro" },
    { name: "Oval", shape: "Oval", count: "Soft & Natural" },
    { name: "Browline", shape: "Browline", count: "Smart & Vintage" },
  ];

  return (
    <div className="space-y-12 sm:space-y-16 pb-16 bg-[#F7F4EC]/30">
      {/* 1. Hero Banner */}
      <section className="relative overflow-hidden bg-[#F7F4EC] border-b border-[#E6E3D9] pt-10 pb-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Content */}
            <div className="space-y-5 lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#104735]/10 border border-[#104735]/20">
                <span className="h-2 w-2 rounded-full bg-[#167B48] animate-pulse" />
                <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#104735]">
                  Official Online Store • Optik I See You
                </span>
              </div>

              <h1 className="text-3xl font-black tracking-tight text-[#104735] sm:text-4xl lg:text-5xl leading-tight">
                Temukan Frame Impian &amp; Pasang Lensa Resep Tanpa Ribet
              </h1>

              <p className="text-sm sm:text-base text-[#68746D] leading-relaxed max-w-2xl">
                Koleksi frame kacamata trendi, titanium ringan, dan asetat solid dengan paket lensa anti radiasi blueray, photochromic, dan antifog. Guest checkout instan, bayar mudah via QRIS statis atau Transfer BCA resmi.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Link
                  href="/marketplace/katalog"
                  className="flex items-center justify-center gap-2 rounded-full bg-[#104735] px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-md hover:bg-[#167B48] active:scale-95 transition-all touch-manipulation"
                >
                  <span>Mulai Belanja Sekarang</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/try-on"
                  className="flex items-center justify-center gap-2 rounded-full border-2 border-[#104735]/30 bg-white px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-[#104735] shadow-2xs hover:bg-[#FAF8F3] hover:border-[#104735] active:scale-95 transition-all touch-manipulation"
                >
                  <Glasses className="h-4 w-4 text-[#167B48]" />
                  <span>Coba Virtual (AR Try-On)</span>
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-3 pt-6 border-t border-[#E6E3D9] text-xs">
                <div>
                  <span className="font-extrabold text-[#104735] block text-sm">Tanpa Akun</span>
                  <span className="text-[#68746D] text-[11px]">Guest checkout langsung</span>
                </div>
                <div>
                  <span className="font-extrabold text-[#104735] block text-sm">Resep Medis</span>
                  <span className="text-[#68746D] text-[11px]">Bisa upload foto resep</span>
                </div>
                <div>
                  <span className="font-extrabold text-[#104735] block text-sm">Respon Cepat</span>
                  <span className="text-[#68746D] text-[11px]">CS WhatsApp siap bantu</span>
                </div>
              </div>
            </div>

            {/* Right Hero Visual Cards */}
            <div className="relative lg:col-span-5">
              <div className="relative aspect-[4/3] sm:aspect-square w-full rounded-3xl overflow-hidden border border-[#E6E3D9] bg-white shadow-lg">
                <Image
                  src="/katalog/Clarity Series/1-medium.webp"
                  alt="Koleksi Frame Optik I See You"
                  fill
                  priority
                  className="object-contain p-6 sm:p-8"
                />

                {/* Floating promo badge */}
                <div className="absolute top-4 right-4 rounded-2xl bg-white/95 backdrop-blur-md p-3 border border-[#E6E3D9] shadow-md">
                  <span className="block text-[10px] font-bold uppercase text-[#68746D]">Mulai Dari</span>
                  <span className="text-base font-black text-[#104735]">Rp 250.000</span>
                  <span className="block text-[10px] text-[#167B48] font-bold">+ Gratis Periksa Mata</span>
                </div>

                {/* Floating customer guarantee */}
                <div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-[#104735]/95 backdrop-blur-md p-3.5 text-white shadow-lg flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold leading-tight">Pemotongan Lensa Presisi</h4>
                    <p className="text-[10px] text-emerald-200">Dikerjakan di Lab Optik CNC Berlisensi</p>
                  </div>
                  <ShieldCheck className="h-6 w-6 text-[#167B48] shrink-0" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shape Categories Filter Chips */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#104735]">
              Pilih Berdasarkan Bentuk Wajah &amp; Frame
            </h2>
            <p className="text-xs text-[#68746D]">
              Temukan siluet frame kacamata yang paling sesuai dengan proporsi wajahmu
            </p>
          </div>
          <Link
            href="/marketplace/katalog"
            className="hidden sm:flex items-center gap-1 text-xs font-bold text-[#104735] hover:underline"
          >
            <span>Semua Bentuk</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-6">
          {frameCategories.map((cat) => (
            <Link
              key={cat.shape}
              href={`/marketplace/katalog?shape=${cat.shape}`}
              className="flex flex-col justify-between rounded-2xl border border-[#E6E3D9] bg-white p-3.5 text-left transition-all hover:border-[#104735]/50 hover:shadow-xs group active:scale-95"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F7F4EC] text-[#104735] group-hover:bg-[#104735] group-hover:text-white transition-colors">
                  <Glasses className="h-4 w-4" />
                </span>
                <span className="text-[10px] text-[#68746D] font-mono">→</span>
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#263B32] group-hover:text-[#104735] transition-colors">
                  {cat.name}
                </h3>
                <p className="text-[10.5px] text-[#68746D]">{cat.count}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-end justify-between mb-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#167B48]">
                Pilihan Terbaik
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#104735]">
                Koleksi Paling Populer
              </h2>
            </div>
            <Link
              href="/marketplace/katalog?sortBy=popular"
              className="flex items-center gap-1 text-xs sm:text-sm font-bold text-[#104735] hover:underline"
            >
              <span>Lihat Selengkapnya</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <MarketplaceProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* 4. Lens Packages Explainer Section */}
      <section className="bg-white border-y border-[#E6E3D9] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#167B48]">
              Kualitas Optik Terbaik
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#104735] mt-1">
              Pilihan Paket Lensa Resep Digital
            </h2>
            <p className="text-xs sm:text-sm text-[#68746D] mt-2">
              Bisa pesan frame saja atau langsung pasang lensa resep dokter. Cukup masukkan ukuran resep atau upload foto resep dokter saat checkout.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lensOptions.slice(1, 7).map((lens) => (
              <div
                key={lens.id}
                className="relative flex flex-col justify-between rounded-2xl border border-[#E6E3D9] bg-[#F7F4EC] p-5 shadow-2xs hover:border-[#104735]/40 hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#104735] border border-[#E6E3D9]">
                      {lens.badge || "Pilihan Lensa"}
                    </span>
                    <span className="text-sm font-black text-[#104735]">
                      +Rp {lens.price.toLocaleString("id-ID")}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-[#263B32] mb-1.5">{lens.name}</h3>
                  <p className="text-xs text-[#68746D] leading-relaxed mb-4">
                    {lens.description}
                  </p>

                  <ul className="space-y-1.5 text-xs text-[#263B32] border-t border-[#E6E3D9] pt-3">
                    {lens.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#167B48] shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. New Arrivals Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between mb-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#167B48]">
              Koleksi Rilis
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-[#104735]">
              Katalog Frame Kacamata Terbaru
            </h2>
          </div>
          <Link
            href="/marketplace/katalog"
            className="flex items-center gap-1 text-xs sm:text-sm font-bold text-[#104735] hover:underline"
          >
            <span>Semua Produk ({newArrivals.length})</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {newArrivals.map((product) => (
            <MarketplaceProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. Request Frame Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-[#104735] p-6 sm:p-10 text-white shadow-xl border border-[#167B48]/30">
          <div className="relative z-10 max-w-2xl space-y-3">
            <h2 className="text-xl sm:text-3xl font-black leading-tight">
              Punya Model Kacamata Impian yang Belum Ditemukan?
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              Kirimkan foto referensi atau model kacamata yang kamu cari. Tim Optik I See You siap membantu mencarikan stok terbaik di 4 cabang resmi kami.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/marketplace/request-frame"
                className="rounded-full bg-white px-6 py-3 text-xs sm:text-sm font-bold text-[#104735] shadow-md hover:bg-[#F7F4EC] transition-all active:scale-95 touch-manipulation"
              >
                Request Model Frame Sekarang
              </Link>
              <a
                href={`https://wa.me/${settings.csWhatsappNumber}?text=${encodeURIComponent(
                  "Halo CS Optik I See You, saya ingin bertanya ketersediaan model kacamata khusus."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/40 bg-white/10 px-6 py-3 text-xs sm:text-sm font-bold text-white hover:bg-white/20 transition-all flex items-center gap-1.5"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Chat CS WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Background decorative circles */}
          <div className="absolute -right-10 -bottom-10 h-64 w-64 rounded-full bg-white/5 pointer-events-none" />
          <div className="absolute right-32 top-0 h-40 w-40 rounded-full bg-white/5 pointer-events-none" />
        </div>
      </section>
    </div>
  );
}
