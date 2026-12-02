import { Metadata } from "next";
import { getPromos, getFeaturedPopupPromo } from "@/lib/db/repository";
import PromoMicrositeHeader from "@/components/promo/PromoMicrositeHeader";
import PromoMicrositeFooter from "@/components/promo/PromoMicrositeFooter";
import PromoMicrositeClient from "@/components/promo/PromoMicrositeClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Promo & Undian Resmi | Optik I See You",
  description:
    "Portal promosi resmi Optik I See You: Undian Akhir Tahun 2026, Promo HOYA VisuPro, Bundling Happy, dan penawaran spesial di 4 cabang resmi.",
  alternates: {
    canonical: "https://promo.optikiseeyou.com/",
  },
  openGraph: {
    title: "Promo & Undian Resmi | Optik I See You",
    description:
      "Temukan program Undian Akhir Tahun berhadiah TV Android & Tiket Hotel serta promo spesial lainnya di 4 cabang Optik I See You.",
    url: "https://promo.optikiseeyou.com/",
    siteName: "Optik I See You",
    locale: "id_ID",
    type: "website",
  },
};

export default async function PromoMicrositePage() {
  const [promos, featuredData] = await Promise.all([
    getPromos({ status: "published" }),
    getFeaturedPopupPromo(),
  ]);

  const featuredPromo = featuredData.promo;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F0E6] text-[#202923] selection:bg-[#10432F] selection:text-white">
      {/* Header */}
      <PromoMicrositeHeader />

      {/* Main Content Area */}
      <main className="flex-1 w-full">
        <PromoMicrositeClient
          initialPromos={promos}
          featuredPromo={featuredPromo}
        />
      </main>

      {/* Footer */}
      <PromoMicrositeFooter />
    </div>
  );
}