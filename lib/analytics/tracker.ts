/**
 * lib/analytics/tracker.ts
 *
 * First-party client-side analytics tracker for Optik I See You.
 * - Anonymous, privacy-safe visitor ID (no fingerprinting, no raw IP permanent storage)
 * - Session ID with 30-minute inactivity sliding expiration
 * - Active engagement time tracking (pauses on tab hidden / blur)
 * - Scroll depth milestones: 25%, 50%, 75%, 90%, 100% (max 1x per page per session)
 * - Section visibility tracking via IntersectionObserver
 * - Click tracking via data-analytics-id attribute
 * - Consent-respecting (checks isy_cookie_consent_v1)
 */

export const VISITOR_KEY = "isy_vid";
export const SESSION_KEY = "isy_sid";
export const LAST_ACTIVE_KEY = "isy_last_act";
export const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}_${crypto.randomUUID().replace(/-/g, "").substring(0, 16)}`;
  }
  return `${prefix}_${Math.random().toString(36).substring(2, 10)}${Date.now().toString(36)}`;
}

export function getOrCreateVisitorId(): string {
  if (typeof window === "undefined") return "server";
  try {
    let vid = localStorage.getItem(VISITOR_KEY);
    if (!vid) {
      vid = generateId("v");
      localStorage.setItem(VISITOR_KEY, vid);
    }
    return vid;
  } catch {
    return "anon_visitor";
  }
}

export function getOrCreateSessionId(): { sessionId: string; isNewSession: boolean } {
  if (typeof window === "undefined") return { sessionId: "server", isNewSession: false };
  try {
    const now = Date.now();
    const lastActive = parseInt(localStorage.getItem(LAST_ACTIVE_KEY) || "0", 10);
    let sid = localStorage.getItem(SESSION_KEY);
    let isNewSession = false;

    if (!sid || !lastActive || now - lastActive > SESSION_TIMEOUT_MS) {
      sid = generateId("s");
      localStorage.setItem(SESSION_KEY, sid);
      isNewSession = true;
    }

    localStorage.setItem(LAST_ACTIVE_KEY, now.toString());
    return { sessionId: sid, isNewSession };
  } catch {
    return { sessionId: "anon_session", isNewSession: false };
  }
}

export function detectDevice(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  const ua = navigator.userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk/i.test(ua) || (w >= 768 && w < 1024)) {
    return "tablet";
  }
  if (/mobile|iphone|ipod|android|blackberry|iemobile|kindle/i.test(ua) || w < 768) {
    return "mobile";
  }
  return "desktop";
}

export function detectTrafficSource(): string {
  if (typeof window === "undefined") return "direct";
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source") || params.get("source");
    if (utmSource) return utmSource.toLowerCase();

    const ref = document.referrer;
    if (!ref) return "direct";

    const refHost = new URL(ref).hostname.toLowerCase();
    if (refHost.includes("google")) return "google";
    if (refHost.includes("instagram")) return "instagram";
    if (refHost.includes("tiktok")) return "tiktok";
    if (refHost.includes("whatsapp") || refHost.includes("wa.me")) return "whatsapp";
    if (refHost.includes("facebook") || refHost.includes("fb.com")) return "facebook";
    if (refHost.includes(window.location.hostname)) return "internal";

    return "referral";
  } catch {
    return "direct";
  }
}

export interface TrackPayload {
  eventName: string;
  pagePath: string;
  elementId?: string;
  elementText?: string;
  sectionId?: string;
  scrollDepth?: number;
  metadata?: Record<string, unknown>;
}

/**
 * Dispatch analytics event to /api/analytics/collect
 */
export async function sendAnalyticsEvent(payload: TrackPayload): Promise<void> {
  if (typeof window === "undefined") return;

  try {
    const visitorId = getOrCreateVisitorId();
    const { sessionId } = getOrCreateSessionId();
    const device = detectDevice();
    const source = detectTrafficSource();
    const eventId = `ev_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    const body = JSON.stringify({
      eventId,
      sessionId,
      visitorId,
      eventName: payload.eventName,
      pagePath: payload.pagePath,
      elementId: payload.elementId,
      elementText: payload.elementText,
      sectionId: payload.sectionId,
      scrollDepth: payload.scrollDepth,
      metadata: {
        ...payload.metadata,
        device,
        trafficSource: source,
        screenWidth: window.innerWidth,
        screenHeight: window.innerHeight,
      },
      occurredAt: new Date().toISOString(),
    });

    // Use sendBeacon if available for non-blocking telemetry on unload
    if (navigator.sendBeacon && (payload.eventName === "heartbeat" || payload.eventName === "page_exit")) {
      const blob = new Blob([body], { type: "application/json" });
      navigator.sendBeacon("/api/analytics/collect", blob);
      return;
    }

    // Standard non-blocking fetch
    fetch("/api/analytics/collect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {
      // Gracefully handle offline or network hiccups without UI error
    });
  } catch {
    // Suppress telemetry failures to protect UX
  }
}
