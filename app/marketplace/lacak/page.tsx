import { Suspense } from "react";
import { Metadata } from "next";
import TrackOrderClient from "@/components/marketplace/TrackOrderClient";

export const metadata: Metadata = {
  title: "Lacak Pesanan Kacamata | I See You Marketplace",
  description:
    "Pantau status verifikasi pembayaran, proses lab lensa CNC, dan nomor resi pengiriman kacamata pesananmu secara real-time.",
};

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="min-h-[50vh] flex items-center justify-center text-xs font-bold text-stone-400">Memuat Lacak Pesanan...</div>}>
      <TrackOrderClient />
    </Suspense>
  );
}
