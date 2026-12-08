"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, ArrowLeft, MessageCircle } from "lucide-react";
import BranchWhatsAppModal from "@/components/ui/BranchWhatsAppModal";

interface PromoMicrositeHeaderProps {
  showBackToAll?: boolean;
}

export default function PromoMicrositeHeader({
  showBackToAll = false,
}: PromoMicrositeHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);

  const navLinkClass =
    "relative py-1 text-[13px] font-medium text-[#202923] transition-colors hover:text-[#10432F] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#10432F] after:transition-all after:duration-200 hover:after:w-full";

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white border-b border-[#E3DED2]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          {/* Left: Official Logo */}
          <div className="flex items-center gap-3.5">
            {showBackToAll && (
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#747B75] hover:text-[#10432F] transition-colors pr-2 border-r border-[#E3DED2]"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Semua Promo</span>
              </Link>
            )}

            <a
              href="https://optikiseeyou.com"
              aria-label="Kembali ke Beranda Optik I See You"
              className="flex items-center focus:outline-none transition-opacity hover:opacity-85"
            >
              <Image
                src="/logo.webp"
                alt="Optik I See You"
                width={140}
                height={48}
                className="h-9 sm:h-10 w-auto object-contain"
                priority
              />
            </a>
          </div>

          {/* Center: Editorial Navigation */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden lg:flex items-center gap-7"
          >
            <Link href="/#daftar-promo" className={navLinkClass}>
              Daftar Promo
            </Link>
            <a href="https://optikiseeyou.com" className={navLinkClass}>
              Website Utama
            </a>
            <a href="https://optikiseeyou.com/katalog" className={navLinkClass}>
              Katalog Frame
            </a>
            <a href="https://optikiseeyou.com/softlens" className={navLinkClass}>
              Softlens
            </a>
            <Link href="/#cabang" className={navLinkClass}>
              4 Cabang
            </Link>
          </nav>

          {/* Right: CS WhatsApp CTA */}
          <div className="hidden lg:flex items-center">
            <button
              type="button"
              onClick={() => setIsBranchModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-md bg-[#10432F] hover:bg-[#0B3527] px-4 py-2.5 text-xs font-semibold tracking-wide text-white transition-colors cursor-pointer"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span>Tanya Promo ke CS</span>
            </button>
          </div>

          {/* Mobile / Tablet Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Tutup navigasi" : "Buka navigasi"}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-md text-[#202923] hover:bg-[#F4F0E6] transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E3DED2] bg-white px-4 py-5 space-y-4">
            <nav className="flex flex-col space-y-3 text-sm font-medium text-[#202923]">
              <Link
                href="/#daftar-promo"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-[#10432F] transition-colors"
              >
                Daftar Promo
              </Link>
              <a
                href="https://optikiseeyou.com"
                className="py-1.5 hover:text-[#10432F] transition-colors"
              >
                Website Utama
              </a>
              <a
                href="https://optikiseeyou.com/katalog"
                className="py-1.5 hover:text-[#10432F] transition-colors"
              >
                Katalog Frame
              </a>
              <a
                href="https://optikiseeyou.com/softlens"
                className="py-1.5 hover:text-[#10432F] transition-colors"
              >
                Softlens
              </a>
              <Link
                href="/#cabang"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-[#10432F] transition-colors"
              >
                4 Cabang
              </Link>
            </nav>

            <div className="pt-3 border-t border-[#E3DED2]">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsBranchModalOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 rounded-md bg-[#10432F] hover:bg-[#0B3527] py-3 text-xs font-semibold tracking-wide text-white transition-colors cursor-pointer"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>Tanya Promo ke CS</span>
              </button>
            </div>
          </div>
        )}
      </header>

      <BranchWhatsAppModal
        isOpen={isBranchModalOpen}
        onClose={() => setIsBranchModalOpen(false)}
        title="Pilih WhatsApp Cabang Terdekat"
        description="Silakan hubungi admin cabang kota Anda untuk tanya promo, kacamata, dan jadwal periksa mata:"
        customMessage={(branch) =>
          `Halo Optik I See You cabang ${branch.city}, saya ingin tanya info promo kacamata & periksa mata.`
        }
      />
    </>
  );
}
