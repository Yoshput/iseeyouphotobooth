"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingCart,
  Sparkles,
  Menu,
  X,
  ChevronDown,
  Glasses,
  Eye,
  Camera,
  MapPin,
  Tag,
  BookOpen,
  HelpCircle,
  Truck,
  Handshake,
  MessageCircle,
  Clock,
  ArrowRight,
  Home,
  Store,
} from "lucide-react";
import { getPromoSubdomainUrl } from "@/lib/promo";
import { useMarketplaceCart } from "@/hooks/useMarketplaceCart";

export default function Navbar() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [isKatalogDropdownOpen, setIsKatalogDropdownOpen] = useState(false);
  const [isLainnyaDropdownOpen, setIsLainnyaDropdownOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  const katalogDropdownRef = useRef<HTMLDivElement>(null);
  const lainnyaDropdownRef = useRef<HTMLDivElement>(null);
  const lastScrollY = useRef(0);

  const { totalItems, openCart } = useMarketplaceCart();

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (katalogDropdownRef.current && !katalogDropdownRef.current.contains(target)) {
        setIsKatalogDropdownOpen(false);
      }
      if (lainnyaDropdownRef.current && !lainnyaDropdownRef.current.contains(target)) {
        setIsLainnyaDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close dropdowns and mobile drawer on route change
  useEffect(() => {
    setIsKatalogDropdownOpen(false);
    setIsLainnyaDropdownOpen(false);
    setIsMobileDrawerOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (isMobileDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileDrawerOpen]);

  // Close mobile drawer on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileDrawerOpen(false);
        setIsKatalogDropdownOpen(false);
        setIsLainnyaDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Navbar scroll behavior (hide down, show up)
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrolled(currentScrollY > 20);

      if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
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

  const isKatalogActive = Boolean(
    pathname?.startsWith("/katalog") || pathname?.startsWith("/softlens")
  );
  const isMarketplaceActive = Boolean(pathname?.startsWith("/marketplace"));
  const isPromoActive = Boolean(pathname?.startsWith("/promo"));
  const isTryOnActive = Boolean(pathname?.startsWith("/try-on"));

  const katalogOptions = [
    {
      href: "/katalog",
      title: "Katalog Frame Kacamata",
      desc: "100+ Koleksi frame optik, titanium, dan sunglasses",
      badge: "100+ Model",
      icon: Glasses,
    },
    {
      href: "/softlens",
      title: "Katalog Softlens",
      desc: "Softlens warna natural, bening dan cairan Kemenkes RI",
      badge: "Kemenkes RI",
      icon: Eye,
    },
    {
      href: "/marketplace",
      title: "Belanja Online",
      desc: "Belanja frame & pasang lensa resep resmi tanpa ribet",
      badge: "Online Shop",
      icon: ShoppingCart,
    },
  ];

  const secondaryServices = [
    {
      href: "/quiz",
      title: "Quiz Rekomendasi Frame",
      desc: "Analisis bentuk wajah untuk memilih frame paling cocok",
      icon: HelpCircle,
    },
    {
      href: "/home-service",
      title: "Home Service Cek Mata",
      desc: "Pemeriksaan mata profesional langsung di rumah Anda",
      icon: Truck,
    },
    {
      href: "/sponsor",
      title: "Proposal Sponsor",
      desc: "Kemitraan kegiatan dan sponsorship Optik I See You",
      icon: Handshake,
    },
  ];

  return (
    <>
      {/* ═══ PRIMARY FIXED DESKTOP & MOBILE HEADER ═══ */}
      <header
        className={`fixed top-0 inset-x-0 z-40 w-full transition-all duration-300 ease-in-out ${
          visible ? "translate-y-0" : "-translate-y-full"
        } ${
          scrolled
            ? "bg-[#F7F4EC]/94 backdrop-blur-xl border-b border-[#E6E3D9] shadow-xs"
            : "bg-[#F7F4EC]/90 backdrop-blur-md border-b border-[#E6E3D9]/60"
        }`}
        style={{
          WebkitBackdropFilter: "blur(20px)",
          backdropFilter: "blur(20px)",
        }}
      >
        <div className="mx-auto flex min-h-[68px] py-3 sm:h-20 sm:py-0 max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          
          {/* ── Left: Brand Identity ── */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              data-analytics-id="navbar-logo"
              className="flex items-center gap-3 group shrink-0"
              aria-label="Beranda Optik I See You"
            >
              <Image
                src="/logo.webp"
                alt="Optik I See You"
                width={130}
                height={42}
                className="h-8 sm:h-9 w-auto object-contain transition-transform duration-200 group-hover:scale-102"
                priority
              />
            </Link>
          </div>

          {/* ── Center: Desktop Navigation Bar ── */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden xl:flex items-center justify-center gap-1 min-w-0"
          >
            {/* Home Icon Button */}
            <Link
              href="/"
              data-analytics-id="nav-home"
              aria-label="Beranda"
              title="Beranda"
              className={`rounded-full p-2 transition-all duration-200 flex items-center justify-center shrink-0 ${
                pathname === "/"
                  ? "bg-[#124734] text-white shadow-xs"
                  : "text-[#124734]/80 hover:bg-[#F2ECE0] hover:text-[#124734] hover:scale-105 active:scale-95"
              }`}
            >
              <Home className="h-4 w-4" />
            </Link>

            {/* Katalog Dropdown */}
            <div
              ref={katalogDropdownRef}
              className="relative shrink-0"
              onMouseEnter={() => setIsKatalogDropdownOpen(true)}
              onMouseLeave={() => setIsKatalogDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => setIsKatalogDropdownOpen((prev) => !prev)}
                aria-expanded={isKatalogDropdownOpen}
                aria-haspopup="true"
                data-analytics-id="nav-katalog-dropdown"
                className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isKatalogActive || isKatalogDropdownOpen
                    ? "bg-[#124734] text-white shadow-xs"
                    : "text-[#124734]/80 hover:bg-[#F2ECE0] hover:text-[#124734] hover:scale-105 active:scale-95"
                }`}
              >
                <span>Katalog</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform duration-200 ${
                    isKatalogDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Popover */}
              {isKatalogDropdownOpen && (
                <div className="absolute left-0 top-full pt-2 z-50 w-72 animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="overflow-hidden rounded-2xl border border-[#E6E3D9] bg-[#FAF8F3] p-2 shadow-xl ring-1 ring-black/5">
                    <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#68746D]">
                      Pilihan Produk Resmi
                    </div>
                    <div className="space-y-1">
                      {katalogOptions.map((item) => {
                        const Icon = item.icon;
                        const isSelected = pathname === item.href;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setIsKatalogDropdownOpen(false)}
                            className={`flex items-start gap-3 rounded-xl p-2.5 transition-colors border ${
                              isSelected
                                ? "bg-white border-[#124734]/30 shadow-2xs"
                                : "hover:bg-white border-transparent hover:border-[#E6E3D9]"
                            }`}
                          >
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#124734]/10 text-[#124734] mt-0.5">
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-bold text-[#263B32]">
                                  {item.title}
                                </span>
                                <span className="text-[9px] font-semibold text-[#124734] bg-[#124734]/10 px-1.5 py-0.2 rounded">
                                  {item.badge}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#68746D] leading-snug mt-0.5 line-clamp-1">
                                {item.desc}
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

            {/* Promo */}
            <Link
              href={getPromoSubdomainUrl()}
              data-analytics-id="nav-promo"
              className={`rounded-full px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                isPromoActive
                  ? "bg-[#124734] text-white shadow-xs"
                  : "text-[#124734]/80 hover:bg-[#F2ECE0] hover:text-[#124734] hover:scale-105 active:scale-95"
              }`}
            >
              Promo
            </Link>

            {/* Photobooth */}
            <Link
              href="/photobooth"
              data-analytics-id="nav-photobooth"
              className={`rounded-full px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                pathname?.startsWith("/photobooth")
                  ? "bg-[#124734] text-white shadow-xs"
                  : "text-[#124734]/80 hover:bg-[#F2ECE0] hover:text-[#124734] hover:scale-105 active:scale-95"
              }`}
            >
              Photobooth
            </Link>

            {/* Cabang */}
            <Link
              href="/cabang"
              data-analytics-id="nav-cabang"
              className={`rounded-full px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                pathname?.startsWith("/cabang")
                  ? "bg-[#124734] text-white shadow-xs"
                  : "text-[#124734]/80 hover:bg-[#F2ECE0] hover:text-[#124734] hover:scale-105 active:scale-95"
              }`}
            >
              Cabang
            </Link>

            {/* Home Service */}
            <Link
              href="/home-service"
              data-analytics-id="nav-homeservice"
              className={`rounded-full px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                pathname?.startsWith("/home-service")
                  ? "bg-[#124734] text-white shadow-xs"
                  : "text-[#124734]/80 hover:bg-[#F2ECE0] hover:text-[#124734] hover:scale-105 active:scale-95"
              }`}
            >
              Home Service
            </Link>

            {/* Sponsor */}
            <Link
              href="/sponsor"
              data-analytics-id="nav-sponsor"
              className={`rounded-full px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                pathname?.startsWith("/sponsor")
                  ? "bg-[#124734] text-white shadow-xs"
                  : "text-[#124734]/80 hover:bg-[#F2ECE0] hover:text-[#124734] hover:scale-105 active:scale-95"
              }`}
            >
              Sponsor
            </Link>

            {/* Quiz Frame */}
            <Link
              href="/quiz"
              data-analytics-id="nav-quiz"
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                pathname?.startsWith("/quiz")
                  ? "bg-[#124734] text-white shadow-xs"
                  : "text-[#124734]/80 hover:bg-[#F2ECE0] hover:text-[#124734] hover:scale-105 active:scale-95"
              }`}
            >
              <span>Quiz Frame</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#208c49] shrink-0" />
            </Link>

            {/* Blog */}
            <Link
              href="/blog"
              data-analytics-id="nav-blog"
              className={`rounded-full px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                pathname?.startsWith("/blog")
                  ? "bg-[#124734] text-white shadow-xs"
                  : "text-[#124734]/80 hover:bg-[#F2ECE0] hover:text-[#124734] hover:scale-105 active:scale-95"
              }`}
            >
              Blog
            </Link>
          </nav>

          {/* ── Right: Belanja CTA, Shopping Cart Icon & Try On AR CTA ── */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Belanja (Online Store) Button */}
            <Link
              href="/marketplace"
              aria-label="Belanja Online Optik I See You"
              title="Belanja Online"
              data-analytics-id="nav-marketplace-icon"
              className={`inline-flex items-center justify-center gap-1.5 h-10 px-3 sm:px-3.5 rounded-full border text-xs font-bold transition-all duration-200 shrink-0 active:scale-95 touch-manipulation ${
                isMarketplaceActive
                  ? "bg-[#124734] text-white shadow-xs border-transparent"
                  : "border-[#E3E7DF] bg-white text-[#124734] hover:bg-[#F2ECE0] shadow-2xs"
              }`}
            >
              <Store className="h-4 w-4 shrink-0" />
              <span>Belanja</span>
            </Link>

            {/* Cart Trigger Button (Plain Trolley Icon) */}
            <button
              type="button"
              onClick={openCart}
              aria-label={`Buka Keranjang Belanja (${totalItems} item)`}
              title="Keranjang Belanja"
              data-analytics-id="nav-cart-btn"
              className="relative flex items-center justify-center h-10 w-10 rounded-full text-[#124734] hover:bg-[#F2ECE0]/70 transition-all active:scale-95 cursor-pointer shrink-0 touch-manipulation"
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#124734] px-1 text-[10px] font-black text-white shadow-xs ring-2 ring-white">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Try On AR CTA Button */}
            <Link
              href="/try-on"
              data-analytics-id="nav-cta-tryon"
              className="group relative hidden md:inline-flex items-center gap-1.5 sm:gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#208c49] to-[#124734] px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white shadow-md shadow-[#208c49]/25 transition-all hover:shadow-lg hover:scale-105 active:scale-95 shrink-0"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>TRY ON AR</span>
            </Link>

            {/* Mobile & Tablet Navigation Drawer Hamburger Button */}
            <button
              type="button"
              onClick={() => setIsMobileDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={isMobileDrawerOpen}
              className="flex xl:hidden items-center justify-center h-10 w-10 rounded-full border border-[#E6E3D9] bg-white text-[#104735] hover:bg-[#FAF8F3] transition-all active:scale-95 cursor-pointer shadow-2xs"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>

        </div>
      </header>

      {/* Spacer to prevent page content from being obscured by fixed header */}
      <div className="h-[68px] sm:h-20 w-full" aria-hidden="true" />

      {/* ═══ POLISHED MOBILE NAVIGATION DRAWER ═══ */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          {/* Backdrop Blur */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
            onClick={() => setIsMobileDrawerOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Slide-Over Container */}
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Menu Navigasi Mobile"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col bg-[#FAF8F3] border-l border-[#E6E3D9] shadow-2xl animate-in slide-in-from-right duration-300"
          >
            {/* Drawer Header */}
            <div className="flex h-18 items-center justify-between border-b border-[#E6E3D9] px-6 bg-white">
              <Link
                href="/"
                onClick={() => setIsMobileDrawerOpen(false)}
                className="flex items-center gap-2"
              >
                <Image
                  src="/logo.webp"
                  alt="Optik I See You"
                  width={110}
                  height={35}
                  className="h-7 w-auto object-contain"
                />
              </Link>
              <button
                type="button"
                onClick={() => setIsMobileDrawerOpen(false)}
                aria-label="Tutup menu navigasi"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3F8F4] text-[#263B32] hover:bg-[#E6E3D9] transition-all cursor-pointer active:scale-95"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6 admin-scrollbar">
              {/* Quick Action Highlight Cards */}
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/try-on"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="flex flex-col justify-between rounded-2xl bg-[#104735] p-3.5 text-white shadow-xs hover:bg-[#0D3A2C] transition-all"
                >
                  <Eye className="h-5 w-5 text-emerald-300 mb-2" />
                  <div>
                    <span className="text-xs font-bold block">Try On AR</span>
                    <span className="text-[10px] text-emerald-200">Coba di wajah</span>
                  </div>
                </Link>

                <Link
                  href="/marketplace"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="flex flex-col justify-between rounded-2xl bg-white border border-[#E6E3D9] p-3.5 text-[#104735] shadow-xs hover:bg-[#F3F8F4] transition-all"
                >
                  <ShoppingCart className="h-5 w-5 text-[#167B48] mb-2" />
                  <div>
                    <span className="text-xs font-bold block">Belanja</span>
                    <span className="text-[10px] text-[#68746D]">Toko online</span>
                  </div>
                </Link>
              </div>

              {/* Group 1: Produk & Katalog */}
              <div className="space-y-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#68746D] px-1">
                  Katalog &amp; Belanja
                </span>
                <nav className="space-y-1">
                  {[
                    { href: "/marketplace", label: "Belanja Online", icon: ShoppingCart, badge: "Online" },
                    { href: "/katalog", label: "Katalog Frame Kacamata", icon: Glasses, badge: "100+ Model" },
                    { href: "/softlens", label: "Katalog Softlens & Cairan", icon: Eye, badge: "Kemenkes RI" },
                    { href: getPromoSubdomainUrl(), label: "Promo & Campaign", icon: Tag, badge: "Hemat" },
                  ].map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsMobileDrawerOpen(false)}
                        className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all ${
                          isActive
                            ? "bg-[#104735] text-white shadow-2xs"
                            : "text-[#263B32] hover:bg-white border border-transparent hover:border-[#E6E3D9]"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className={`h-4 w-4 ${isActive ? "text-white" : "text-[#104735]"}`} />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <span
                            className={`text-[9.5px] font-semibold px-2 py-0.5 rounded-md ${
                              isActive
                                ? "bg-white/20 text-white"
                                : "bg-[#104735]/10 text-[#104735]"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* Group 2: Pengalaman Interaktif & Layanan */}
              <div className="space-y-2 border-t border-[#E6E3D9] pt-4">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#68746D] px-1">
                  Pengalaman Interaktif &amp; Cabang
                </span>
                <nav className="space-y-1">
                  {[
                    { href: "/try-on", label: "Virtual AR Try-On", icon: Sparkles },
                    { href: "/photobooth", label: "Virtual Photobooth Kiosk", icon: Camera },
                    { href: "/cabang", label: "4 Cabang Resmi", icon: MapPin },
                    { href: "/quiz", label: "Quiz Rekomendasi Wajah", icon: HelpCircle },
                    { href: "/home-service", label: "Home Service Cek Mata", icon: Truck },
                    { href: "/blog", label: "Blog & Edukasi Mata", icon: BookOpen },
                    { href: "/sponsor", label: "Proposal Sponsor", icon: Handshake },
                  ].map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsMobileDrawerOpen(false)}
                        className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all ${
                          isActive
                            ? "bg-[#104735] text-white shadow-2xs"
                            : "text-[#263B32] hover:bg-white border border-transparent hover:border-[#E6E3D9]"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className={`h-4 w-4 ${isActive ? "text-white" : "text-[#104735]"}`} />
                          <span>{item.label}</span>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-stone-400" />
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* Group 3: WhatsApp CS */}
              <div className="pt-1">
                <a
                  href="https://wa.me/628214601328?text=Halo%20Optik%20I%20See%20You,%20saya%20ingin%20konsultasi%20kacamata."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#167B48] px-4 py-3 text-xs font-bold text-white shadow-xs hover:bg-[#104735] transition-all"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Chat CS WhatsApp Resmi</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
