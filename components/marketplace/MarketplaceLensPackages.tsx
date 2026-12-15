"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { LensOption } from "@/lib/marketplace/types";

interface MarketplaceLensPackagesProps {
  lensOptions: LensOption[];
}

export default function MarketplaceLensPackages({
  lensOptions,
}: MarketplaceLensPackagesProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const standardLenses = lensOptions.filter(
    (l) => l.id !== "lens-frame-only" && l.tier !== "premium"
  );
  const premiumLenses = lensOptions.filter((l) => l.tier === "premium");

  const renderLensCard = (lens: LensOption) => {
    const isExpanded = expandedId === lens.id;
    const isPremium = lens.tier === "premium";

    return (
      <div
        key={lens.id}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") {
            setExpandedId(lens.id);
          }
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") {
            setExpandedId((prev) => (prev === lens.id ? null : prev));
          }
        }}
        className={`rounded-2xl border p-4 shadow-2xs transition-all duration-200 ${
          isExpanded
            ? "border-[#104735] bg-white shadow-md"
            : isPremium
            ? "border-[#C5A36B]/50 bg-[#FAF7F0] hover:border-[#104735]/50"
            : "border-[#E6E3D9] bg-[#F7F4EC] hover:border-[#104735]/40"
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 min-w-0">
            {lens.brandLogoUrl && (
              <Image
                src={lens.brandLogoUrl}
                alt="HOYA"
                width={54}
                height={18}
                className="h-4 w-auto object-contain shrink-0"
              />
            )}
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide border truncate ${
                isPremium
                  ? "bg-[#104735] text-white border-[#104735]"
                  : "bg-white text-[#104735] border-[#E6E3D9]"
              }`}
            >
              {lens.badge || (isPremium ? "Premium • HOYA" : "Lensa Standar")}
            </span>
          </div>

          <span className="text-sm font-black text-[#104735] tabular-nums shrink-0">
            Rp {lens.price.toLocaleString("id-ID")}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-[#263B32] leading-snug">
            {lens.name}
          </h3>

          <button
            type="button"
            onClick={() => toggleExpand(lens.id)}
            aria-expanded={isExpanded}
            className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#104735] border border-[#E6E3D9] hover:bg-stone-50 transition cursor-pointer active:scale-95 touch-manipulation"
          >
            <span className="sm:hidden">{isExpanded ? "Tutup" : "Detail"}</span>
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {isExpanded && (
          <div className="mt-3 pt-3 border-t border-[#E6E3D9] space-y-2.5 animate-in fade-in slide-in-from-top-1 duration-150">
            <p className="text-xs text-[#68746D] leading-relaxed">
              {lens.description}
            </p>
            {lens.features && lens.features.length > 0 && (
              <ul className="space-y-1.5 text-xs text-[#263B32]">
                {lens.features.map((feat, fIdx) => (
                  <li key={fIdx} className="flex items-start gap-2">
                    <Check className="h-3.5 w-3.5 text-[#167B48] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Lensa Standar */}
      {standardLenses.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-[#104735]">
              Lensa Standar (Normal s/d Minus &amp; Silinder)
            </h3>
            <span className="hidden sm:inline text-[11px] text-[#68746D]">
              Arahkan kursor untuk melihat rincian harga
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 items-start">
            {standardLenses.map(renderLensCard)}
          </div>
        </div>
      )}

      {/* Lensa Premium HOYA */}
      {premiumLenses.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Image
                src="/marketplace/hoya-logo.svg"
                alt="HOYA"
                width={72}
                height={24}
                className="h-5 w-auto object-contain"
              />
              <h3 className="text-sm sm:text-base font-extrabold uppercase tracking-wider text-[#104735]">
                Lensa Premium — HOYA
              </h3>
            </div>
            <span className="hidden sm:inline text-[11px] text-[#68746D]">
              Urut termurah ke termahal
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 items-start">
            {premiumLenses.map(renderLensCard)}
          </div>
        </div>
      )}
    </div>
  );
}
