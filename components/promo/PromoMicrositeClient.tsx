"use client";

import { useState, useCallback, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MessageCircle,
  ChevronDown,
  ChevronUp,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  X,
  MapPin,
  Phone,
  Clock,
  ExternalLink,
  ArrowRight,
} from "lucide-react";
import { PromoItem } from "@/lib/db/types";
import {
  BRANCHES,
  CS_WHATSAPP_NUMBER,
  branchWhatsappUrl,
  mapsDirectionsUrl,
} from "@/lib/branches";
import {
  formatPromoPeriod,
  formatBrandText,
  getPromoRetailStatus,
} from "@/lib/promo";
import BranchWhatsAppModal from "@/components/ui/BranchWhatsAppModal";
import PromoCard from "@/components/promo/PromoCard";

interface PromoMicrositeClientProps {
  initialPromos: PromoItem[];
  featuredPromo: PromoItem | null;
}

const UNDIAN_PRIZES: Array<{
  number: string;
  name: string;
  category: string;
  highlight: boolean;
  image?: string;
  note: string;
}> = [
  {
    number: "01",
    name: "TV Android",
    category: "Hadiah Utama",
    highlight: true,
    image: "/PROMO/prizes/tv-android.webp",
    note: "Televisi pintar 43 inch untuk hiburan keluarga di rumah.",
  },
  {
    number: "02",
    name: "Tiket Hotel Liburan",
    category: "Hadiah Utama",
    highlight: true,
    image: "/PROMO/prizes/tiket-hotel.webp",
    note: "Voucher menginap eksklusif untuk momen berlibur bersama keluarga.",
  },
  {
    number: "03",
    name: "5 Hadiah Lensa (Rp 5.740.000)",
    category: "Hadiah Spesial",
    highlight: true,
    image: "/PROMO/prizes/hadiah-lensa.webp",
    note: "5 paket hadiah lensa kacamata berkualitas senilai total Rp 5.740.000.",
  },
  {
    number: "04",
    name: "Kompor Gas 2 Tungku",
    category: "Perlengkapan Rumah",
    highlight: false,
    image: "/PROMO/prizes/kompor-gas.webp",
    note: "Perangkat dapur modern tempered glass untuk kebutuhan rumah tangga.",
  },
  {
    number: "05",
    name: "Magiccom Digital",
    category: "Perlengkapan Rumah",
    highlight: false,
    image: "/PROMO/prizes/magiccom-digital.webp",
    note: "Penanak nasi digital praktis dengan pemanasan merata.",
  },
  {
    number: "06",
    name: "Voucher Kacamata Rp250.000",
    category: "Voucher Belanja",
    highlight: true,
    image: "/PROMO/prizes/voucher-kacamata.webp",
    note: "Potongan belanja frame atau lensa di seluruh cabang resmi.",
  },
];

