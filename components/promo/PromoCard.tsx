import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Tag } from "lucide-react";
import { PromoItem } from "@/lib/db/types";
import {
  formatPromoPeriod,
  getCategoryLabel,
  getPromoRetailStatus,
  getPromoRetailStatusLabel,
  formatBrandText,
} from "@/lib/promo";

interface PromoCardProps {
  promo: PromoItem;
  featured?: boolean;
}

export default function PromoCard({ promo, featured = false }: PromoCardProps) {
  const period = formatPromoPeriod(promo.startAt, promo.endAt);
  const categoryLabel = getCategoryLabel(promo.category);
  const retailStatus = getPromoRetailStatus(promo);
  const statusLabel = getPromoRetailStatusLabel(retailStatus);
  const isExpired = retailStatus === "expired";

  const statusStyles =
    retailStatus === "active"
      ? "text-[#10432F] border-[#10432F]/25 bg-[#10432F]/5"
      : retailStatus === "ending-soon"
      ? "text-[#8A6732] border-[#C5A36B]/50 bg-[#C5A36B]/12"
      : "text-[#747B75] border-[#E3DED2] bg-[#F4F0E6]";

  return (
    <article
      className={`group flex flex-col justify-between rounded-lg border border-[#E3DED2] bg-white overflow-hidden transition-colors duration-200 hover:border-[#10432F]/50 ${
        featured ? "md:col-span-2" : ""
      }`}
    >
      <div>
        {/* Poster / Thumbnail (Original 4:5 Ratio, No Cropping) */}
        <Link
          href={`/${promo.slug}`}
          className="block relative aspect-[4/5] w-full overflow-hidden bg-[#F4F0E6]/60 border-b border-[#E3DED2]"
        >
          {promo.heroImageUrl ? (
            <Image
              src={promo.heroImageUrl}
              alt={promo.heroImageAlt || promo.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className={`object-contain p-3 transition-transform duration-300 group-hover:scale-[1.02] ${
                isExpired ? "grayscale-[35%] opacity-85" : ""
              }`}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-[#747B75]">
              <Tag className="h-7 w-7 stroke-[1.5]" />
              <span className="text-xs mt-1.5">Optik I See You</span>
            </div>
          )}
        </Link>

        {/* Content Details */}
        <div className="p-5 sm:p-6 space-y-3">
          {/* Status & Category Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-block rounded-sm border px-2 py-0.5 text-[11px] font-semibold tracking-wide ${statusStyles}`}
            >
              {statusLabel}
            </span>
            <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#747B75]">
              {categoryLabel}
            </span>
          </div>

          {/* Period */}
          <p className="text-xs font-medium text-[#747B75]">{period}</p>

          {/* Title */}
          <h3
            className="text-xl font-semibold text-[#202923] group-hover:text-[#10432F] transition-colors leading-snug line-clamp-2"
            style={{ fontFamily: "var(--font-editorial)" }}
          >
            <Link href={`/${promo.slug}`}>{formatBrandText(promo.title)}</Link>
          </h3>

          {/* Excerpt */}
          <p className="text-xs sm:text-[13px] text-[#747B75] leading-relaxed line-clamp-3">
            {promo.excerpt || promo.description}
          </p>
        </div>
      </div>

      {/* Card Footer / CTA */}
      <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1">
        <Link
          href={`/${promo.slug}`}
          className={`w-full inline-flex items-center justify-between rounded-md border px-4 py-2.5 text-xs font-semibold transition-colors ${
            isExpired
              ? "border-[#E3DED2] bg-[#F4F0E6]/60 text-[#747B75] hover:text-[#202923] hover:border-[#747B75]"
              : "border-[#10432F] bg-white text-[#10432F] group-hover:bg-[#10432F] group-hover:text-white"
          }`}
        >
          <span>{isExpired ? "Lihat Arsip Promo" : "Lihat Detail"}</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
