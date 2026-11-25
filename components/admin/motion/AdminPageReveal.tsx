"use client";

import React, { useEffect, useRef, memo } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";

// Memoized to prevent re-renders from parent prop changes unrelated to pathname
const AdminPageReveal = memo(function AdminPageReveal({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement>(null);
  // Track if this is the very first mount — skip animation on initial render
  const isFirstMountRef = useRef(true);

  useEffect(() => {
    // On first mount: set visible immediately, no animation needed
    // (content was already rendered by SSR/loading.tsx)
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      if (containerRef.current) {
        gsap.set(containerRef.current, { opacity: 1, clearProps: "transform" });
      }
      return;
    }

    if (!containerRef.current) return;

    // Respect prefers-reduced-motion — instant reveal, no spatial movement
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      gsap.set(containerRef.current, { opacity: 1, clearProps: "all" });
      return;
    }

    // Scoped GSAP context — auto-cleans all tweens when context is reverted
    // iOS-style elastic spring momentum entrance on tab / page navigation
    const ctx = gsap.context(() => {
      gsap.fromTo(
        containerRef.current,
        { opacity: 0, y: 12, scale: 0.988 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.32,
          ease: "back.out(1.18)",
          onComplete: () => {
            // CRITICAL: clear transform on finish so position:sticky works natively
            // and fixed portals / modals are not entrapped in a containing block
            if (containerRef.current) {
              gsap.set(containerRef.current, { clearProps: "transform" });
            }
          },
        }
      );
    }, containerRef);

    // Cleanup: kill tweens before next navigation fires
    return () => {
      ctx.revert();
    };
    // NOTE: We intentionally depend only on pathname.
    // The component is keyed by pathname in parent, so this
    // effect runs once per page mount — correct behavior.
  }, [pathname]);

  return (
    <div
      ref={containerRef}
      data-admin-page={pathname}
      // Start invisible to prevent flash before GSAP kicks in
      style={{ opacity: 0 }}
      className="flex-1 flex flex-col min-h-0 w-full"
    >
      {children}
    </div>
  );
});

export default AdminPageReveal;
