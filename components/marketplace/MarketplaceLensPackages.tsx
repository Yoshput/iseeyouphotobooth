"use client";

import { useState } from "react";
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

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {lensOptions.map((lens) => {
        const isExpanded = expandedId === lens.id;
        return (
          <div
            key={lens.id}
            className="rounded-2xl border border-[#E6E3D9] bg-[#F7F4EC] p-4 shadow-2xs hover:border-[#104735]/40 transition-all"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#104735] border border-[#E6E3D9]">
                {lens.badge || "Pilihan Lensa"}
              </span>
              <span className="text-sm font-black text-[#104735] tabular-nums">
                +Rp {lens.price.toLocaleString("id-ID")}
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
                <span>{isExpanded ? "Tutup" : "Detail"}</span>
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
                      <li key={fIdx} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#167B48] shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
