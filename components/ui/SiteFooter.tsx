"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BRANCHES, mapsDirectionsUrl, PRICE_LIST_LENSA_URL } from "@/lib/branches";
import BranchWhatsAppModal from "@/components/ui/BranchWhatsAppModal";

interface SiteFooterProps {
  onStartPhotobooth?: () => void;
}

export default function SiteFooter({ onStartPhotobooth }: SiteFooterProps) {
  const router = useRouter();
  const [isBranchWAModalOpen, setIsBranchWAModalOpen] = useState(false);

  const handleStartPhotobooth = () => {
    if (onStartPhotobooth) {
      onStartPhotobooth();
      return;
    }
    router.push("/photobooth");
  };

  return (
    <>
      <footer className="w-full bg-[#FFFFFF] text-[#263B32] border-t border-[#E6EFE9]">
        {/* Main 4-Column Footer Content */}
        <div className="mx-auto max-w-6xl px-6 sm:px-10 py-14 sm:py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Col 1: Brand & Identity */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Link href="/" className="inline-block group focus:outline-none">
                <Image
                  src="/logo.png"
                  alt="Optik I See You"
                  width={220}
                  height={74}
                  className="h-10 sm:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
              </Link>
              <p
                className="text-[12px] tracking-[0.22em] text-[#174C35]/75 font-medium italic select-none"
                style={{ fontFamily: "var(--font-playfair)" }}
              >
                for every you
              </p>
            </div>

            <p className="text-xs text-[#66756B] leading-relaxed">
              Optik kacamata dan softlens estetik modern terpercaya sejak 2019 dengan 4 cabang resmi di Purwokerto, Purbalingga, Wonosobo, dan Cilacap.
            </p>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsBranchWAModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[#176B43]/25 bg-[#F3F8F4] px-3.5 py-1.5 text-[11px] font-semibold text-[#174C35] shadow-xs transition-all hover:bg-[#E7F5EB] hover:border-[#176B43]/45 hover:text-[#176B43] active:scale-95 cursor-pointer"
              >
                <Image src="/logo/Logo-Whatsapp.png" alt="WhatsApp" width={14} height={14} className="h-3.5 w-3.5 object-contain shrink-0" />
                WhatsApp 4 Cabang
              </button>
            </div>
          </div>

          {/* Col 2: Navigasi Layanan & Produk */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#174C35]">
              Layanan dan Produk
            </h4>
            <ul className="space-y-2.5 text-xs text-[#263B32]">
              <li>
                <Link href="/try-on" className="transition-colors text-[#263B32] hover:text-[#176B43] flex items-center gap-1.5">
                  <span className="text-[#176B43]/75 font-semibold">›</span> Coba AR Try-On Kacamata
                </Link>
              </li>
              <li>
                <Link href="/katalog" className="transition-colors text-[#263B32] hover:text-[#176B43] flex items-center gap-1.5">
                  <span className="text-[#176B43]/75 font-semibold">›</span> Katalog Frame Kacamata
                </Link>
              </li>
              <li>
                <Link href="/softlens" className="transition-colors text-[#263B32] hover:text-[#176B43] flex items-center gap-1.5">
                  <span className="text-[#176B43]/75 font-semibold">›</span> Katalog Softlens dan Aksesoris
                </Link>
              </li>
              <li>
                <Link href="/photobooth" className="transition-colors text-[#263B32] hover:text-[#176B43] flex items-center gap-1.5">
                  <span className="text-[#176B43]/75 font-semibold">›</span> AR Photobooth dan Cetak Instan
                </Link>
              </li>
              <li>
                <a
                  href={PRICE_LIST_LENSA_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors text-[#263B32] hover:text-[#176B43] flex items-center gap-1.5"
                >
                  <span className="text-[#176B43]/75 font-semibold">›</span> Daftar Harga dan Jenis Lensa ↗
                </a>
              </li>
              <li>
                <Link href="/#fasilitas" className="transition-colors text-[#263B32] hover:text-[#176B43] flex items-center gap-1.5">
                  <span className="text-[#176B43]/75 font-semibold">›</span> Fasilitas Mesin Potong Lensa
                </Link>
              </li>
              <li>
                <Link href="/home-service" className="transition-colors text-[#263B32] hover:text-[#176B43] flex items-center gap-1.5">
                  <span className="text-[#176B43]/75 font-semibold">›</span> Layanan Home Service (Ke Rumah)
                </Link>
              </li>
              <li>
                <Link href="/sponsor" className="transition-colors text-[#263B32] hover:text-[#176B43] flex items-center gap-1.5">
                  <span className="text-[#176B43]/75 font-semibold">›</span> Pengajuan Sponsor Event / Komunitas
                </Link>
              </li>
              <li>
                <Link href="/blog" className="transition-colors text-[#263B32] hover:text-[#176B43] flex items-center gap-1.5">
                  <span className="text-[#176B43]/75 font-semibold">›</span> Blog dan Edukasi Kacamata
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Cabang Resmi & Alamat */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#174C35]">
              Cabang Resmi
            </h4>
            <div className="space-y-3 text-xs">
              {BRANCHES.map((b) => (
                <div key={b.id} className="border-b border-[#EAF1EC] pb-2.5 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/cabang/${b.id}`}
                      className="font-bold text-[#174C35] hover:text-[#176B43] transition-colors"
                    >
                      Optik I See You {b.city}
                    </Link>
                    <a
                      href={mapsDirectionsUrl(b)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10.5px] font-medium text-[#176B43] hover:text-[#174C35] hover:underline shrink-0"
                    >
                      Rute Maps ↗
                    </a>
                  </div>
                  <p className="text-[11px] text-[#66756B] line-clamp-1 mt-0.5">{b.address}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Col 4: Instagram & Photobooth CTA */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#174C35]">
              Social Media Official
            </h4>
            <p className="text-xs text-[#66756B] leading-relaxed">
              Ikuti info promo dan katalog terbaru di cabang terdekat:
            </p>

            <div className="grid grid-cols-2 gap-2">
              {BRANCHES.map((b) => (
                <a
                  key={b.id}
                  href={b.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-[#E3ECE6] bg-[#FAFDFB] px-2.5 py-2 transition-all hover:bg-[#E7F5EB]/70 hover:border-[#176B43]/35 hover:shadow-xs active:scale-95"
                >
                  <p className="text-[11px] font-bold text-[#174C35]">{b.city}</p>
                  <p className="text-[9px] font-medium text-[#176B43] truncate">{b.handle}</p>
                </a>
              ))}
            </div>

            <button
              type="button"
              onClick={handleStartPhotobooth}
              className="mt-2 w-full rounded-xl bg-[#176B43] hover:bg-[#135937] py-3 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-[#176B43]/20 transition-all active:scale-95 cursor-pointer"
            >
              Mulai Photobooth AR →
            </button>
          </div>
        </div>

        {/* Bottom Legal & Copyright Bar */}
        <div className="border-t border-[#E6EFE9] bg-[#FFFFFF] px-6 sm:px-10 py-5">
          <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div>
              <p className="text-xs font-medium text-neutral-600">
                &copy; 2019 &ndash; 2026 Optik I See You. All Rights Reserved.
              </p>
              <p className="text-[11px] text-neutral-500 mt-0.5">
                Layanan optik terpercaya, periksa mata digital, faset presisi CNC, dan AR Try-On interaktif.
              </p>
            </div>

            {/* Legal & Developer Links */}
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-[11px] font-medium text-neutral-600">
              <Link href="/kebijakan-privasi" className="hover:text-[#176B43] transition-colors">
                Kebijakan Privasi
              </Link>
              <span className="text-neutral-300">&bull;</span>
              <Link href="/syarat-ketentuan" className="hover:text-[#176B43] transition-colors">
                Syarat dan Ketentuan
              </Link>
            </div>
          </div>
        </div>

        {/* Panorama Landmark 4 Kota Cabang Resmi (Original HD PNG, Natural Colors) */}
        <div className="relative w-full bg-[#FFFFFF] overflow-hidden select-none pointer-events-none">
          <Image
            src="/footer-landmarks.png"
            alt="Panorama Landmark 4 Kota Cabang Resmi Optik I See You – Menara Teratai Purwokerto, Patung Jenderal Soedirman Purbalingga, Patung Biawak Wonosobo, Tugu Lilin Cilacap"
            width={2172}
            height={724}
            sizes="100vw"
            unoptimized
            className="w-full h-auto block"
            loading="lazy"
            priority={false}
          />
          {/* Subtle white edge feathering only at extreme top & bottom margins (zero landmark coverage) */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[4.5%]"
            style={{
              background:
                "linear-gradient(to bottom, #FFFFFF 0%, rgba(255, 255, 255, 0) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[3.5%]"
            style={{
              background:
                "linear-gradient(to top, #FFFFFF 0%, rgba(255, 255, 255, 0) 100%)",
            }}
          />
        </div>

        {/* Green Gradient Bottom Accent */}
        <div
          aria-hidden="true"
          className="w-full h-14 sm:h-20 md:h-24"
          style={{
            background:
              "linear-gradient(180deg, #FFFFFF 0%, #E7F5EB 36%, #B8E2C5 70%, #176B43 100%)",
          }}
        />
      </footer>

      <BranchWhatsAppModal
        isOpen={isBranchWAModalOpen}
        onClose={() => setIsBranchWAModalOpen(false)}
      />
    </>
  );
}
