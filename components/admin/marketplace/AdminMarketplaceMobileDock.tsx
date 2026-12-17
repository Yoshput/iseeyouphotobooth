"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ClipboardCheck,
  MessageSquare,
  Package,
  Layers,
} from "lucide-react";

export default function AdminMarketplaceMobileDock() {
  const pathname = usePathname();
  const [pendingCount, setPendingCount] = useState(0);

  // Poll pending orders count for real-time badge on Pesanan tab
  useEffect(() => {
    let isMounted = true;
    const fetchPending = async () => {
      try {
        const res = await fetch(
          "/api/admin/marketplace/orders?status=PENDING_VERIFICATION"
        );
        const data = await res.json();
        if (isMounted && data.success && data.counts) {
          setPendingCount(data.counts.waitingPayment || 0);
        }
      } catch {
        // silent background check
      }
    };

    const pollIfVisible = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      fetchPending();
    };

    pollIfVisible();
    // Poll every 2 minutes only while tab is visible (saves Vercel Fluid CPU)
    const interval = setInterval(pollIfVisible, 120000);

    const handleVisibility = () => {
      if (typeof document === "undefined" || !document.hidden) {
        fetchPending();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      isMounted = false;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const navItems = [
    {
      label: "Dasbor",
      href: "/admin/marketplace",
      icon: LayoutDashboard,
      isActive: pathname === "/admin/marketplace",
    },
    {
      label: "Pesanan",
      href: "/admin/marketplace/pesanan",
      icon: ClipboardCheck,
      isActive: pathname.startsWith("/admin/marketplace/pesanan"),
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
    {
      label: "Live Chat",
      href: "/admin/marketplace/chat",
      icon: MessageSquare,
      isActive: pathname.startsWith("/admin/marketplace/chat"),
    },
    {
      label: "Produk",
      href: "/admin/marketplace/produk",
      icon: Package,
      isActive: pathname.startsWith("/admin/marketplace/produk"),
    },
    {
      label: "Stok",
      href: "/admin/marketplace/inventori",
      icon: Layers,
      isActive: pathname.startsWith("/admin/marketplace/inventori"),
    },
  ];

  return (
    <nav
      data-tour="marketplace-dock"
      aria-label="Navigasi Bawah Marketplace Mobile"
      className="fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-stone-200/90 py-1.5 px-2 flex items-center justify-around shadow-[0_-4px_24px_rgba(0,0,0,0.08)] pb-[calc(0.5rem+env(safe-area-inset-bottom))] lg:hidden"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = item.isActive;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all duration-150 relative touch-manipulation min-w-[56px] select-none ios-tap-bounce ${
              active
                ? "text-[#104735] font-black"
                : "text-stone-500 hover:text-stone-800 font-medium"
            }`}
          >
            {/* Top iOS Active Indicator Pip */}
            {active && (
              <span className="absolute -top-1.5 h-1 w-6 rounded-full bg-[#104735] shadow-xs" />
            )}

            <div
              className={`p-1 rounded-xl transition-all duration-200 ${
                active ? "bg-emerald-100 text-[#104735] scale-105" : "text-stone-500"
              }`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <span className="text-[10px] tracking-tight mt-0.5 leading-none">
              {item.label}
            </span>
            {item.badge !== undefined && (
              <span className="absolute top-0.5 right-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-black text-white shadow-xs">
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
