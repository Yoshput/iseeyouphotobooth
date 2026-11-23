import { Metadata } from "next";
import MarketplaceHeader from "@/components/marketplace/MarketplaceHeader";
import MarketplaceFooter from "@/components/marketplace/MarketplaceFooter";

export const metadata: Metadata = {
  title: "I See You Marketplace | Belanja Kacamata & Pasang Lensa Resep Online",
  description:
    "Katalog belanja frame kacamata trendi, titanium, acetate dan paket lensa resep berkualitas langsung dari Optik I See You. Tanpa ribet akun, pembayaran QRIS statis & transfer BCA resmi.",
  openGraph: {
    title: "I See You Marketplace | Belanja Kacamata & Lensa Resep Online",
    description:
      "Temukan frame kacamata impianmu dan pasang lensa resep anti radiasi blueray, photochromic, dan antifog. Guest checkout aman, respon CS cepat via WhatsApp.",
    url: "https://optikiseeyou.com/marketplace",
    siteName: "Optik I See You Marketplace",
  },
};

export default function MarketplaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6EC] font-sans text-isy-text-primary selection:bg-isy-green-bright selection:text-white">
      <MarketplaceHeader />
      <main className="flex-1 w-full">{children}</main>
      <MarketplaceFooter />
    </div>
  );
}
