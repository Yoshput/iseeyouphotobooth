import { Metadata } from "next";
import RequestFrameClient from "@/components/marketplace/RequestFrameClient";

export const metadata: Metadata = {
  title: "Request Model Frame Kacamata | I See You Marketplace",
  description:
    "Cari model kacamata impian yang belum ada di katalog? Kirimkan foto atau deskripsi frame yang kamu cari, tim Optik I See You siap membantu.",
};

export default function RequestFramePage() {
  return <RequestFrameClient />;
}