export default function PromoMicrositeClient({
  initialPromos,
}: PromoMicrositeClientProps) {
  // Lightbox state with zoom level
  const [zoomedImage, setZoomedImage] = useState<{
    url: string;
    alt: string;
    title: string;
  } | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setZoomedImage(null);
        setZoomLevel(1);
      }
    };
    if (zoomedImage) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "auto";
    };
  }, [zoomedImage]);

  // Collapsible Syarat & Ketentuan in Hero
  const [heroTermsOpen, setHeroTermsOpen] = useState(false);

  // 4-Branch WhatsApp modal state
  const [activeBranchPromo, setActiveBranchPromo] = useState<PromoItem | null>(
    null
  );
  const [isCsModalOpen, setIsCsModalOpen] = useState(false);

  const toggleHeroTerms = useCallback(() => {
    setHeroTermsOpen((prev) => !prev);
  }, []);

  // Categorize promos by Asia/Jakarta retail status
  const activeOrEndingSoonPromos = initialPromos.filter((p) => {
    const st = getPromoRetailStatus(p);
    return st === "active" || st === "ending-soon";
  });

  const expiredPromos = initialPromos.filter(
    (p) => getPromoRetailStatus(p) === "expired"
  );

  // Hero campaign: Undian Akhir Tahun 2026 (or fallback to first active promo)
  const undianPromo =
    activeOrEndingSoonPromos.find((p) => p.slug.includes("undian")) ||
    initialPromos.find((p) => p.slug.includes("undian")) ||
    activeOrEndingSoonPromos[0];

  const heroPeriodLabel = undianPromo
    ? `PROMO AKHIR TAHUN | ${formatPromoPeriod(
        undianPromo.startAt,
        undianPromo.endAt
      ).toUpperCase()}`
    : "PROMO AKHIR TAHUN | 1 NOVEMBER – 31 DESEMBER 2026";

  const heroPosterUrl =
    undianPromo?.heroImageUrl || "/PROMO/undian-akhir-tahun-v2-display.webp";
  const heroZoomUrl = "/PROMO/undian-akhir-tahun-v2.webp";

  return (
    <div className="w-full">
      {/* =====================================================================
          1. HERO SECTION — EDITORIAL TWO-COLUMN CAMPAIGN SHOWCASE
         ===================================================================== */}
      <section className="bg-[#F4F0E6] border-b border-[#E3DED2]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Column — Campaign Information */}
            <div className="lg:col-span-7 space-y-6 order-2 lg:order-1">
              <div className="space-y-4">
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-[#10432F] border-l-2 border-[#C5A36B] pl-3">
                  {heroPeriodLabel}
                </p>

                <h1
                  className="text-4xl sm:text-5xl lg:text-[54px] font-semibold text-[#10432F] tracking-tight leading-[1.08]"
                >
                  {undianPromo
                    ? formatBrandText(undianPromo.title)
                    : "Undian Akhir Tahun 2026"}
                </h1>

                <p className="text-base sm:text-lg font-medium text-[#202923]">
                  {undianPromo?.subtitle
                    ? formatBrandText(undianPromo.subtitle)
                    : "Gebyar Hadiah & Promo Spesial Akhir Tahun"}
                </p>

                <p className="text-sm sm:text-base text-[#747B75] leading-relaxed max-w-xl">
                  Ikuti undian akhir tahun Optik I See You dan raih kesempatan
                  membawa pulang berbagai hadiah menarik.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (undianPromo) {
                      setActiveBranchPromo(undianPromo);
                    } else {
                      setIsCsModalOpen(true);
                    }
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#10432F] hover:bg-[#0B3527] text-white px-6 py-3.5 text-xs sm:text-sm font-semibold tracking-wide transition-colors cursor-pointer"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>Ikuti Undian Sekarang</span>
                </button>

                <button
                  type="button"
                  onClick={toggleHeroTerms}
                  aria-expanded={heroTermsOpen}
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-[#10432F]/35 bg-white hover:border-[#10432F] text-[#10432F] px-5 py-3.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>Syarat &amp; Ketentuan</span>
                  {heroTermsOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0" />
                  )}
                </button>

                {undianPromo && (
                  <Link
                    href={`/${undianPromo.slug}`}
                    className="inline-flex items-center justify-center sm:justify-start gap-1.5 text-xs font-semibold text-[#10432F] hover:underline px-2 py-2 sm:ml-auto"
                  >
                    <span>Detail Program</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                )}
              </div>

              {/* Collapsible Syarat & Ketentuan */}
              {heroTermsOpen && (
                <div className="rounded-md bg-white border border-[#E3DED2] p-5 text-xs sm:text-[13px] text-[#202923] space-y-2">
                  <p className="font-semibold uppercase tracking-[0.12em] text-[11px] text-[#10432F]">
                    Syarat &amp; Ketentuan Undian
                  </p>
                  <div className="whitespace-pre-line leading-relaxed text-[#747B75]">
                    {undianPromo?.termsAndConditions ||
                      "1. Periode promo berlangsung mulai 1 November hingga 31 Desember 2026.\n2. Berlaku untuk seluruh pelanggan di 4 cabang resmi (Purwokerto, Purbalingga, Wonosobo, Cilacap).\n3. Setiap transaksi pembelian kacamata lengkap (frame + lensa) berhak mendapatkan kupon undian.\n4. Pengundian akan diumumkan secara transparan di Instagram resmi @iseeyou.glasses."}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column — Promotional Poster (Original Ratio, Uncropped, Generous Whitespace) */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end order-1 lg:order-2">
              <button
                type="button"
                onClick={() => {
                  setZoomLevel(1);
                  setZoomedImage({
                    url: heroZoomUrl,
                    alt:
                      undianPromo?.heroImageAlt ||
                      "Poster Undian Akhir Tahun 2026 Optik I See You",
                    title: undianPromo?.title || "Undian Akhir Tahun 2026",
                  });
                }}
                aria-label="Perbesar poster Undian Akhir Tahun 2026"
                className="group relative w-full max-w-[420px] cursor-zoom-in focus:outline-none"
              >
                <Image
                  src={heroPosterUrl}
                  alt={
                    undianPromo?.heroImageAlt ||
                    "Poster Undian Akhir Tahun 2026 Optik I See You"
                  }
                  width={1200}
                  height={1500}
                  priority
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 420px"
                  className="w-full h-auto object-contain block transition-opacity duration-200 group-hover:opacity-95"
                />
                <span className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#747B75] group-hover:text-[#10432F] transition-colors">
                  <ZoomIn className="h-3.5 w-3.5 shrink-0" />
                  <span>Klik poster untuk memperbesar</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. SECTION HADIAH — WHAT YOU CAN WIN (SPECIAL SHOWCASE)
         ===================================================================== */}
      <section className="bg-white border-b border-[#E3DED2]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center rounded-full bg-[#10432F]/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#10432F]">
              Undian Akhir Tahun 2026
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#10432F] tracking-tight leading-tight">
              Hadiah Menarik Menantimu
            </h2>
            <p className="text-sm sm:text-base font-medium text-[#525A54] leading-relaxed">
              Berbagai hadiah spesial yang bisa kamu bawa pulang melalui undian
              akhir tahun resmi Optik I See You.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
            {UNDIAN_PRIZES.map((prize) => (
              <div
                key={prize.number}
                className={`group relative flex flex-col justify-between rounded-2xl border-2 p-5 sm:p-6 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl ${
                  prize.highlight
                    ? "border-[#C5A36B]/50 bg-gradient-to-b from-[#FAF8F3] to-white hover:border-[#10432F]/60 hover:shadow-[#10432F]/10"
                    : "border-[#E3DED2] bg-[#FAF8F3]/60 hover:border-[#10432F]/40 hover:shadow-black/5"
                }`}
              >
                {/* Header Badge Row */}
                <div className="flex items-center justify-between gap-2 pb-3">
                  <span className="text-3xl font-black text-[#C5A36B] leading-none tabular-nums">
                    {prize.number}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.12em] ${
                      prize.highlight
                        ? "bg-[#10432F] text-white"
                        : "bg-[#E3DED2]/70 text-[#202923]"
                    }`}
                  >
                    {prize.category}
                  </span>
                </div>

                {/* Fixed Studio Prize Mockup Stage with Floating Hover Animation */}
                <div className="relative my-2 flex h-44 sm:h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-white border border-[#ECE8DE] p-3">
                  {prize.image ? (
                    <Image
                      src={prize.image}
                      alt={prize.name}
                      width={360}
                      height={260}
                      className="h-full w-full object-contain transition-all duration-300 ease-out group-hover:-translate-y-2 group-hover:scale-105 [filter:drop-shadow(0_10px_14px_rgba(16,67,47,0.12))]"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center px-4 py-5 rounded-xl border border-[#C5A36B]/50 bg-[#FAF8F3] w-full h-full">
                      <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#747B75]">
                        5 Hadiah Lensa
                      </span>
                      <span className="mt-1.5 text-2xl sm:text-3xl font-black text-[#10432F] tabular-nums">
                        Rp 5.740.000
                      </span>
                      <span className="mt-2 inline-block rounded-full bg-[#C5A36B]/15 px-3 py-0.5 text-[10px] font-bold text-[#8A6732]">
                        Total Nilai Hadiah Lensa
                      </span>
                    </div>
                  )}
                </div>

                {/* Bold Prize Typography */}
                <div className="space-y-1.5 pt-3">
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#10432F] leading-snug tracking-tight">
                    {prize.name}
                  </h3>
                  <p className="text-xs sm:text-[13px] font-medium text-[#525A54] leading-relaxed">
                    {prize.note}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. SECTION DAFTAR PROMO — TEMUKAN PROMO SPESIAL KAMI
         ===================================================================== */}
      <section id="daftar-promo" className="bg-[#F4F0E6] border-b border-[#E3DED2]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E3DED2] pb-6">
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#10432F]">
                Penawaran Resmi
              </p>
              <h2
                className="text-3xl sm:text-4xl font-semibold text-[#10432F] tracking-tight"
              >
                Temukan Promo Spesial Kami
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#747B75]">
              Berlaku di 4 cabang resmi Optik I See You (Zona Waktu WIB).
            </p>
          </div>

          {/* Active & Ending Soon Promos */}
          {activeOrEndingSoonPromos.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeOrEndingSoonPromos.map((promo) => (
                <PromoCard key={promo.id} promo={promo} />
              ))}
            </div>
          ) : (
            <div className="rounded-md border border-[#E3DED2] bg-white p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-[#202923]">
                Belum Ada Promo Aktif Saat Ini
              </p>
              <p className="text-xs text-[#747B75]">
                Nantikan penawaran spesial berikutnya dari Optik I See You.
              </p>
            </div>
          )}

        </div>
      </section>

      {/* =====================================================================
          4. SECTION CABANG — KUNJUNGI OPTIK I SEE YOU TERDEKAT
         ===================================================================== */}
      <section id="cabang" className="bg-white border-b border-[#E3DED2]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C5A36B]">
                4 Cabang Resmi
              </p>
              <h2
                className="text-3xl sm:text-4xl font-semibold text-[#10432F] tracking-tight"
              >
                Kunjungi Optik I See You Terdekat
              </h2>
            </div>

            <a
              href="https://optikiseeyou.com/cabang"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#10432F] hover:underline shrink-0"
            >
              <span>Lihat Profil Cabang</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {BRANCHES.map((b) => (
              <div
                key={b.id}
                className="flex flex-col justify-between rounded-md border border-[#E3DED2] bg-[#F4F0E6]/30 p-5 space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#10432F] shrink-0" />
                    <h3 className="text-sm font-semibold text-[#202923]">
                      Optik I See You {b.city}
                    </h3>
                  </div>

                  <p className="text-xs text-[#747B75] leading-relaxed">
                    {b.address}
                  </p>

                  <div className="space-y-1.5 pt-1 text-xs text-[#202923]">
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-[#747B75] shrink-0" />
                      <span>{b.phone}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Clock className="h-3.5 w-3.5 text-[#747B75] shrink-0 mt-0.5" />
                      <span className="text-[#747B75]">{b.hours}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E3DED2] flex items-center justify-between gap-2">
                  <a
                    href={mapsDirectionsUrl(b)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#10432F] hover:underline"
                  >
                    <span>Petunjuk Lokasi</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>

                  <a
                    href={branchWhatsappUrl(
                      b,
                      `Halo Optik I See You cabang ${b.city}, saya ingin bertanya mengenai promo yang berlaku.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#747B75] hover:text-[#10432F] transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>Chat</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. WHATSAPP CTA SECTION
         ===================================================================== */}
      <section className="bg-[#F4F0E6]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="rounded-md border border-[#E3DED2] bg-white px-6 py-10 sm:px-12 sm:py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2
                className="text-2xl sm:text-3xl font-semibold text-[#10432F] tracking-tight"
              >
                Butuh Informasi Lebih Lanjut?
              </h2>
              <p className="text-sm text-[#747B75] leading-relaxed">
                Tim Optik I See You siap membantu menjawab pertanyaan seputar
                promo dan produk kami.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsCsModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#10432F] hover:bg-[#0B3527] text-white px-6 py-3.5 text-xs sm:text-sm font-semibold tracking-wide transition-colors cursor-pointer"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>Hubungi Customer Service</span>
              </button>
              <a
                href={`https://wa.me/${CS_WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  "Halo Customer Service Optik I See You, saya ingin bertanya mengenai promo dan produk."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-md border border-[#E3DED2] hover:border-[#10432F] px-4 py-3.5 text-xs font-medium text-[#202923] hover:text-[#10432F] transition-colors"
              >
                WA Pusat: 0895-4156-14261
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          INTERACTIVE LIGHTBOX MODAL WITH ZOOM CONTROLS
         ===================================================================== */}
      {zoomedImage && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => {
            setZoomedImage(null);
            setZoomLevel(1);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[95vh] max-w-4xl w-full rounded-lg bg-[#0B3527] border border-white/15 p-3 sm:p-5 flex flex-col items-center overflow-hidden"
          >
            {/* Header Toolbar */}
            <div className="w-full flex items-center justify-between pb-3 px-1 border-b border-white/10 text-white">
              <div className="flex items-center gap-2.5">
                <span className="font-semibold text-xs sm:text-sm">
                  {zoomedImage.title}
                </span>
                <span className="text-[11px] text-[#C5A36B] font-medium">
                  Zoom {zoomLevel.toFixed(1)}x
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.25))}
                  className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors"
                  title="Perbesar (+)"
                  aria-label="Perbesar gambar"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(1, z - 0.25))}
                  className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors"
                  title="Perkecil (-)"
                  aria-label="Perkecil gambar"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomLevel(1)}
                  className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors"
                  title="Reset Ukuran (1x)"
                  aria-label="Reset zoom"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoomedImage(null);
                    setZoomLevel(1);
                  }}
                  className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors ml-1"
                  title="Tutup (Esc)"
                  aria-label="Tutup lightbox"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Image Container */}
            <div className="w-full flex-1 overflow-auto flex items-center justify-center p-2 sm:p-4 max-h-[82vh]">
              <img
                src={zoomedImage.url}
                alt={zoomedImage.alt}
                style={{
                  transform: `scale(${zoomLevel})`,
                  transformOrigin: "center center",
                }}
                className="max-h-[75vh] w-auto h-auto object-contain transition-transform duration-200 select-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* 4-Branch WhatsApp Modal for Promo Claim */}
      <BranchWhatsAppModal
        isOpen={Boolean(activeBranchPromo)}
        onClose={() => setActiveBranchPromo(null)}
        title="Pilih WhatsApp Cabang Terdekat"
        description={`Silakan hubungi admin cabang kota Anda untuk mengikuti ${
          activeBranchPromo?.title || "promo ini"
        }:`}
        customMessage={(branch) =>
          `Halo Optik I See You cabang ${branch.city}, saya mau ikut/klaim ${
            activeBranchPromo?.title || "promo"
          }. Mohon info lengkapnya ya!`
        }
      />

      {/* 4-Branch WhatsApp Modal for General CS */}
      <BranchWhatsAppModal
        isOpen={isCsModalOpen}
        onClose={() => setIsCsModalOpen(false)}
        title="Hubungi Customer Service Cabang"
        description="Pilih cabang Optik I See You terdekat untuk konsultasi promo dan produk:"
        customMessage={(branch) =>
          `Halo Customer Service Optik I See You cabang ${branch.city}, saya ingin bertanya mengenai promo dan produk.`
        }
      />
    </div>
  );
}
