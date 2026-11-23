"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getPromoSubdomainUrl } from "@/lib/promo";
import { useMarketplaceCart } from "@/hooks/useMarketplaceCart";

export default function Navbar() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [isQuizPlaying, setIsQuizPlaying] = useState(false);
  const [isKatalogOpen, setIsKatalogOpen] = useState(false);
  const [isMobileKatalogOpen, setIsMobileKatalogOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const lastScrollY = useRef(0);

  const { totalItems, openCart } = useMarketplaceCart();

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsKatalogOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close on route change
  useEffect(() => {
    setIsKatalogOpen(false);
    setIsMobileKatalogOpen(false);
    setIsMobileMenuOpen(false);
  }, [pathname]);

  // Navbar hide / show on scroll
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > 40) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }

      if (currentScrollY > lastScrollY.current && currentScrollY > 120) {
        // Scrolling down -> hide navbar
        setVisible(false);
      } else {
        // Scrolling up -> show navbar
        setVisible(true);
      }
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Listen for quiz playing event to hide mobile bottom bar
  useEffect(() => {
    const handleQuizState = (e: CustomEvent) => {
      setIsQuizPlaying(Boolean(e.detail?.isPlaying));
    };
    window.addEventListener("isy:quiz-state" as any, handleQuizState);
    return () => window.removeEventListener("isy:quiz-state" as any, handleQuizState);
  }, []);

  const isKatalogActive = Boolean(
    pathname?.startsWith("/katalog") ||
    pathname?.startsWith("/softlens")
  );

  const isMarketplaceActive = Boolean(pathname?.startsWith("/marketplace"));
  const isPromoActive = Boolean(pathname?.startsWith("/promo"));

  const katalogOptions = [
    {
      href: "/marketplace",
      title: "Marketplace Online",
      desc: "Belanja frame & pasang lensa resep resmi",
      badge: "Baru",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      ),
    },
    {
      href: "/katalog",
      title: "Katalog Frame Kacamata",
      desc: "100+ Koleksi frame optik, titanium dan sunglasses",
      badge: "Frame Optik",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="6" cy="14" r="4" />
          <circle cx="18" cy="14" r="4" />
          <path d="M10 14h4" />
          <path d="M2 14l3-7h14l3 7" />
        </svg>
      ),
    },
    {
      href: "/softlens",
      title: "Katalog Softlens",
      desc: "Softlens warna natural, bening dan cairan Kemenkes RI",
      badge: "Kemenkes RI",
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      ),
    },
  ];

  const desktopNavLinks = [
    { href: "/marketplace", label: "Marketplace" },
    { href: getPromoSubdomainUrl(), label: "Promo" },
    { href: "/photobooth", label: "Photobooth" },
    { href: "/cabang", label: "Cabang" },
    { href: "/home-service", label: "Home Service" },
    { href: "/sponsor", label: "Sponsor" },
    { href: "/quiz", label: "Quiz Frame" },
    { href: "/blog", label: "Blog" },
  ];

  return (
    <>
      {/* ═══ DESKTOP & TABLET TOP HEADER ═══ */}
      <header
        className={`fixed top-0 inset-x-0 z-50 w-full transition-all duration-300 ease-in-out ${
          visible ? "translate-y-0" : "-translate-y-full"
        } ${
          scrolled
            ? "bg-[#FAF6EC]/92 backdrop-blur-2xl border-b border-isy-line shadow-xs py-2.5"
            : "bg-[#FAF6EC]/95 backdrop-blur-md border-b border-isy-line/70 py-3"
        }`}
        style={{
          WebkitBackdropFilter: scrolled ? "blur(28px) saturate(180%)" : "blur(16px)",
          backdropFilter: scrolled ? "blur(28px) saturate(180%)" : "blur(16px)",
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-3 sm:px-6">

          {/* Left: Brand Logo + Slogan Lockup */}
          <div className="flex items-center gap-2 lg:gap-4 shrink-0">
            {/* Mobile-Only Home Return Button on /quiz */}
            {pathname?.startsWith("/quiz") && (
              <Link
                href="/"
                aria-label="Kembali ke Beranda"
                title="Kembali ke Beranda"
                className="flex md:hidden items-center gap-1 px-2.5 py-1 rounded-full bg-isy-green-deep/10 text-isy-green-deep text-[11px] font-black hover:bg-isy-green-deep/20 transition-all active:scale-95 shrink-0"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m15 18-6-6 6-6" />
                </svg>
                <span>Home</span>
              </Link>
            )}

            <Link href="/" className="flex items-center gap-2.5 group shrink-0">
              <Image
                src="/logo.webp"
                alt="Optik I See You"
                width={130}
                height={50}
                className="h-7.5 sm:h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                priority
              />
              <span
                className="hidden 2xl:inline-block border-l border-isy-line/90 pl-3 text-[13px] tracking-[0.14em] text-isy-green-deep/80 font-medium italic select-none"
                style={{ fontFamily: 'var(--font-playfair)' }}
              >
                for every you
              </span>
            </Link>
          </div>

          {/* Center: Desktop Navigation Bar (Only on large screens so it NEVER collides) */}
          <nav aria-label="Navigasi Utama" className="hidden lg:flex items-center gap-0.5 xl:gap-1.5 p-0.5 min-w-0">
            {/* Home Icon Button */}
            <Link
              href="/"
              aria-label="Beranda"
              title="Beranda"
              className={`rounded-full p-2 transition-all duration-200 flex items-center justify-center shrink-0 ${
                pathname === "/"
                  ? "bg-isy-green-deep text-white shadow-xs"
                  : "text-isy-green-deep/80 hover:bg-[#F2ECE0] hover:text-isy-green-deep hover:scale-105 active:scale-95"
              }`}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </Link>

            {/* Interactive Katalog Dropdown Button */}
            <div
              ref={dropdownRef}
              className="relative shrink-0"
              onMouseEnter={() => setIsKatalogOpen(true)}
              onMouseLeave={() => setIsKatalogOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsKatalogOpen((prev) => !prev)}
                aria-expanded={isKatalogOpen}
                aria-haspopup="true"
                className={`relative flex items-center gap-1 rounded-full px-2.5 xl:px-3 py-1.5 text-xs font-bold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                  isKatalogActive
                    ? "bg-isy-green-deep text-white shadow-xs"
                    : "text-isy-green-deep/80 hover:bg-[#F2ECE0] hover:text-isy-green-deep hover:scale-105 active:scale-95"
                }`}
              >
                <span>Katalog</span>
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`transition-transform duration-200 ${isKatalogOpen ? "rotate-180" : ""}`}
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {/* Desktop Dropdown Popover */}
              {isKatalogOpen && (
                <div className="absolute left-0 top-full pt-2 z-50 w-72 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="overflow-hidden rounded-2xl border border-[#E3E7DF] bg-[#FAF8F3] p-2 shadow-xl ring-1 ring-black/5">
                    <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#626C65]">
                      Pilihan Katalog Produk
                    </div>
                    <div className="space-y-1">
                      {katalogOptions.map((opt) => {
                        const isOptionActive = pathname?.startsWith(opt.href);
                        return (
                          <Link
                            key={opt.href}
                            href={opt.href}
                            onClick={() => setIsKatalogOpen(false)}
                            className={`flex items-start gap-3 rounded-xl p-2.5 transition-colors border group/item ${
                              isOptionActive
                                ? "bg-white border-[#124734]/30 shadow-2xs"
                                : "hover:bg-white border-transparent hover:border-[#E3E7DF]"
                            }`}
                          >
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                                isOptionActive
                                  ? "bg-[#124734] text-white"
                                  : "bg-[#124734]/10 text-[#124734] group-hover/item:bg-[#124734] group-hover/item:text-white"
                              }`}
                            >
                              {opt.icon}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-bold text-[#183C30] group-hover/item:text-[#124734]">
                                  {opt.title}
                                </span>
                                <span className="text-[9.5px] font-semibold text-[#124734] bg-[#124734]/10 px-1.5 py-0.5 rounded">
                                  {opt.badge}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#626C65] leading-snug mt-0.5 line-clamp-1">
                                {opt.desc}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Other Navigation Links */}
            {desktopNavLinks.map((link) => {
              const isActive =
                link.href.startsWith("/#")
                  ? false
                  : (pathname ?? "").startsWith(link.href.split("?")[0]);

              const isQuiz = link.href === "/quiz";

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative rounded-full px-2 lg:px-2.5 xl:px-3 py-1.5 text-[11.5px] xl:text-xs font-bold transition-all duration-200 shrink-0 whitespace-nowrap ${
                    isActive
                      ? "bg-isy-green-deep text-white shadow-xs"
                      : "text-isy-green-deep/80 hover:bg-[#F2ECE0] hover:text-isy-green-deep hover:scale-105 active:scale-95"
                  }`}
                >
                  {isQuiz && !isActive && (
                    <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-isy-green-bright" />
                  )}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Group: Cart Trigger (if items exist) + Try On AR CTA */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Quick Cart Pill on Desktop if items in cart */}
            {totalItems > 0 && (
              <button
                type="button"
                onClick={openCart}
                aria-label={`Buka keranjang (${totalItems} item)`}
                className="flex items-center gap-1.5 rounded-full bg-isy-emerald px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-isy-emerald-hover transition-all active:scale-95 cursor-pointer touch-manipulation"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                  <path d="M3 6h18" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
                <span className="hidden sm:inline">Keranjang</span>
                <span className="flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-isy-green-bright px-1 text-[10px] font-black text-white">
                  {totalItems}
                </span>
              </button>
            )}

            {/* Try On AR Button */}
            <Link
              href="/try-on"
              className="group relative inline-flex items-center gap-1.5 sm:gap-2 overflow-hidden rounded-full bg-gradient-to-r from-isy-green-bright to-isy-green-deep px-3.5 sm:px-4.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-black uppercase tracking-wider text-white shadow-md shadow-isy-green-bright/20 transition-all hover:shadow-lg hover:scale-105 active:scale-95 shrink-0"
            >
              <span className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <span>Try On AR</span>
            </Link>
          </div>
        </div>
      </header>

      {/* ═══ MOBILE BOTTOM NAVIGATION DOCK (With Center Raised Liquid Glass Marketplace FAB) ═══ */}
      {!isQuizPlaying && (
        <div className="fixed bottom-0 inset-x-0 z-50 md:hidden">
          {/* Glass Dock Background Bar */}
          <div
            className="relative border-t border-[#124734]/15 bg-[#FAF6EC]/94 backdrop-blur-2xl px-2 pt-1.5 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] shadow-[0_-8px_30px_rgba(18,71,52,0.08)]"
            style={{
              WebkitBackdropFilter: "blur(24px) saturate(180%)",
              backdropFilter: "blur(24px) saturate(180%)",
            }}
          >
            <div className="mx-auto max-w-md grid grid-cols-5 items-center text-center">

              {/* Slot 1: Beranda */}
              <Link
                href="/"
                aria-label="Beranda"
                className={`flex flex-col items-center justify-center py-1 transition-all ${
                  pathname === "/" ? "text-[#124734]" : "text-[#626C65] hover:text-[#124734]"
                }`}
              >
                <div className={`p-1 rounded-full transition-colors ${pathname === "/" ? "bg-[#124734]/10" : ""}`}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={pathname === "/" ? "2.5" : "2"} strokeLinecap="round" strokeLinejoin="round">
                    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                </div>
                <span className={`text-[10px] font-bold mt-0.5 tracking-tight ${pathname === "/" ? "font-black text-[#124734]" : ""}`}>
                  Beranda
                </span>
              </Link>

              {/* Slot 2: Katalog */}
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsMobileKatalogOpen((prev) => !prev);
                }}
                aria-expanded={isMobileKatalogOpen}
                aria-label="Buka pilihan katalog"
                className={`flex flex-col items-center justify-center py-1 transition-all cursor-pointer ${
                  isKatalogActive || isMobileKatalogOpen ? "text-[#124734]" : "text-[#626C65] hover:text-[#124734]"
                }`}
              >
                <div className={`p-1 rounded-full transition-colors ${isKatalogActive || isMobileKatalogOpen ? "bg-[#124734]/10" : ""}`}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={isKatalogActive ? "2.5" : "2"} strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="6" cy="14" r="4" />
                    <circle cx="18" cy="14" r="4" />
                    <path d="M10 14h4" />
                    <path d="M2 14l3-7h14l3 7" />
                  </svg>
                </div>
                <span className={`text-[10px] font-bold mt-0.5 tracking-tight ${isKatalogActive || isMobileKatalogOpen ? "font-black text-[#124734]" : ""}`}>
                  Katalog
                </span>
              </button>

              {/* Slot 3: CENTER RAISED LIQUID-GLASS MARKETPLACE BUTTON ("Timbul") */}
              <div className="relative -top-5 flex flex-col items-center justify-center">
                <Link
                  href="/marketplace"
                  aria-label="I See You Marketplace"
                  className={`group relative flex h-14 w-14 items-center justify-center rounded-full transition-all duration-300 hover:scale-105 active:scale-95 ${
                    isMarketplaceActive ? "scale-105 ring-4 ring-[#16a34a]/30" : ""
                  }`}
                  style={{
                    background: "linear-gradient(135deg, #22c55e 0%, #16a34a 50%, #124734 100%)",
                    boxShadow: "0 10px 25px -4px rgba(22, 163, 74, 0.45), inset 0 2px 4px rgba(255, 255, 255, 0.5), inset 0 -2px 4px rgba(0, 0, 0, 0.25)",
                    border: "2px solid rgba(255, 255, 255, 0.85)",
                  }}
                >
                  {/* Liquid Glass Highlight Arc (Glossy Reflection) */}
                  <span
                    className="pointer-events-none absolute inset-x-1.5 top-1 h-5 rounded-t-full bg-gradient-to-b from-white/70 via-white/20 to-transparent"
                    aria-hidden="true"
                  />

                  {/* Shiny Shopping Bag Marketplace Icon */}
                  <div className="relative z-10 flex items-center justify-center text-white drop-shadow-md">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                      <path d="M3 6h18" />
                      <path d="M16 10a4 4 0 0 1-8 0" />
                    </svg>
                  </div>

                  {/* Red Notification Pill if cart has items */}
                  {totalItems > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-black text-white shadow-md border-2 border-white animate-pulse">
                      {totalItems}
                    </span>
                  )}
                </Link>

                <span
                  className={`text-[9.5px] font-black tracking-tight mt-1 transition-colors ${
                    isMarketplaceActive ? "text-[#124734]" : "text-[#183C30]"
                  }`}
                >
                  Marketplace
                </span>
              </div>

              {/* Slot 4: Promo */}
              <Link
                href={getPromoSubdomainUrl()}
                aria-label="Promo Optik I See You"
                className={`flex flex-col items-center justify-center py-1 transition-all ${
                  isPromoActive ? "text-[#124734]" : "text-[#626C65] hover:text-[#124734]"
                }`}
              >
                <div className={`relative p-1 rounded-full transition-colors ${isPromoActive ? "bg-[#124734]/10" : ""}`}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={isPromoActive ? "2.5" : "2"} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
                    <path d="M7 7h.01" />
                  </svg>
                  {/* Subtle red badge indicator */}
                  <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
                </div>
                <span className={`text-[10px] font-bold mt-0.5 tracking-tight ${isPromoActive ? "font-black text-[#124734]" : ""}`}>
                  Promo
                </span>
              </Link>

              {/* Slot 5: Menu / Lainnya */}
              <button
                type="button"
                onClick={() => {
                  setIsMobileKatalogOpen(false);
                  setIsMobileMenuOpen((prev) => !prev);
                }}
                aria-expanded={isMobileMenuOpen}
                aria-label="Buka menu navigasi lengkap"
                className={`flex flex-col items-center justify-center py-1 transition-all cursor-pointer ${
                  isMobileMenuOpen ? "text-[#124734]" : "text-[#626C65] hover:text-[#124734]"
                }`}
              >
                <div className={`p-1 rounded-full transition-colors ${isMobileMenuOpen ? "bg-[#124734]/10" : ""}`}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="1.5" />
                    <circle cx="19" cy="12" r="1.5" />
                    <circle cx="5" cy="12" r="1.5" />
                  </svg>
                </div>
                <span className={`text-[10px] font-bold mt-0.5 tracking-tight ${isMobileMenuOpen ? "font-black text-[#124734]" : ""}`}>
                  Lainnya
                </span>
              </button>

            </div>
          </div>
        </div>
      )}

      {/* Spacer for fixed bottom mobile dock */}
      {!isQuizPlaying && <div className="h-16 md:hidden pointer-events-none" aria-hidden="true" />}

      {/* ═══ MOBILE KATALOG SELECTION SHEET ═══ */}
      {isMobileKatalogOpen && !isQuizPlaying && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/45 backdrop-blur-2xs md:hidden"
            onClick={() => setIsMobileKatalogOpen(false)}
          />
          <div
            className="fixed left-3 right-3 z-50 md:hidden animate-in slide-in-from-bottom-3 fade-in duration-200"
            style={{ bottom: "calc(4.5rem + env(safe-area-inset-bottom, 0px))" }}
          >
            <div className="overflow-hidden rounded-2xl border border-[#E3E7DF] bg-[#FAF8F3] p-3 shadow-2xl ring-1 ring-black/10">
              <div className="flex items-center justify-between pb-2 border-b border-[#E3E7DF] px-1 mb-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#124734]">
                  Pilih Katalog Produk
                </span>
                <button
                  type="button"
                  onClick={() => setIsMobileKatalogOpen(false)}
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-stone-200/80 text-stone-700 text-xs font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-1.5">
                {katalogOptions.map((opt) => {
                  const isOptionActive = pathname?.startsWith(opt.href);
                  return (
                    <Link
                      key={opt.href}
                      href={opt.href}
                      onClick={() => setIsMobileKatalogOpen(false)}
                      className={`flex items-center gap-3 rounded-xl p-2.5 transition-colors border ${
                        isOptionActive
                          ? "bg-white border-[#124734]/30 shadow-2xs"
                          : "bg-white border-[#E3E7DF] active:bg-[#FAF8F3]"
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          isOptionActive
                            ? "bg-[#124734] text-white"
                            : "bg-[#124734]/10 text-[#124734]"
                        }`}
                      >
                        {opt.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#183C30]">
                            {opt.title}
                          </span>
                          <span className="text-[9.5px] font-semibold text-[#124734] bg-[#124734]/10 px-1.5 py-0.5 rounded">
                            {opt.badge}
                          </span>
                        </div>
                        <p className="text-[10.5px] text-[#626C65] truncate mt-0.5">
                          {opt.desc}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ═══ MOBILE "LAINNYA" COMPREHENSIVE MENU DRAWER ═══ */}
      {isMobileMenuOpen && !isQuizPlaying && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/45 backdrop-blur-2xs md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div
            className="fixed left-3 right-3 z-50 md:hidden animate-in slide-in-from-bottom-3 fade-in duration-200"
            style={{ bottom: "calc(4.5rem + env(safe-area-inset-bottom, 0px))" }}
          >
            <div className="overflow-hidden rounded-2xl border border-[#E3E7DF] bg-[#FAF8F3] p-3.5 shadow-2xl ring-1 ring-black/10">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#E3E7DF] px-1 mb-2.5">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#124734]">
                  Menu &amp; Layanan Optik I See You
                </span>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-stone-200/80 text-stone-700 text-xs font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Grid of Navigation Links */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                {/* Cart Shortcut */}
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    openCart();
                  }}
                  className="flex items-center gap-2 rounded-xl border border-emerald-300/60 bg-emerald-50/80 p-2.5 text-left text-[#124734] hover:bg-emerald-100/70 transition-colors col-span-2"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#124734] text-white shrink-0">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                      <path d="M3 6h18" />
                      <path d="M16 10a4 4 0 0 1-8 0" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold">Keranjang Belanja</span>
                      <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-black text-white">
                        {totalItems} item
                      </span>
                    </div>
                    <span className="text-[10.5px] text-emerald-800">Buka drawer belanja Anda</span>
                  </div>
                </button>

                <Link
                  href="/photobooth"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl border border-[#E3E7DF] bg-white p-2.5 hover:bg-[#FAF8F3] transition-colors"
                >
                  <span className="text-base">📸</span>
                  <span className="font-bold text-[#183C30]">Photobooth</span>
                </Link>

                <Link
                  href="/cabang"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl border border-[#E3E7DF] bg-white p-2.5 hover:bg-[#FAF8F3] transition-colors"
                >
                  <span className="text-base">📍</span>
                  <span className="font-bold text-[#183C30]">4 Cabang Resmi</span>
                </Link>

                <Link
                  href="/home-service"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl border border-[#E3E7DF] bg-white p-2.5 hover:bg-[#FAF8F3] transition-colors"
                >
                  <span className="text-base">🏠</span>
                  <span className="font-bold text-[#183C30]">Home Service</span>
                </Link>

                <Link
                  href="/quiz"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl border border-[#E3E7DF] bg-white p-2.5 hover:bg-[#FAF8F3] transition-colors"
                >
                  <span className="text-base">🎯</span>
                  <span className="font-bold text-[#183C30]">Quiz Frame</span>
                </Link>

                <Link
                  href="/blog"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl border border-[#E3E7DF] bg-white p-2.5 hover:bg-[#FAF8F3] transition-colors"
                >
                  <span className="text-base">✍️</span>
                  <span className="font-bold text-[#183C30]">Blog &amp; Tips</span>
                </Link>

                <Link
                  href="/sponsor"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl border border-[#E3E7DF] bg-white p-2.5 hover:bg-[#FAF8F3] transition-colors"
                >
                  <span className="text-base">🤝</span>
                  <span className="font-bold text-[#183C30]">Sponsor</span>
                </Link>

                <Link
                  href="/marketplace/lacak"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl border border-[#E3E7DF] bg-white p-2.5 hover:bg-[#FAF8F3] transition-colors"
                >
                  <span className="text-base">📦</span>
                  <span className="font-bold text-[#183C30]">Lacak Pesanan</span>
                </Link>

                <Link
                  href="/marketplace/request-frame"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl border border-[#E3E7DF] bg-white p-2.5 hover:bg-[#FAF8F3] transition-colors"
                >
                  <span className="text-base">👓</span>
                  <span className="font-bold text-[#183C30]">Request Frame</span>
                </Link>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Spacer so content doesn't hide under fixed top navbar */}
      <div className="h-16 sm:h-20" aria-hidden="true" />
    </>
  );
}
