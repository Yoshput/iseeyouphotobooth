"use client";

import { useState } from "react";
import Link from "next/link";
import { Glasses, SlidersHorizontal, X, ArrowRight } from "lucide-react";

const SHAPE_FILTERS = [
  { name: "Semua Bentuk", shape: "all" },
  { name: "Cat-Eye", shape: "Cat-Eye" },
  { name: "Square", shape: "Square" },
  { name: "Round", shape: "Round" },
  { name: "Oval", shape: "Oval" },
  { name: "Browline", shape: "Browline" },
];

export default function MarketplaceShapeFilter() {
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {SHAPE_FILTERS.map((cat) => (
            <Link
              key={cat.shape}
              href={`/marketplace/katalog?shape=${cat.shape}`}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-[#E6E3D9] bg-white px-3.5 py-2 text-xs font-bold text-[#263B32] hover:border-[#104735] hover:bg-[#104735] hover:text-white transition-all active:scale-95 touch-manipulation shadow-2xs"
            >
              <Glasses className="h-3.5 w-3.5 shrink-0" />
              <span>{cat.name}</span>
            </Link>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setIsPopupOpen(true)}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#104735] px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#167B48] transition-all active:scale-95 cursor-pointer touch-manipulation"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Filter Bentuk</span>
        </button>
      </div>

      {isPopupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-sm rounded-3xl border border-[#E6E3D9] bg-white p-5 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-sm font-extrabold text-[#104735]">
                Pilih Bentuk Frame
              </h3>
              <button
                type="button"
                onClick={() => setIsPopupOpen(false)}
                className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {SHAPE_FILTERS.map((cat) => (
                <Link
                  key={cat.shape}
                  href={`/marketplace/katalog?shape=${cat.shape}`}
                  onClick={() => setIsPopupOpen(false)}
                  className="flex items-center justify-between rounded-2xl border border-[#E6E3D9] bg-[#F7F4EC] px-3.5 py-3 text-xs font-bold text-[#104735] hover:bg-[#104735] hover:text-white transition-all active:scale-95"
                >
                  <span>{cat.name}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
