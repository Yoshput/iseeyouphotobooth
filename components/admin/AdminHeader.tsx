"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Menu,
  LogOut,
  CircleHelp,
  Bell,
  Clock,
  CheckCircle2,
  ChevronRight,
  ShoppingBag,
  ExternalLink,
} from "lucide-react";
import ConfirmModal from "./ConfirmModal";
import { MarketplaceOrder } from "@/lib/marketplace/types";

interface AdminHeaderProps {
  onMenuClick: () => void;
  user?: {
    name: string;
    email: string;
    role: "owner" | "admin" | "marketplace_cs";
  };
}

export default function AdminHeader({ onMenuClick, user }: AdminHeaderProps) {
  const router = useRouter();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Notification Bell State
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [recentOrders, setRecentOrders] = useState<MarketplaceOrder[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);

  // Fetch real-time pending orders for notifications
  const fetchPendingNotifications = async () => {
    try {
      const res = await fetch("/api/admin/marketplace/orders?status=PENDING_VERIFICATION");
      const data = await res.json();
      if (data.success) {
        setPendingCount(data.counts?.waitingPayment || 0);
        setRecentOrders(data.orders?.slice(0, 5) || []);
      }
    } catch {
      // silent background check
    }
  };

  useEffect(() => {
    fetchPendingNotifications();
    const interval = setInterval(fetchPendingNotifications, 25000);

    const handleFocus = () => fetchPendingNotifications();
    window.addEventListener("focus", handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  // Close notification popover on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotificationDropdown(false);
      }
    };
    if (showNotificationDropdown) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [showNotificationDropdown]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      setIsLoggingOut(false);
      setShowLogoutConfirm(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 sm:h-20 w-full shrink-0 items-center justify-between border-b border-isy-line bg-white/95 px-3 sm:px-8 backdrop-blur-md">
        {/* Left: Hamburger Toggle & Welcome */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onMenuClick}
            className="rounded-xl border border-isy-line p-2 text-isy-emerald hover:bg-isy-mist shrink-0 touch-manipulation min-h-[40px] min-w-[40px] flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-2xs"
            aria-label="Toggle menu sidebar"
            title="Buka / Tutup Sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-xs font-bold text-isy-emerald sm:text-base truncate">
              Optik I See You — Panel Admin
            </h1>
            <p className="hidden text-xs text-isy-text-secondary sm:block">
              Kelola katalog kacamata, softlens, artikel, dan konten website terpusat
            </p>
          </div>
        </div>

        {/* Right: Notification Bell, Guided Tour, Profile & Logout */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Real-Time Order Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setShowNotificationDropdown((prev) => !prev)}
              className={`relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border transition-all cursor-pointer touch-manipulation active:scale-95 ${
                showNotificationDropdown
                  ? "border-[#104735] bg-isy-mist text-[#104735]"
                  : "border-isy-line text-isy-text-secondary hover:border-[#104735] hover:text-[#104735] hover:bg-isy-mist/50"
              }`}
              title="Notifikasi Pesanan Masuk"
              aria-label="Notifikasi Pesanan Masuk"
            >
              <Bell className="h-4 w-4" />
              {pendingCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[9.5px] font-black text-white shadow-md">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-60" />
                  {pendingCount}
                </span>
              )}
            </button>

            {/* Notification Dropdown Popover */}
            {showNotificationDropdown && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-stone-200 bg-white p-3 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between border-b border-stone-100 pb-2.5 px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-stone-900">
                      Notifikasi Pesanan Masuk
                    </span>
                    {pendingCount > 0 && (
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-black text-rose-800">
                        {pendingCount} Perlu ACC
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      fetchPendingNotifications();
                    }}
                    className="text-[11px] font-semibold text-emerald-800 hover:underline"
                  >
                    Refresh
                  </button>
                </div>

                {/* Orders List */}
                <div className="py-2 max-h-72 overflow-y-auto space-y-2 admin-scrollbar">
                  {recentOrders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-6 text-center text-stone-500">
                      <div className="h-10 w-10 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mb-2">
                        <CheckCircle2 className="h-5 w-5" />
                      </div>
                      <p className="text-xs font-bold text-stone-800">Semua Pesanan Terproses</p>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        Tidak ada pesanan yang menunggu verifikasi ACC saat ini.
                      </p>
                    </div>
                  ) : (
                    recentOrders.map((order) => (
                      <Link
                        key={order.id}
                        href="/admin/marketplace/pesanan"
                        onClick={() => setShowNotificationDropdown(false)}
                        className="block rounded-xl border border-stone-100 bg-stone-50/60 p-2.5 hover:border-emerald-300 hover:bg-emerald-50/40 transition group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-[#104735] group-hover:underline">
                            {order.orderCode}
                          </span>
                          <span className="text-[10px] text-stone-500 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(order.createdAt).toLocaleTimeString("id-ID", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-xs">
                          <span className="font-semibold text-stone-800 truncate max-w-[170px]">
                            {order.customer.fullName}
                          </span>
                          <span className="font-black text-[#104735]">
                            Rp {order.grandTotal.toLocaleString("id-ID")}
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] text-stone-500 line-clamp-1">
                          {order.items[0]?.productName} ({order.paymentMethod === "QRIS" ? "QRIS" : "BCA"})
                        </div>
                      </Link>
                    ))
                  )}
                </div>

                {/* Footer link to Pesanan */}
                <div className="border-t border-stone-100 pt-2 px-1">
                  <Link
                    href="/admin/marketplace/pesanan"
                    onClick={() => setShowNotificationDropdown(false)}
                    className="flex items-center justify-between text-xs font-bold text-emerald-800 hover:text-emerald-900 transition py-1"
                  >
                    <span>Buka Semua Pesanan &amp; Verifikasi</span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Guided Tour Replay Button */}
          <button
            type="button"
            data-tour="admin-help"
            onClick={() => {
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("admin:start-tour"));
              }
            }}
            className="flex items-center gap-1.5 rounded-xl border border-isy-line bg-isy-mist/70 px-2.5 py-1.5 text-xs font-bold text-isy-emerald hover:bg-isy-emerald hover:text-white transition-all touch-manipulation shadow-2xs cursor-pointer"
            title="Buka panduan interaktif dashboard"
            aria-label="Buka panduan dashboard"
          >
            <CircleHelp className="h-4 w-4 shrink-0 text-isy-green-bright" />
            <span className="hidden md:inline">Panduan</span>
          </button>

          {user && (
            <div
              data-tour="header-user"
              className="flex items-center gap-2 sm:gap-3 rounded-full border border-isy-line bg-isy-ivory/60 py-1 pl-1.5 pr-2.5 sm:py-1.5 sm:pl-3 sm:pr-4 shadow-2xs"
            >
              <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-isy-emerald text-white text-[11px] sm:text-xs font-bold shrink-0">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden text-left sm:block">
                <div className="text-xs font-bold text-isy-emerald leading-tight">
                  {user.name}
                </div>
                <div className="text-[10px] text-isy-text-secondary">{user.email}</div>
              </div>
              <span
                className={`rounded-full px-1.5 py-0.5 sm:px-2 sm:py-0.5 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider ${
                  user.role === "owner"
                    ? "bg-amber-100 text-amber-900 border border-amber-300"
                    : user.role === "marketplace_cs"
                    ? "bg-blue-100 text-blue-900 border border-blue-300"
                    : "bg-emerald-100 text-emerald-900 border border-emerald-300"
                }`}
              >
                {user.role === "marketplace_cs" ? "CS TOKO" : user.role}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-isy-line text-isy-text-secondary hover:border-red-300 hover:bg-red-50 hover:text-red-600 transition-colors touch-manipulation cursor-pointer"
            title="Keluar dari Admin"
            aria-label="Keluar dari Panel Admin"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Logout Confirmation */}
      <ConfirmModal
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleLogout}
        title="Keluar dari Panel Admin?"
        description="Apakah Anda yakin ingin mengakhiri sesi admin ini? Anda harus login kembali untuk mengakses panel pengelola konten."
        confirmText={isLoggingOut ? "Mengakhiri sesi..." : "Keluar"}
      />
    </>
  );
}
