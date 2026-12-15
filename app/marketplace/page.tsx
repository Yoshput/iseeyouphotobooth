import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  getFeaturedMarketplaceProducts,
  getNewArrivalProducts,
  getLensOptions,
} from "@/lib/marketplace/repository";
import MarketplaceProductCard from "@/components/marketplace/MarketplaceProductCard";
import MarketplaceShapeFilter from "@/components/marketplace/MarketplaceShapeFilter";
import MarketplaceLensPackages from "@/components/marketplace/MarketplaceLensPackages";

export const dynamic = "force-dynamic";

export default async function MarketplaceLandingPage() {
  const [featuredProducts, newArrivals, lensOptions] = await Promise.all([
    getFeaturedMarketplaceProducts(4),
    getNewArrivalProducts(8),
    getLensOptions(),
  ]);

  return (
    <div className="space-y-10 sm:space-y-14 pb-24 sm:pb-16 bg-[#F7F4EC]/30">
      {/* 1. Compact Editorial Hero */}
      <section className="relative overflow-hidden bg-[#F7F4EC] border-b border-[#E6E3D9] py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-3xl space-y-3">
            <h1 className="text-2xl font-black tracking-tight text-[#104735] sm:text-4xl lg:text-5xl leading-tight">
              Temukan Frame Impian &amp; Pasang Lensa Resep Tanpa Ribet
            </h1>

            <p className="text-xs sm:text-base text-[#68746D] leading-relaxed max-w-2xl">
              Koleksi frame kacamata trendi, titanium ringan, dan asetat solid dengan paket lensa anti radiasi blueray, photochromic, dan antifog.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Shape Categories Filter (Compact Chips + Popup) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base sm:text-lg font-extrabold text-[#104735]">
            Filter Bentuk Frame
          </h2>
          <Link
            href="/marketplace/katalog"
            className="flex items-center gap-1 text-xs font-bold text-[#104735] hover:underline"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <MarketplaceShapeFilter />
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

      {/* 4. Lens Packages Explainer Section (Simple Card + Dropdown Detail) */}
      <section className="bg-white border-y border-[#E6E3D9] py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-7">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#167B48]">
              Kualitas Optik Terbaik
            </span>
            <h2 className="text-xl sm:text-3xl font-black text-[#104735] mt-1">
              Pilihan Paket Lensa Resep Digital
            </h2>
            <p className="text-xs sm:text-sm text-[#68746D] mt-1.5">
              Arahkan kursor pada paket (atau ketuk di HP) untuk melihat rincian &amp; keunggulannya.
            </p>
          </div>

          <MarketplaceLensPackages lensOptions={lensOptions.filter((l) => l.id !== "lens-frame-only")} />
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
    </div>
  );
}
