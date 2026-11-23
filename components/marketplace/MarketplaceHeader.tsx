"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ShoppingBag,
  Search,
  Glasses,
  SearchCode,
  Sparkles,
  Menu,
  X,
  ArrowLeft,
  HelpCircle,
} from "lucide-react";
import { useMarketplaceCart } from "@/hooks/useMarketplaceCart";

export default function MarketplaceHeader() {
  const pathname = usePathname();
  const { totalItems, openCart } = useMarketplaceCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: "/marketplace", label: "Beranda", exact: true },
    { href: "/marketplace/katalog", label: "Katalog Frame", badge: "Koleksi" },
    { href: "/marketplace/request-frame", label: "Request Frame" },
    { href: "/marketplace/lacak", label: "Lacak Pesanan" },
  ];

  const isActive = (item: (typeof navLinks)[0]) => {
    if (item.exact) return pathname === item.href;
    return pathname.startsWith(item.href);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-isy-line bg-[#FAF6EC]/95 backdrop-blur-md transition-all">
      {/* Top Banner Notice */}
      <div className="bg-isy-emerald px-4 py-1.5 text-center text-[10.5px] sm:text-xs font-semibold text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <span className="hidden sm:inline">
            👓 Belanja Kacamata &amp; Pasang Lensa Resep Tanpa Ribet Akun
          </span>
          <span className="sm:hidden mx-auto">
            👓 Belanja Kacamata Resmi Optik I See You
          </span>
          <div className="hidden sm:flex items-center gap-4 text-[10.5px] text-emerald-200">
            <span>Gratis Ongkir min. Rp 500rb</span>
            <span>•</span>
            <Link href="/" className="text-white underline hover:text-emerald-100 flex items-center gap-1">
              <ArrowLeft className="h-3 w-3" />
              Kembali ke Website Utama
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand Logo & Marketplace Badge */}
        <div className="flex items-center gap-3">
          <Link href="/marketplace" className="flex items-center gap-2 group">
            <Image
              src="/logo.webp"
              alt="Optik I See You"
              width={140}
              height={42}
              className="h-8 sm:h-9 w-auto object-contain transition-transform group-hover:scale-102"
              priority
            />
            <span className="rounded-md bg-isy-mist px-2 py-0.5 text-[10.5px] font-extrabold uppercase tracking-wider text-isy-emerald border border-isy-line shadow-2xs">
              Marketplace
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

        {/* Right Actions: Search Shortcut, Try-On Link & Cart Pill */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick link to AR Try On */}
          <Link
            href="/try-on"
            className="hidden md:flex items-center gap-1.5 rounded-xl border border-isy-emerald/30 bg-isy-mist/80 px-3 py-2 text-xs font-bold text-isy-emerald hover:bg-isy-emerald hover:text-white transition-all shadow-2xs"
            title="Coba kacamata langsung di wajahmu dengan AR"
          >
            <Glasses className="h-4 w-4 text-isy-green-bright" />
            <span>Try-On AR</span>
          </Link>

          {/* Cart Drawer Trigger Button */}
          <button
            type="button"
            onClick={openCart}
            aria-label={`Buka keranjang (${totalItems} item)`}
            className="relative flex items-center gap-2 rounded-xl bg-isy-emerald px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-isy-emerald-hover transition-all active:scale-95 touch-manipulation min-h-[40px]"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Keranjang</span>
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-isy-green-bright px-1 text-[11px] font-black text-white shadow-xs">
              {totalItems}
            </span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="rounded-xl border border-isy-line p-2 text-isy-emerald hover:bg-isy-mist lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center touch-manipulation"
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
                  <ShoppingBag className="h-4 w-4" />
                  <span>Buka Keranjang Belanja</span>
                </div>
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-isy-green-bright px-1 text-[11px] font-black text-white">
                  {totalItems}
                </span>
              </button>
              <Link
                href="/try-on"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-xl bg-isy-mist px-4 py-2.5 text-xs font-bold text-isy-emerald border border-isy-line"
              >
                <Glasses className="h-4 w-4 text-isy-green-bright" />
                <span>Coba Kacamata Virtual (AR Try-On)</span>
              </Link>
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
