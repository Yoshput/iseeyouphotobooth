import { ReactNode } from "react";
import AdminMarketplaceMobileDock from "@/components/admin/marketplace/AdminMarketplaceMobileDock";

export default function AdminMarketplaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="relative min-h-full pb-20 lg:pb-6">
      {children}
      <AdminMarketplaceMobileDock />
    </div>
  );
}
