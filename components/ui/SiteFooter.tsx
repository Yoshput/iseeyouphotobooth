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
      <footer className="w-full bg-[#0D2F1D] text-white border-t border-[#167B48]/25">
        {/* Main 4-Column Footer Content */}
        <div className="mx-auto max-w-6xl px-6 sm:px-10 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Col 1: Brand & Identity */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Link href="/" className="inline-block group focus:outline-none">
                <Image
                  src="/logo/logo-isy-putih-cropped.png"
                  alt="Optik I See You"
                  width={220}
                  height={75}
                  className="h-10 sm:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
              </Link>
              <p
                className="text-[12px] tracking-[0.22em] text-white/70 font-medium italic select-none"
                style={{ fontFamily: "var(--font-playfair)" }}
              >
                for every you
              </p>
            </div>

            <p className="text-xs text-white/65 leading-relaxed">
              Optik kacamata dan softlens estetik modern terpercaya sejak 2019 dengan 4 cabang resmi di Purwokerto, Purbalingga, Wonosobo, dan Cilacap.
            </p>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsBranchWAModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-isy-green-bright/35 px-3 py-1 text-[11px] font-semibold text-teal-300 transition-all hover:bg-isy-green-bright/20 active:scale-95 cursor-pointer"
              >
                <Image src="/logo/Logo-Whatsapp.png" alt="WhatsApp" width={12} height={12} className="h-3 w-3 object-contain" />
                WhatsApp 4 Cabang
              </button>
            </div>
          </div>

          {/* Col 2: Navigasi Layanan & Produk */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[#5ec97a]">
              Layanan dan Produk
            </h4>
            <ul className="space-y-2.5 text-xs text-white/70">
              <li>
                <Link href="/try-on" className="transition-colors hover:text-white flex items-center gap-1.5">
                  <span className="text-emerald-400">›</span> Coba AR Try-On Kacamata
                </Link>
              </li>
              <li>
                <Link href="/katalog" className="transition-colors hover:text-white flex items-center gap-1.5">
                  <span className="text-emerald-400">›</span> Katalog Frame Kacamata
                </Link>
              </li>
              <li>
                <Link href="/softlens" className="transition-colors hover:text-white flex items-center gap-1.5">
                  <span className="text-emerald-400">›</span> Katalog Softlens dan Aksesoris
                </Link>
              </li>
              <li>
                <Link href="/photobooth" className="transition-colors hover:text-white flex items-center gap-1.5">
                  <span className="text-emerald-400">›</span> AR Photobooth dan Cetak Instan
                </Link>
              </li>
              <li>
                <a
                  href={PRICE_LIST_LENSA_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-white flex items-center gap-1.5"
                >
                  <span className="text-emerald-400">›</span> Daftar Harga dan Jenis Lensa ↗
                </a>
              </li>
              <li>
                <Link href="/#fasilitas" className="transition-colors hover:text-white flex items-center gap-1.5">
                  <span className="text-emerald-400">›</span> Fasilitas Mesin Potong Lensa
                </Link>
              </li>
              <li>
                <Link href="/home-service" className="transition-colors hover:text-white flex items-center gap-1.5">
                  <span className="text-emerald-400">›</span> Layanan Home Service (Ke Rumah)
                </Link>
              </li>
              <li>
                <Link href="/sponsor" className="transition-colors hover:text-white flex items-center gap-1.5">
                  <span className="text-emerald-400">›</span> Pengajuan Sponsor Event / Komunitas
                </Link>
              </li>
              <li>
                <Link href="/blog" className="transition-colors hover:text-white flex items-center gap-1.5">
                  <span className="text-emerald-400">›</span> Blog dan Edukasi Kacamata
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Cabang Resmi & Alamat */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[#5ec97a]">
              Cabang Resmi
            </h4>
            <div className="space-y-3 text-xs">
              {BRANCHES.map((b) => (
                <div key={b.id} className="border-b border-white/5 pb-2 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between">
                    <Link
                      href={`/cabang/${b.id}`}
                      className="font-bold text-white hover:text-emerald-400 transition-colors"
                    >
                      Optik I See You {b.city}
                    </Link>
                    <a
                      href={mapsDirectionsUrl(b)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-emerald-300 hover:underline"
                    >
                      Rute Maps ↗
                    </a>
                  </div>
                  <p className="text-[11px] text-white/55 line-clamp-1 mt-0.5">{b.address}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Col 4: Instagram & Photobooth CTA */}
          <div className="space-y-3">
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-[#5ec97a]">
              Social Media Official
            </h4>
            <p className="text-xs text-white/60">Ikuti info promo dan katalog terbaru di cabang terdekat:</p>

            <div className="grid grid-cols-2 gap-1.5">
              {BRANCHES.map((b) => (
                <a
                  key={b.id}
                  href={b.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 transition-all hover:bg-white/10 hover:border-white/20 active:scale-95"
                >
                  <p className="text-[11px] font-bold text-white">{b.city}</p>
                  <p className="text-[9.5px] text-emerald-300 truncate">{b.handle}</p>
                </a>
              ))}
            </div>

            <button
              type="button"
              onClick={handleStartPhotobooth}
              className="mt-2 w-full rounded-xl bg-[#2FA84F] hover:bg-[#258e42] py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#2FA84F]/30 transition-all active:scale-95 cursor-pointer"
            >
              Mulai Photobooth AR →
            </button>
          </div>
        </div>

        {/* Bottom Legal & Copyright Bar - Unified Emerald Green */}
        <div className="border-t border-white/10 px-6 sm:px-10 py-5 text-xs text-white/60">
          <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div>
              <p className="text-xs font-medium text-white/70">
                &copy; 2019 &ndash; 2026 Optik I See You. All Rights Reserved.
              </p>
              <p className="text-[10px] text-white/40 mt-0.5">
                Layanan optik terpercaya, periksa mata digital, faset presisi CNC, dan AR Try-On interaktif.
              </p>
            </div>

            {/* Legal & Developer Links */}
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-[11px] text-white/60">
              <Link href="/kebijakan-privasi" className="hover:text-white transition-colors">
                Kebijakan Privasi
              </Link>
              <span className="text-white/20">&bull;</span>
              <Link href="/syarat-ketentuan" className="hover:text-white transition-colors">
                Syarat dan Ketentuan
              </Link>
            </div>
          </div>
        </div>

        {/* Panorama Landmark 4 Kota Cabang Resmi (Seamless Gradient Blending) */}
        <div className="relative w-full overflow-hidden select-none pointer-events-none">
          <Image
            src="/footer-landmarks.webp"
            alt="Panorama Landmark 4 Kota Cabang Resmi Optik I See You – Menara Teratai Purwokerto, Patung Jenderal Soedirman Purbalingga, Patung Biawak Wonosobo, Tugu Lilin Cilacap"
            width={1920}
            height={585}
            sizes="100vw"
            unoptimized
            className="w-full h-auto block object-cover object-bottom"
            loading="lazy"
            priority={false}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, #0D2F1D 0%, rgba(13, 47, 29, 0.92) 16%, rgba(13, 47, 29, 0.65) 34%, rgba(13, 47, 29, 0.25) 54%, rgba(13, 47, 29, 0) 74%)",
            }}
          />
        </div>
      </footer>

      <BranchWhatsAppModal
        isOpen={isBranchWAModalOpen}
        onClose={() => setIsBranchWAModalOpen(false)}
      />
    </>
  );
}
