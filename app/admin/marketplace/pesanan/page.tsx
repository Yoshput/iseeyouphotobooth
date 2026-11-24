import { Metadata } from "next";
import { getMarketplaceOrders } from "@/lib/marketplace/repository";
import AdminOrdersClient from "@/components/admin/marketplace/AdminOrdersClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pesanan & Verifikasi CS | Admin CMS Optik I See You",
  description: "Pantau pesanan masuk, verifikasi bukti pembayaran, dan input resi kurir.",
};

export default async function AdminMarketplaceOrdersPage() {
  const orders = await getMarketplaceOrders();

  // Sort descending by creation date
  orders.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return <AdminOrdersClient initialOrders={orders} />;
}
