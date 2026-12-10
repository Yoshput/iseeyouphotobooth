"use client";

/**
 * Countdown.tsx · Configurable 3–2–1 countdown with optional female voice audio
 */

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { speakCountdownNumber } from "@/lib/soundEffects";

interface CountdownProps {
  /** Duration per digit in seconds (default 1 s) */
  duration?: number;
  /** Starting number for the countdown (default 3) */
  from?: number;
  /** Whether audio voice countdown is enabled */
  soundEnabled?: boolean;
  onComplete: () => void;
}

export default function Countdown({
  duration = 1,
  from = 3,
  soundEnabled = true,
  onComplete,
}: CountdownProps) {
  const digitRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const el = digitRef.current;
    const ring = progressRef.current;
    if (!el) return;

    const holdTime = Math.max(duration - 0.42, 0.25); // visible hold per digit
    const digits = Array.from({ length: from }, (_, i) => from - i); // [from, from-1, ..., 1]

    const tl = gsap.timeline({ onComplete: () => onCompleteRef.current() });

    // Progress ring animation
    if (ring) {
      gsap.fromTo(
        ring,
        { "--progress": "0%" },
        { "--progress": "100%", duration: from * duration, ease: "none" }
      );
    }

    digits.forEach((n) => {
      tl.call(() => {
        el.textContent = String(n);
        speakCountdownNumber(n, soundEnabled);
      })
        .fromTo(
          el,
          { scale: 1.18, opacity: 0, force3D: true },
          { scale: 1, opacity: 1, duration: 0.24, ease: "power2.out", force3D: true }
        )
        .to(el, {
          scale: 0.94,
          opacity: 0,
          duration: 0.18,
          ease: "power1.inOut",
          delay: holdTime,
          force3D: true,
        });
    });

    return () => {
      tl.kill();
    };
  }, [duration, from, soundEnabled]);

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
      {/* Lightweight GPU-friendly countdown ring (no backdrop-blur over live video) */}
      <div className="relative flex h-32 w-32 sm:h-36 sm:w-36 items-center justify-center">
        {/* Soft outer ring */}
        <div className="absolute inset-0 rounded-full border-2 border-isy-green-bright/40 bg-isy-green-bright/10" />
        {/* Crisp white card */}
        <div className="relative flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-full bg-white/95 shadow-xl ring-4 ring-isy-green-bright/30">
          <span
            ref={digitRef}
            aria-live="assertive"
            className="select-none will-change-transform font-sans text-6xl sm:text-7xl font-black tabular-nums text-isy-green-deep"
          />
        </div>
        {/* Small status label at bottom */}
        <div
          ref={progressRef}
          className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-isy-green-deep/90 px-3 py-0.5 text-[11px] font-bold text-white shadow-sm"
        >
          Bersiap…
        </div>
      </div>
    </div>
  );
}
