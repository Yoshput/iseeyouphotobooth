import { Metadata } from "next";
import { getMarketplaceSettings } from "@/lib/marketplace/repository";
import AdminSettingsClient from "@/components/admin/marketplace/AdminSettingsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pengaturan Toko Marketplace | Admin CMS Optik I See You",
};

export default async function AdminMarketplaceSettingsPage() {
  const settings = await getMarketplaceSettings();

  return <AdminSettingsClient initialSettings={settings} />;
}
