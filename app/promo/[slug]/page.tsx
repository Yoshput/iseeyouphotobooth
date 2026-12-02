import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  MapPin,
  Phone,
  Clock,
  ExternalLink,
  MessageCircle,
  ArrowRight,
} from "lucide-react";
import { getPromoBySlug, getPublicPromos } from "@/lib/db/repository";
import {
  formatPromoPeriod,
  getCategoryLabel,
  formatBrandText,
  getPromoRetailStatus,
  getPromoRetailStatusLabel,
} from "@/lib/promo";
import {
  BRANCHES,
  branchWhatsappUrl,
  mapsDirectionsUrl,
} from "@/lib/branches";
import PromoMicrositeHeader from "@/components/promo/PromoMicrositeHeader";
import PromoMicrositeFooter from "@/components/promo/PromoMicrositeFooter";
import PromoGalleryCollage from "@/components/promo/PromoGalleryCollage";
import PromoCard from "@/components/promo/PromoCard";
import PromoDetailActionButtons from "@/components/promo/PromoDetailActionButtons";

export const dynamic = "force-dynamic";

interface PromoDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PromoDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const promo = await getPromoBySlug(slug);

  if (!promo && (slug.includes("novemblur") || slug.includes("november"))) {
    return {
      title: "Promo NOvemBLUR (Telah Berakhir) | Optik I See You",
      description:
        "Periode Promo NOvemBLUR di Optik I See You telah berakhir pada 20 November 2026.",
    };
  }

  if (!promo) {
    return {
      title: "Promo Tidak Ditemukan | Optik I See You",
    };
  }

  const title = `${promo.seoTitle || promo.title} | Promo Optik I See You`;
  const description =
    promo.seoDescription ||
    promo.excerpt ||
    "Informasi promo resmi Optik I See You Purwokerto, Wonosobo, Cilacap, dan Purbalingga.";
  const canonicalUrl = `https://promo.optikiseeyou.com/${promo.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "Optik I See You",
      locale: "id_ID",
      type: "article",
      images: promo.heroImageUrl
        ? [
            {
              url: promo.heroImageUrl,
              alt: promo.heroImageAlt || promo.title,
            },
          ]
        : [],
    },
  };
}

export default async function PromoDetailPage({
  params,
}: PromoDetailPageProps) {
  const { slug } = await params;
  let promo = await getPromoBySlug(slug);

  if (!promo && (slug.includes("novemblur") || slug.includes("november"))) {
    promo = {
      id: "promo-novemblur-isy-2026",
      slug: "promo-novemblur-isy",
      title: "Promo NOvemBLUR — Bebas Blur Setiap Hari",
      subtitle:
        "Diskon 15% Bawa Kacamata Lama | 10% Tanpa Kacamata Lama + Tambahan 5% Khusus Member",
      excerpt: "Promo mingguan NOvemBLUR telah berakhir pada 20 November 2026.",
      description:
        "Promo NOvemBLUR berlaku khusus pada periode 16 – 20 November 2026 dan saat ini telah berakhir.",
      category: "weekly",
      status: "published",
      startAt: "2026-11-16T00:00:00+07:00",
      endAt: "2026-11-20T23:59:59+07:00",
      heroImageUrl: "/PROMO/novemblur-isy-display.webp",
      heroImageAlt: "Promo NOvemBLUR Optik I See You",
      galleryImages: [],
      detailLayout: "image-left",
      collageLayout: "grid-2",
      termsAndConditions:
        "Periode promo telah berakhir pada 20 November 2026.",
      showOnHomepage: false,
      showInPopup: false,
      popupPriority: 0,
      sortOrder: 99,
      createdAt: "2026-11-16T00:00:00+07:00",
      updatedAt: "2026-11-20T23:59:59+07:00",
      createdBy: "Owner Optik I See You",
    };
  }

  if (!promo) {
    notFound();
  }

  const retailStatus = getPromoRetailStatus(promo);
  const statusLabel = getPromoRetailStatusLabel(retailStatus);
  const isExpired = retailStatus === "expired";

  const allActive = await getPublicPromos({ limit: 4 });
  const relatedPromos = allActive
    .filter((p) => p.id !== promo.id)
    .slice(0, 3);

  const period = formatPromoPeriod(promo.startAt, promo.endAt);
  const categoryLabel = getCategoryLabel(promo.category);

  const isUndian = promo.slug.includes("undian");

  const statusStyles =
    retailStatus === "active"
      ? "text-[#10432F] border-[#10432F]/25 bg-[#10432F]/5"
      : retailStatus === "ending-soon"
      ? "text-[#8A6732] border-[#C5A36B]/50 bg-[#C5A36B]/12"
      : "text-[#747B75] border-[#E3DED2] bg-[#F4F0E6]";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SpecialAnnouncement",
    name: promo.title,
    text: promo.excerpt || promo.description,
    datePosted: promo.createdAt,
    expires: promo.endAt || undefined,
    url: `https://promo.optikiseeyou.com/${promo.slug}`,
    category: promo.category,
    image: promo.heroImageUrl || undefined,
    publisher: {
      "@type": "Organization",
      name: "Optik I See You",
      url: "https://optikiseeyou.com",
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F0E6] text-[#202923] selection:bg-[#10432F] selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PromoMicrositeHeader showBackToAll={true} />

      {/* Expired Promo Banner */}
      {isExpired && (
        <div className="bg-white border-b border-[#E3DED2] py-3 px-4 text-center text-xs sm:text-sm font-medium text-[#202923] flex flex-wrap items-center justify-center gap-3">
          <span>
            Periode promo ini telah berakhir ({period}). Lihat penawaran aktif
            lainnya.
          </span>
          <Link
            href="/#daftar-promo"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#10432F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0B3527] transition-colors"
          >
            <span>Lihat Promo Aktif</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      )}

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14 sm:space-y-16">
        {/* ═══ SECTION 1: HERO CAMPAIGN SHOWCASE ═══ */}
        <section
          id="tentang"
          className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-14 items-center"
        >
          {/* Poster Visual (Original Ratio, Uncropped) */}
          <div className="md:col-span-5 flex justify-center">
            <div className="w-full max-w-[420px]">
              {promo.heroImageUrl ? (
                <Image
                  src={promo.heroImageUrl}
                  alt={promo.heroImageAlt || promo.title}
                  width={1200}
                  height={1500}
                  priority
                  sizes="(max-width: 768px) 100vw, 420px"
                  className={`w-full h-auto object-contain block ${
                    isExpired ? "grayscale-[30%] opacity-90" : ""
                  }`}
                />
              ) : (
                <div className="flex flex-col items-center justify-center rounded-md border border-[#E3DED2] bg-white text-[#747B75] py-20">
                  <span className="text-xs">Optik I See You</span>
                </div>
              )}
            </div>
          </div>

          {/* Editorial Narrative & Action */}
          <div className="md:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-block rounded-sm border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${statusStyles}`}
              >
                {statusLabel}
              </span>
              <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#747B75]">
                {categoryLabel}
              </span>
            </div>

            <div className="space-y-2.5">
              <h1
                className="text-3xl sm:text-4xl lg:text-[44px] font-semibold text-[#10432F] tracking-tight leading-[1.12]"
                style={{ fontFamily: "var(--font-editorial)" }}
              >
                {formatBrandText(promo.title)}
              </h1>
              {promo.subtitle && (
                <p className="text-base sm:text-lg font-medium text-[#202923]">
                  {formatBrandText(promo.subtitle)}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#747B75]">
              <Calendar className="h-4 w-4 text-[#10432F] shrink-0" />
              <span>
                Periode: <strong className="text-[#202923]">{period}</strong>
              </span>
            </div>

            <div className="text-sm sm:text-base text-[#747B75] leading-relaxed whitespace-pre-line">
              {promo.description || promo.excerpt}
            </div>

            {!isExpired && (
              <PromoDetailActionButtons
                promoTitle={promo.title}
                ctaLabel={promo.ctaLabel}
                ctaUrl={promo.ctaUrl}
              />
            )}
          </div>
        </section>

        {/* ═══ SECTION 2: MEKANISME ═══ */}
        <section
          id="mekanisme"
          className="space-y-6 pt-10 border-t border-[#E3DED2]"
        >
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C5A36B]">
              Mekanisme Promo
            </p>
            <h2
              className="text-2xl sm:text-3xl font-semibold text-[#10432F]"
              style={{ fontFamily: "var(--font-editorial)" }}
            >
              Cara Mengikuti Promo
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-md border border-[#E3DED2] bg-white p-6 space-y-2.5">
              <span
                className="text-2xl font-semibold text-[#C5A36B]"
                style={{ fontFamily: "var(--font-editorial)" }}
              >
                01
              </span>
              <h3 className="text-sm sm:text-base font-semibold text-[#202923]">
                Kunjungi Cabang Resmi
              </h3>
              <p className="text-xs sm:text-sm text-[#747B75] leading-relaxed">
                Datang langsung ke salah satu dari 4 cabang Optik I See You di
                Purwokerto, Purbalingga, Wonosobo, atau Cilacap.
              </p>
            </div>

            <div className="rounded-md border border-[#E3DED2] bg-white p-6 space-y-2.5">
              <span
                className="text-2xl font-semibold text-[#C5A36B]"
                style={{ fontFamily: "var(--font-editorial)" }}
              >
                02
              </span>
              <h3 className="text-sm sm:text-base font-semibold text-[#202923]">
                Periksa Mata &amp; Pilih Kacamata
              </h3>
              <p className="text-xs sm:text-sm text-[#747B75] leading-relaxed">
                Lakukan pemeriksaan mata komputerisasi gratis dan pilih frame
                atau lensa yang sesuai kebutuhan Anda.
              </p>
            </div>

            <div className="rounded-md border border-[#E3DED2] bg-white p-6 space-y-2.5">
              <span
                className="text-2xl font-semibold text-[#C5A36B]"
                style={{ fontFamily: "var(--font-editorial)" }}
              >
                03
              </span>
              <h3 className="text-sm sm:text-base font-semibold text-[#202923]">
                {isUndian ? "Dapatkan Kupon Undian" : "Klaim Promo di Kasir"}
              </h3>
              <p className="text-xs sm:text-sm text-[#747B75] leading-relaxed">
                {isUndian
                  ? "Setiap transaksi pembelian kacamata lengkap berhak mendapatkan kupon undian untuk diundi di akhir periode."
                  : "Penawaran promo langsung diterapkan saat penyelesaian transaksi di kasir cabang."}
              </p>
            </div>
          </div>
        </section>

        {/* ═══ SECTION 3: VISUAL GALLERY ═══ */}
        {promo.galleryImages && promo.galleryImages.length > 0 && (
          <section className="pt-10 border-t border-[#E3DED2]">
            <PromoGalleryCollage
              images={promo.galleryImages}
              layout={promo.collageLayout}
              title={promo.title}
            />
          </section>
        )}

        {/* ═══ SECTION 4: SYARAT & KETENTUAN ═══ */}
        {promo.termsAndConditions && (
          <section
            id="syarat"
            className="rounded-md border border-[#E3DED2] bg-white p-6 sm:p-8 space-y-3"
          >
            <div className="flex items-center gap-2 text-base font-semibold text-[#10432F]">
              <CheckCircle2 className="h-4 w-4 text-[#10432F] shrink-0" />
              <h2>Syarat dan Ketentuan Promo</h2>
            </div>
            <div className="text-xs sm:text-sm text-[#747B75] leading-relaxed whitespace-pre-line pl-6">
              {promo.termsAndConditions}
            </div>
          </section>
        )}

        {/* ═══ SECTION 5: LOKASI 4 CABANG RESMI ═══ */}
        <section
          id="cabang"
          className="space-y-6 pt-10 border-t border-[#E3DED2]"
        >
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C5A36B]">
              4 Cabang Resmi
            </p>
            <h2
              className="text-2xl sm:text-3xl font-semibold text-[#10432F]"
              style={{ fontFamily: "var(--font-editorial)" }}
            >
              Kunjungi Optik I See You Terdekat
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {BRANCHES.map((b) => (
              <div
                key={b.id}
                className="flex flex-col justify-between rounded-md border border-[#E3DED2] bg-white p-5 space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-[#202923] font-semibold text-sm">
                    <MapPin className="h-4 w-4 text-[#10432F] shrink-0" />
                    <span>Optik I See You {b.city}</span>
                  </div>
                  <p className="text-xs text-[#747B75] leading-relaxed">
                    {b.address}
                  </p>
                  <div className="space-y-1 text-xs text-[#202923]">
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
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#10432F] hover:underline"
                  >
                    <span>Petunjuk Lokasi</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                  <a
                    href={branchWhatsappUrl(
                      b,
                      `Halo Optik I See You cabang ${b.city}, saya ingin tanya tentang ${promo.title}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#747B75] hover:text-[#10432F]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>Chat</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ═══ SECTION 6: PROMO LAINNYA ═══ */}
        {relatedPromos.length > 0 && (
          <section className="pt-10 border-t border-[#E3DED2] space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2
                  className="text-2xl sm:text-3xl font-semibold text-[#10432F]"
                  style={{ fontFamily: "var(--font-editorial)" }}
                >
                  Promo Lainnya yang Sedang Berlangsung
                </h2>
                <p className="text-xs sm:text-sm text-[#747B75] mt-1">
                  Penawaran menarik lainnya di 4 cabang Optik I See You.
                </p>
              </div>

              <Link
                href="/#daftar-promo"
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#10432F] hover:underline"
              >
                <span>Semua Promo</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedPromos.map((rel) => (
                <PromoCard key={rel.id} promo={rel} />
              ))}
            </div>
          </section>
        )}
      </main>

      <PromoMicrositeFooter />
    </div>
  );
}
