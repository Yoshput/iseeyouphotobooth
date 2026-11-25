import { Metadata } from "next";
import { getChatSessions } from "@/lib/marketplace/chatRepository";
import AdminLiveChatClient from "@/components/admin/marketplace/AdminLiveChatClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Live Chat CS Marketplace | Admin Optik I See You",
  description: "Layanan live chat interaktif real-time dengan pembeli toko online Optik I See You.",
};

export default async function AdminMarketplaceChatPage() {
  const sessions = await getChatSessions();
  return <AdminLiveChatClient initialSessions={sessions} />;
}
