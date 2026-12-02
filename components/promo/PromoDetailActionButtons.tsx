"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircle, ArrowRight, ExternalLink } from "lucide-react";
import BranchWhatsAppModal from "@/components/ui/BranchWhatsAppModal";
import { Branch } from "@/lib/branches";

interface PromoDetailActionButtonsProps {
  promoTitle: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

export default function PromoDetailActionButtons({
  promoTitle,
  ctaLabel,
  ctaUrl,
}: PromoDetailActionButtonsProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const isExternalNonWa =
    Boolean(ctaUrl) &&
    !ctaUrl?.includes("wa.me") &&
    !ctaUrl?.includes("whatsapp.com") &&
    !ctaUrl?.startsWith("#");

  const getCustomMessage = (branch: Branch) => {
    return `Halo Optik I See You cabang ${branch.city}, saya mau klaim ${promoTitle}. Mohon info syarat dan ketentuannya ya!`;
  };

  return (
    <>
      <div className="pt-3 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
        {isExternalNonWa && ctaUrl ? (
          <a
            href={ctaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-[#10432F] hover:bg-[#0B3527] py-3.5 px-6 text-xs sm:text-sm font-semibold tracking-wide text-white transition-colors"
          >
            <span>{ctaLabel || "Klaim Promo di Cabang"}</span>
            <ExternalLink className="h-4 w-4 shrink-0" />
          </a>
        ) : (
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-[#10432F] hover:bg-[#0B3527] py-3.5 px-6 text-xs sm:text-sm font-semibold tracking-wide text-white transition-colors cursor-pointer"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span>{ctaLabel || "Ikuti Promo di Cabang"}</span>
          </button>
        )}

        <Link
          href="/#daftar-promo"
          className="inline-flex items-center justify-center gap-2 rounded-md border border-[#E3DED2] bg-white hover:border-[#10432F] px-5 py-3.5 text-xs sm:text-sm font-semibold text-[#10432F] transition-colors"
        >
          <span>Lihat Promo Lainnya</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </Link>
      </div>

      <BranchWhatsAppModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Pilih WhatsApp Cabang Terdekat"
        description={`Silakan hubungi admin cabang kota Anda untuk klaim ${promoTitle}:`}
        customMessage={getCustomMessage}
      />
    </>
  );
}
