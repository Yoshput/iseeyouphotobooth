import { Metadata } from "next";
import TrackOrderClient from "@/components/marketplace/TrackOrderClient";

export const metadata: Metadata = {
  title: "Lacak Pesanan Kacamata | I See You Marketplace",
  description:
    "Pantau status verifikasi pembayaran, proses lab lensa CNC, dan nomor resi pengiriman kacamata pesananmu secara real-time.",
};

export default function TrackOrderPage() {
  return <TrackOrderClient />;
}
