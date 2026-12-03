"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { X, Tag } from "lucide-react";
import { PromoItem, PromoPopupSettings } from "@/lib/db/types";
import { getPromoSubdomainUrl, formatBrandText } from "@/lib/promo";

const SESSION_STORAGE_KEY = "isy_featured_promo_dismissed";
const LOCAL_STORAGE_KEY = "isy_featured_promo_dismissed_at";

export default function FeaturedPromoPopup() {
  const [promo, setPromo] = useState<PromoItem | null>(null);
  const [settings, setSettings] = useState<PromoPopupSettings | null>(null);
  const [isRendered, setIsRendered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [hasDismissed, setHasDismissed] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const scrollCleanupRef = useRef<(() => void) | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let isMounted = true;

    // Fast-path synchronous check: do not fetch if user already dismissed in this session/day
    try {
      if (sessionStorage.getItem(SESSION_STORAGE_KEY) === "true") {
        return;
      }
      const lastDismissedAt = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (lastDismissedAt) {
        const dismissedTime = parseInt(lastDismissedAt, 10);
        const oneDayMs = 24 * 60 * 60 * 1000;
        if (Date.now() - dismissedTime < oneDayMs) {
          return;
        }
      }
    } catch {}

    async function checkAndFetchPopup() {
      try {
        const res = await fetch("/api/promos/popup");
        if (!res.ok) return;

        const json = await res.json();
        if (!isMounted || !json.success || !json.data) return;

        const { promo: candidatePromo, settings: currentSettings } = json.data;

        if (!currentSettings || !currentSettings.enabled || !candidatePromo) {
          return;
        }

        // Secondary check based on frequency config
        const freq = currentSettings.frequency || "once-per-session";
        if (freq === "once-per-session") {
          try {
            if (sessionStorage.getItem(SESSION_STORAGE_KEY) === "true") return;
          } catch {}
        } else if (freq === "once-per-day") {
          try {
            const lastDismissedAt = localStorage.getItem(LOCAL_STORAGE_KEY);
            if (lastDismissedAt) {
              const dismissedTime = parseInt(lastDismissedAt, 10);
              if (Date.now() - dismissedTime < 24 * 60 * 60 * 1000) return;
            }
          } catch {}
        }

        setPromo(candidatePromo);
        setSettings(currentSettings);

        // Require at least 30 seconds on page AND user scroll before showing popup
        const MIN_DELAY_MS = 30000;
        const delay = Math.max(currentSettings.delayMs ?? MIN_DELAY_MS, MIN_DELAY_MS);

        let hasElapsed = false;
        let hasScrolled = typeof window !== "undefined" && window.scrollY >= 80;
        let hasTriggered = false;

        const tryShowPopup = () => {
          if (!isMounted || hasTriggered || !hasElapsed || !hasScrolled) return;
          hasTriggered = true;
          window.removeEventListener("scroll", onScroll);
          setIsRendered(true);
          // Frame-synced trigger for smooth CSS entrance animation
          animFrameRef.current = requestAnimationFrame(() => {
            animFrameRef.current = requestAnimationFrame(() => {
              setIsVisible(true);
            });
          });
        };

        const onScroll = () => {
          if (window.scrollY >= 80) {
            hasScrolled = true;
            tryShowPopup();
          }
        };

        window.addEventListener("scroll", onScroll, { passive: true });
        scrollCleanupRef.current = () => {
          window.removeEventListener("scroll", onScroll);
        };

        timerRef.current = setTimeout(() => {
          hasElapsed = true;
          tryShowPopup();
        }, delay);
      } catch (err) {
        console.warn("Featured promo popup check skipped:", err);
      }
    }

    checkAndFetchPopup();

    return () => {
      isMounted = false;
      if (timerRef.current) clearTimeout(timerRef.current);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (scrollCleanupRef.current) scrollCleanupRef.current();
    };
  }, []);

  // Keyboard navigation: Escape key closes modal
  useEffect(() => {
    if (!isRendered || !isVisible) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    // Focus close button on open
    setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 120);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isRendered, isVisible]);

  const handleClose = () => {
    // 1. Play smooth exit animation (scale down & fade out)
    setIsVisible(false);

    // 2. Unmount after transition finishes
    setTimeout(() => {
      setIsRendered(false);
      setHasDismissed(true);
    }, 250);

    if (settings) {
      const freq = settings.frequency || "once-per-session";
      try {
        if (freq === "once-per-session") {
          sessionStorage.setItem(SESSION_STORAGE_KEY, "true");
        } else if (freq === "once-per-day") {
          localStorage.setItem(LOCAL_STORAGE_KEY, Date.now().toString());
        }
      } catch {}
    }
  };

  if (!isRendered || !promo || hasDismissed) {
    return null;
  }

  const isImageRight = settings?.layout === "image-right";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="featured-promo-popup-title"
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 lg:p-8 bg-black/75 backdrop-blur-xs transition-opacity duration-300 ease-out ${
        isVisible ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      onClick={(e) => {
        // Close on backdrop click
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        style={{
          transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
        }}
        className={`relative w-full max-w-lg sm:max-w-4xl lg:max-w-5xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden transform transition-all duration-350 ${
          isVisible
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-92 translate-y-6"
        }`}
      >
        {/* Optik Melawai Style Crisp Circular Close Button */}
        <button
          ref={closeButtonRef}
          type="button"
          onClick={handleClose}
          aria-label="Tutup jendela promo"
          className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 z-30 flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white text-slate-800 hover:bg-slate-100 hover:text-black transition-all shadow-lg border border-slate-200/80 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#124734]"
        >
          <X className="h-4 w-4 sm:h-5 sm:w-5 stroke-[2.5]" />
        </button>

        {/* 2-Column Grand Editorial Spread (Inspired by Optik Melawai) */}
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch min-h-[420px] sm:min-h-[480px] lg:min-h-[520px]">
          {/* Poster Visual Column (Full 100% Uncropped with Ambient Blurred Space) */}
          <div
            className={`relative aspect-[4/3] sm:aspect-[4/5] md:aspect-auto md:col-span-7 w-full h-full min-h-[300px] sm:min-h-[440px] lg:min-h-[520px] bg-[#FAF8F5] overflow-hidden flex items-center justify-center ${
              isImageRight ? "md:order-2" : "md:order-1"
            } order-1`}
          >
            {promo.heroImageUrl ? (
              <a
                href={getPromoSubdomainUrl(promo.slug)}
                onClick={handleClose}
                className="relative w-full h-full flex items-center justify-center group cursor-pointer"
                title={`Lihat detail ${promo.title}`}
              >
                {/* Layer 1: Atmospheric Blurred Aura of the Poster (Fills Margins with Rich Ambient Tone) */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
                  <Image
                    src={promo.heroImageUrl}
                    alt=""
                    fill
                    aria-hidden="true"
                    sizes="(max-width: 768px) 100vw, 600px"
                    className="object-cover object-center scale-125 blur-2xl opacity-40 brightness-95"
                  />
                  {/* Subtle warm wash over the blur */}
                  <div className="absolute inset-0 bg-[#FAF8F5]/40 backdrop-blur-[2px]" />
                </div>

                {/* Layer 2: 100% Full Uncropped Hero Poster */}
                <div className="relative z-10 w-full h-full flex items-center justify-center p-3.5 sm:p-5 lg:p-7">
                  <div className="relative w-full h-full">
                    <Image
                      src={promo.heroImageUrl}
                      alt={promo.heroImageAlt || promo.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 600px"
                      className="object-contain object-center drop-shadow-2xl transition-transform duration-500 group-hover:scale-[1.015]"
                      priority
                    />
                  </div>
                </div>
              </a>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-300">
                <Tag className="h-12 w-12 stroke-[1.5]" />
                <span className="text-xs mt-2 font-medium">Optik I See You</span>
              </div>
            )}
          </div>

          {/* Right Column: Editorial Narrative & Bold Action */}
          <div
            className={`md:col-span-5 p-6 sm:p-8 lg:p-12 flex flex-col justify-center bg-white z-10 ${
              isImageRight ? "md:order-1" : "md:order-2"
            } order-2`}
          >
            <div className="space-y-3 sm:space-y-4">
              {/* Brand Eyebrow Tag (Unified & Prominent at Beginning) */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] sm:text-xs font-black uppercase tracking-[0.16em] text-[#124734] bg-[#124734]/8 px-2.5 py-1 rounded-md whitespace-nowrap">
                  Optik I See You
                </span>
              </div>

              {/* Campaign Title */}
              <h2
                id="featured-promo-popup-title"
                className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#124734] leading-tight tracking-tight"
              >
                {formatBrandText(promo.title)}
              </h2>

              {/* Campaign Excerpt / Description */}
              <p className="text-xs sm:text-sm lg:text-base text-slate-600 leading-relaxed font-normal">
                {formatBrandText(promo.excerpt || promo.description)}
              </p>

              {/* Bold CTA Button (Optik Melawai Style) */}
              <div className="pt-2 sm:pt-4">
                <a
                  href={getPromoSubdomainUrl(promo.slug)}
                  onClick={handleClose}
                  className="inline-flex items-center justify-center rounded-xl bg-[#124734] hover:bg-[#0B3B2A] text-white py-3.5 px-8 text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-all shadow-md hover:shadow-lg active:scale-98 text-center"
                >
                  <span>SELENGKAPNYA</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
