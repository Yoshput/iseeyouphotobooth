"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  sendAnalyticsEvent,
  getOrCreateVisitorId,
  getOrCreateSessionId,
  LAST_ACTIVE_KEY,
} from "@/lib/analytics/tracker";

function AnalyticsTrackerInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedPath = useRef<string | null>(null);
  const reachedMilestones = useRef<Set<number>>(new Set());
  const activeTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isTabActiveRef = useRef<boolean>(true);

  // 1. Page View Tracking with Deduplication
  useEffect(() => {
    const fullPath = searchParams?.toString()
      ? `${pathname}?${searchParams.toString()}`
      : pathname;

    if (lastTrackedPath.current === fullPath) return;
    lastTrackedPath.current = fullPath;

    // Reset scroll milestones for new page
    reachedMilestones.current.clear();

    // Ensure session is initialized
    getOrCreateVisitorId();
    getOrCreateSessionId();

    sendAnalyticsEvent({
      eventName: "page_view",
      pagePath: pathname,
      metadata: {
        queryString: searchParams?.toString() || "",
        referrer: typeof document !== "undefined" ? document.referrer : "",
      },
    });
  }, [pathname, searchParams]);

  // 2. Active Engagement Heartbeat (30s interval, pauses when hidden)
  useEffect(() => {
    const handleVisibilityChange = () => {
      isTabActiveRef.current = document.visibilityState === "visible";
      if (isTabActiveRef.current) {
        try {
          localStorage.setItem(LAST_ACTIVE_KEY, Date.now().toString());
        } catch {}
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", () => {
      isTabActiveRef.current = true;
    });
    window.addEventListener("blur", () => {
      isTabActiveRef.current = false;
    });

    // Start 2-minute heartbeat interval (reduces serverless CPU load while keeping active session tracking)
    activeTimerRef.current = setInterval(() => {
      if (isTabActiveRef.current) {
        try {
          localStorage.setItem(LAST_ACTIVE_KEY, Date.now().toString());
        } catch {}

        sendAnalyticsEvent({
          eventName: "heartbeat",
          pagePath: pathname,
          metadata: {
            activeSeconds: 120,
          },
        });
      }
    }, 120000);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (activeTimerRef.current) clearInterval(activeTimerRef.current);
    };
  }, [pathname]);

  // 3. Scroll Depth Milestones (25%, 50%, 75%, 90%, 100%)
  useEffect(() => {
    let ticking = false;

    const checkScrollDepth = () => {
      if (typeof window === "undefined" || !document.documentElement) return;

      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const windowHeight = window.innerHeight;
      const docHeight = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight,
        document.body.offsetHeight,
        document.documentElement.offsetHeight,
        document.body.clientHeight,
        document.documentElement.clientHeight
      );

      const scrollableDist = docHeight - windowHeight;
      if (scrollableDist <= 0) return;

      const currentPct = Math.min(
        100,
        Math.round(((scrollTop + windowHeight) / docHeight) * 100)
      );

      const milestones: Array<25 | 50 | 75 | 90 | 100> = [25, 50, 75, 90, 100];
      for (const m of milestones) {
        if (currentPct >= m && !reachedMilestones.current.has(m)) {
          reachedMilestones.current.add(m);
          sendAnalyticsEvent({
            eventName: "scroll_milestone",
            pagePath: pathname,
            scrollDepth: m,
          });
        }
      }

      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(checkScrollDepth);
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    checkScrollDepth();

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  // 4. Section View Observer (IntersectionObserver)
  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) return;

    const observedSections = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.4) {
            const target = entry.target as HTMLElement;
            const sectionId =
              target.getAttribute("data-analytics-section") ||
              target.id ||
              target.tagName.toLowerCase();

            if (sectionId && !observedSections.has(sectionId)) {
              observedSections.add(sectionId);
              sendAnalyticsEvent({
                eventName: "section_view",
                pagePath: pathname,
                sectionId,
              });
            }
          }
        });
      },
      { threshold: [0.4] }
    );

    const elements = document.querySelectorAll(
      "[data-analytics-section], section[id], main > div[id]"
    );
    elements.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, [pathname]);

  // 5. Global Delegated Click Tracking via data-analytics-id
  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const trackableEl = target.closest(
        "[data-analytics-id], a, button, [role='button'], input[type='submit']"
      ) as HTMLElement | null;

      if (!trackableEl) return;

      const tagName = trackableEl.tagName.toLowerCase();
      if (
        tagName === "input" &&
        ["password", "text", "email", "tel", "search"].includes(
          (trackableEl as HTMLInputElement).type
        )
      ) {
        return;
      }
      if (tagName === "textarea") return;

      const elementId =
        trackableEl.getAttribute("data-analytics-id") ||
        trackableEl.id ||
        trackableEl.getAttribute("aria-label") ||
        (tagName === "a" ? (trackableEl as HTMLAnchorElement).pathname : null) ||
        (trackableEl.innerText ? trackableEl.innerText.trim().slice(0, 30) : null) ||
        "interactive-element";

      const sectionEl = trackableEl.closest("[data-analytics-section], section[id]");
      const sectionId = sectionEl
        ? sectionEl.getAttribute("data-analytics-section") || sectionEl.id
        : undefined;

      let elementText = trackableEl.innerText ? trackableEl.innerText.trim() : "";
      if (elementText.length > 40) {
        elementText = elementText.substring(0, 40) + "...";
      }

      let eventName = "click";
      if (elementId.includes("whatsapp") || elementId.includes("wa-")) {
        eventName = "whatsapp_click";
      } else if (elementId.includes("booking") || elementId.includes("antrian")) {
        eventName = "booking_click";
      } else if (elementId.includes("tryon") || elementId.includes("try-on")) {
        eventName = "tryon_click";
      } else if (elementId.includes("photobooth")) {
        eventName = "photobooth_click";
      }

      sendAnalyticsEvent({
        eventName,
        pagePath: pathname,
        elementId,
        elementText: elementText || undefined,
        sectionId,
      });
    };

    document.addEventListener("click", handleDocumentClick, { capture: true, passive: true });
    return () => {
      document.removeEventListener("click", handleDocumentClick, { capture: true });
    };
  }, [pathname]);

  return null;
}

export default function AnalyticsTracker() {
  return (
    <Suspense fallback={null}>
      <AnalyticsTrackerInner />
    </Suspense>
  );
}
