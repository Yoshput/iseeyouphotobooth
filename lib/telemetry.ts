/**
 * lib/telemetry.ts
 *
 * Client-side Telemetry Dispatcher for Optik I See You.
 * Connects directly to first-party collector (/api/analytics/collect),
 * local R2 storage (/api/track), and IMI (iseeyou-marketing-intelligence.vercel.app).
 */

import { sendAnalyticsEvent, getOrCreateVisitorId, getOrCreateSessionId } from "@/lib/analytics/tracker";

function detectChannel(): string {
  if (typeof window === "undefined") return "direct";
  const ref = document.referrer.toLowerCase();
  if (ref.includes("instagram.com")) return "Instagram Bio Link";
  if (ref.includes("tiktok.com")) return "TikTok Bio Link";
  if (ref.includes("google.com")) return "Google Search Organik";
  if (window.location.search.includes("src=qr") || window.location.search.includes("source=store")) {
    return "QR Code Booth Display di 4 Store";
  }
  return "Direct / Organik";
}

/**
 * Track an Antrian Cek Mata booking event when the customer submits the booking form.
 */
export async function trackAntrianBooking(data: {
  branch: string;
  customerName: string;
  customerPhone?: string;
  bookingDate?: string;
  bookingTime?: string;
}): Promise<void> {
  const visitorId = getOrCreateVisitorId();
  const { sessionId } = getOrCreateSessionId();

  // 1. Dispatch first-party analytics event
  await sendAnalyticsEvent({
    eventName: "antrian_booking",
    pagePath: typeof window !== "undefined" ? window.location.pathname : "/cabang",
    elementId: "form-antrian-submit",
    metadata: {
      branch: data.branch,
      customerName: data.customerName,
      bookingDate: data.bookingDate,
      bookingTime: data.bookingTime,
    },
  });

  // 2. Dispatch to /api/track (Cloudflare R2 partition)
  try {
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "antrian_booking",
        sessionId,
        visitorId,
        channel: detectChannel(),
        ...data,
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}

/**
 * Track Virtual Try-On frame trial or session start
 */
export async function trackTryOn(frameId?: string, frameName?: string, faceShape?: string): Promise<void> {
  const visitorId = getOrCreateVisitorId();
  const { sessionId } = getOrCreateSessionId();

  // 1. Dispatch first-party analytics event
  await sendAnalyticsEvent({
    eventName: "tryon_frame_selected",
    pagePath: "/try-on",
    elementId: `frame-${frameId || "selected"}`,
    metadata: {
      frameId,
      frameName: frameName || "Model Standar",
      faceShape: faceShape || "normal",
    },
  });

  // 2. Dispatch to /api/track
  try {
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "tryon_session",
        sessionId,
        visitorId,
        channel: detectChannel(),
        frameId,
        frameName: frameName || "Model Standar",
        faceShape: faceShape || "normal",
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}

/**
 * Track specific AR Try-On funnel stages
 */
export async function trackArStage(
  stage:
    | "start"
    | "camera_granted"
    | "camera_denied"
    | "camera_ready"
    | "frame_selected"
    | "completed"
    | "failed"
    | "inquiry",
  metadata?: Record<string, unknown>
): Promise<void> {
  const eventName = `tryon_${stage}`;
  await sendAnalyticsEvent({
    eventName,
    pagePath: "/try-on",
    metadata,
  });
}

/**
 * Track photo download or social share
 */
export async function trackPhotoShare(photoId?: string): Promise<void> {
  const visitorId = getOrCreateVisitorId();
  const { sessionId } = getOrCreateSessionId();

  // 1. First-party event
  await sendAnalyticsEvent({
    eventName: "photo_download",
    pagePath: "/photobooth",
    elementId: "btn-download-photo",
    metadata: { photoId },
  });

  // 2. Telemetry to /api/track
  try {
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "photo_share",
        sessionId,
        visitorId,
        photoId,
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}

/**
 * Track specific Photobooth funnel stages
 */
export async function trackPhotoboothStage(
  stage:
    | "start"
    | "camera_ready"
    | "capture"
    | "composite_ready"
    | "upload_completed"
    | "qr_generated"
    | "download"
    | "print"
    | "completed"
    | "failed",
  metadata?: Record<string, unknown>
): Promise<void> {
  const eventName = `photo_${stage}`;
  await sendAnalyticsEvent({
    eventName,
    pagePath: "/photobooth",
    metadata,
  });
}
