"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ShoppingCart,
  Menu,
  X,
  ArrowLeft,
  Home,
} from "lucide-react";
import { useMarketplaceCart } from "@/hooks/useMarketplaceCart";

export default function MarketplaceHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems, openCart } = useMarketplaceCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isMarketplaceHome = pathname === "/marketplace";

  const navLinks = [
    { href: "/marketplace", label: "Beranda", exact: true },
    { href: "/marketplace/katalog", label: "Katalog Frame", badge: "Koleksi" },
    { href: "/marketplace/lacak", label: "Lacak Pesanan" },
  ];

  const isActive = (item: (typeof navLinks)[0]) => {
    if (item.exact) return pathname === item.href;
    return pathname.startsWith(item.href);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-isy-line bg-[#FAF6EC]/95 backdrop-blur-md transition-all">
      {/* Main Navigation Bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 py-2.5 sm:py-3">
        {/* Left: Pinned Back / Home Button + Brand Logo */}
        <div className="flex items-center gap-2 min-w-0">
          {isMarketplaceHome ? (
            <Link
              href="/"
              aria-label="Kembali ke Beranda Utama"
              title="Beranda Utama"
              className="inline-flex items-center justify-center gap-1 h-9 px-2.5 rounded-xl border border-isy-line bg-white text-isy-emerald hover:bg-isy-mist transition-all active:scale-95 touch-manipulation shrink-0 text-xs font-bold"
            >
              <Home className="h-4 w-4 shrink-0" />
              <span className="hidden xs:inline">Beranda</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Kembali ke halaman sebelumnya"
              title="Kembali"
              className="inline-flex items-center justify-center gap-1 h-9 px-2.5 rounded-xl border border-isy-line bg-white text-isy-emerald hover:bg-isy-mist transition-all active:scale-95 touch-manipulation cursor-pointer shrink-0 text-xs font-bold"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span className="hidden xs:inline">Kembali</span>
            </button>
          )}

          <Link href="/marketplace" className="flex items-center gap-2 group min-w-0">
            <Image
              src="/logo.webp"
              alt="Optik I See You"
              width={140}
              height={42}
              className="h-7 sm:h-9 w-auto object-contain transition-transform group-hover:scale-102 shrink-0"
              priority
            />
            <span className="hidden sm:inline-block rounded-md bg-isy-mist px-2 py-0.5 text-[10.5px] font-extrabold uppercase tracking-wider text-isy-emerald border border-isy-line shadow-2xs shrink-0">
              Belanja
            </span>
          </Link>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1.5">
          {navLinks.map((link) => {
            const active = isActive(link);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  active
                    ? "bg-isy-emerald text-white shadow-2xs"
                    : "text-isy-text-primary hover:bg-isy-mist hover:text-isy-emerald"
                }`}
              >
                <span>{link.label}</span>
                {link.badge && !active && (
                  <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.2 text-[9px] font-extrabold text-amber-900 border border-amber-200">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions: Plain Trolley Cart Icon & Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Plain Trolley Cart Trigger Button (No green pill shape) */}
          <button
            type="button"
            onClick={openCart}
            aria-label={`Buka keranjang (${totalItems} item)`}
            className="relative flex items-center justify-center h-10 w-10 rounded-full text-[#104735] hover:bg-isy-mist/80 transition-all active:scale-95 touch-manipulation cursor-pointer"
          >
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute top-0.5 right-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#104735] px-1 text-[10px] font-black text-white ring-2 ring-[#FAF6EC]">
                {totalItems}
              </span>
            )}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="rounded-xl border border-isy-line bg-white p-2 text-isy-emerald hover:bg-isy-mist lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center touch-manipulation cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-isy-line bg-white/98 px-4 py-4 lg:hidden shadow-lg backdrop-blur-lg animate-in slide-in-from-top-2 duration-200">
          <nav className="space-y-1.5">
            {navLinks.map((link) => {
              const active = isActive(link);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                    active
                      ? "bg-isy-emerald text-white"
                      : "text-isy-text-primary hover:bg-isy-mist"
                  }`}
                >
                  <span>{link.label}</span>
                  {link.badge && (
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}

            <div className="pt-2 border-t border-isy-line/80 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openCart();
                }}
                className="flex w-full items-center justify-between rounded-xl bg-isy-emerald px-4 py-2.5 text-xs font-bold text-white shadow-xs cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  <span>Buka Keranjang Belanja</span>
                </div>
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-isy-green-bright px-1 text-[11px] font-black text-white">
                  {totalItems}
                </span>
              </button>
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-xl border border-isy-line px-4 py-2 text-xs font-semibold text-stone-600 hover:bg-isy-mist"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Kembali ke Website Utama</span>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
