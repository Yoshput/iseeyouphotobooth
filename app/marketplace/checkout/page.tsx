import { Metadata } from "next";
import { getAllLensOptions, getMarketplaceSettings } from "@/lib/marketplace/repository";
import MarketplaceCheckoutClient from "@/components/marketplace/MarketplaceCheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout Pesanan Kacamata | I See You Marketplace",
  description: "Guest checkout instan pesanan kacamata dan paket lensa resep resmi Optik I See You.",
};

export default async function MarketplaceCheckoutPage() {
  const [lensOptions, settings] = await Promise.all([
    getAllLensOptions(),
    getMarketplaceSettings(),
  ]);

  return (
    <MarketplaceCheckoutClient
      lensOptions={lensOptions}
      csWhatsappNumber={settings.csWhatsappNumber || "628214601328"}
      bcaAccountNumber={settings.bcaAccountNumber || "0462207903"}
      bcaAccountName={settings.bcaAccountName || "ERLINA SETIANI"}
      qrisImageUrl={settings.qrisImageUrl || "/marketplace/qris-iseeyou.svg"}
    />
  );
}
