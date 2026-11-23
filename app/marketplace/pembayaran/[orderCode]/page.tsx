import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMarketplaceOrderByCode, getMarketplaceSettings } from "@/lib/marketplace/repository";
import MarketplacePaymentClient from "@/components/marketplace/MarketplacePaymentClient";

export const dynamic = "force-dynamic";

interface PaymentPageProps {
  params: Promise<{ orderCode: string }>;
  searchParams?: Promise<{ token?: string }>;
}

export async function generateMetadata({
  params,
}: PaymentPageProps): Promise<Metadata> {
  const { orderCode } = await params;
  return {
    title: `Pembayaran Pesanan ${orderCode} | I See You Marketplace`,
  };
}

export default async function MarketplacePaymentPage({
  params,
}: PaymentPageProps) {
  const { orderCode } = await params;
  const [order, settings] = await Promise.all([
    getMarketplaceOrderByCode(orderCode),
    getMarketplaceSettings(),
  ]);

  if (!order) {
    notFound();
  }

  return <MarketplacePaymentClient order={order} settings={settings} />;
}
