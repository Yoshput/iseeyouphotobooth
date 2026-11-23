import { Metadata } from "next";
import { getAllLensOptions } from "@/lib/marketplace/repository";
import AdminLensesClient from "@/components/admin/marketplace/AdminLensesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Paket Lensa Resep | Admin CMS Optik I See You",
};

export default async function AdminMarketplaceLensesPage() {
  const lenses = await getAllLensOptions();

  return <AdminLensesClient initialLenses={lenses} />;
}
