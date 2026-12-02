"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { BRANCHES, CS_WHATSAPP_NUMBER } from "@/lib/branches";
import BranchWhatsAppModal from "@/components/ui/BranchWhatsAppModal";

export default function PromoMicrositeFooter() {
  const [isBranchWAModalOpen, setIsBranchWAModalOpen] = useState(false);

  return (
    <>
      <footer className="w-full bg-[#0B3527] text-[#F4F0E6]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-8">
            {/* Brand & Description */}
            <div className="lg:col-span-4 space-y-3.5">
              <Link href="/" className="inline-block focus:outline-none">
                <Image
                  src="/logo/logo-isy-putih-cropped.png"
                  alt="Optik I See You"
                  width={180}
                  height={60}
                  className="h-9 w-auto object-contain"
                  loading="lazy"
                />
              </Link>
              <p className="text-xs text-[#F4F0E6]/75 leading-relaxed max-w-xs">
                Optik modern terpercaya sejak 2019 dengan layanan periksa mata
                komputerisasi gratis, frame estetik, dan lensa berkualitas di
                Jawa Tengah.
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsBranchWAModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#C5A36B]/50 px-3 py-1.5 text-xs font-medium text-[#F4F0E6] hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#C5A36B] shrink-0" />
                  <span>WhatsApp 4 Cabang</span>
                </button>
                <a
                  href={`https://wa.me/${CS_WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    "Halo CS Optik I See You, saya ingin bertanya mengenai promo yang sedang berlangsung."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[#F4F0E6]/80 hover:text-white transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 text-[#C5A36B] shrink-0" />
                  <span>0895-4156-14261</span>
                </a>
              </div>
            </div>

            {/* Website Navigation */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C5A36B]">
                Navigasi
              </h4>
              <ul className="space-y-2 text-xs text-[#F4F0E6]/80">
                <li>
                  <Link href="/#daftar-promo" className="hover:text-white transition-colors">
                    Daftar Promo
                  </Link>
                </li>
                <li>
                  <a href="https://optikiseeyou.com" className="hover:text-white transition-colors">
                    Website Utama
                  </a>
                </li>
                <li>
                  <a href="https://optikiseeyou.com/katalog" className="hover:text-white transition-colors">
                    Katalog Frame
                  </a>
                </li>
                <li>
                  <a href="https://optikiseeyou.com/softlens" className="hover:text-white transition-colors">
                    Softlens
                  </a>
                </li>
                <li>
                  <a href="https://optikiseeyou.com/try-on" className="hover:text-white transition-colors">
                    Virtual Try-On
                  </a>
                </li>
              </ul>
            </div>

            {/* 4 Branches */}
            <div className="lg:col-span-4 space-y-3">
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C5A36B]">
                4 Cabang Resmi
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                {BRANCHES.map((b) => (
                  <div key={b.id} className="space-y-0.5">
                    <a
                      href={`https://optikiseeyou.com/cabang/${b.id}`}
                      className="font-semibold text-white hover:text-[#C5A36B] transition-colors"
                    >
                      {b.city}
                    </a>
                    <p className="text-[11px] text-[#F4F0E6]/65 line-clamp-1">
                      {b.phone}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Official Social Media */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C5A36B]">
                Sosial Media
              </h4>
              <ul className="space-y-1.5 text-xs text-[#F4F0E6]/80">
                {BRANCHES.map((b) => (
                  <li key={b.id}>
                    <a
                      href={b.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      {b.handle}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#F4F0E6]/60">
            <p>&copy; 2019 &ndash; 2026 Optik I See You. All Rights Reserved.</p>
            <div className="flex items-center gap-4">
              <a
                href="https://optikiseeyou.com/kebijakan-privasi"
                className="hover:text-white transition-colors"
              >
                Kebijakan Privasi
              </a>
              <span>&middot;</span>
              <a
                href="https://optikiseeyou.com/syarat-ketentuan"
                className="hover:text-white transition-colors"
              >
                Syarat &amp; Ketentuan
              </a>
            </div>
          </div>
        </div>
      </footer>

      <BranchWhatsAppModal
        isOpen={isBranchWAModalOpen}
        onClose={() => setIsBranchWAModalOpen(false)}
        title="Pilih WhatsApp Cabang Terdekat"
        description="Silakan hubungi admin cabang kota Anda untuk konsultasi promo atau jadwal periksa mata:"
      />
    </>
  );
}
