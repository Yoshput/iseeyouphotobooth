"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import AdminMarketplaceMobileDock from "@/components/admin/marketplace/AdminMarketplaceMobileDock";

export default function AdminMarketplaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isChat = pathname.startsWith("/admin/marketplace/chat");

  return (
    <div className={`relative min-h-full ${isChat ? "pb-16 lg:pb-0" : "pb-24 lg:pb-6"}`}>
      {children}
      <AdminMarketplaceMobileDock />
    </div>
  );
}
