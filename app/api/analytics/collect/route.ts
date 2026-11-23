/**
 * app/api/analytics/collect/route.ts
 *
 * High-performance first-party telemetry collector endpoint.
 * - Ingests pageviews, heartbeats, scroll milestones, clicks, and feature events.
 * - Idempotency guaranteed via eventId.
 * - Updates session heartbeat and active time.
 * - Non-blocking dispatch to IMI (iseeyou-marketing-intelligence).
 */

import { NextRequest, NextResponse } from "next/server";
import { recordEvent, updateSessionHeartbeat } from "@/lib/analytics/store";
import { AnalyticsEvent } from "@/lib/analytics/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const IMI_TRACK_URL =
  process.env.IMI_API_URL ||
  "https://iseeyou-marketing-intelligence.vercel.app/api/track-event";

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders() });
}

export async function POST(req: NextRequest) {
  try {
    let payload: any = null;
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      payload = await req.json().catch(() => null);
    } else {
      const text = await req.text();
      try {
        payload = JSON.parse(text);
      } catch {
        payload = null;
      }
    }

    if (!payload) {
      return NextResponse.json({ ok: false, error: "Invalid payload" }, { status: 400 });
    }

    // Support single event or batch of events
    const events: any[] = Array.isArray(payload) ? payload : [payload];

    for (const raw of events) {
      const eventId = raw.eventId || `ev_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      const sessionId = raw.sessionId || "anon_session";
      const visitorId = raw.visitorId || "anon_visitor";
      const eventName = raw.eventName || "event";
      const pagePath = raw.pagePath || "/";

      // 1. Update session & heartbeat
      const activeDelta =
        eventName === "heartbeat"
          ? Number(raw.metadata?.activeSeconds || 30)
          : eventName === "page_view"
          ? 5
          : 0;

      await updateSessionHeartbeat({
        sessionId,
        visitorId,
        pagePath,
        activeSecondsDelta: activeDelta,
        trafficSource: raw.metadata?.trafficSource,
        deviceType: raw.metadata?.device,
        referrer: raw.metadata?.referrer,
      });

      // 2. Persist raw event (with idempotency)
      const eventRecord: AnalyticsEvent = {
        eventId,
        sessionId,
        visitorId,
        eventName,
        pagePath,
        elementId: raw.elementId,
        elementText: raw.elementText,
        sectionId: raw.sectionId,
        scrollDepth: raw.scrollDepth ? Number(raw.scrollDepth) : undefined,
        metadata: raw.metadata || {},
        occurredAt: raw.occurredAt || new Date().toISOString(),
      };

      await recordEvent(eventRecord);

      // 3. Selective non-blocking dispatch to IMI for key business milestones
      if (
        eventName === "booking_click" ||
        eventName === "antrian_booking" ||
        eventName === "tryon_start" ||
        eventName === "tryon_completed" ||
        eventName === "photobooth_completed"
      ) {
        try {
          fetch(IMI_TRACK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              eventType: eventName,
              sessionId,
              sourceUrl: "https://optikiseeyou.com",
              pagePath,
              device: raw.metadata?.device || "mobile",
              timestamp: eventRecord.occurredAt,
            }),
            signal: AbortSignal.timeout(2000),
          }).catch(() => {});
        } catch {}
      }
    }

    return NextResponse.json({ ok: true, received: events.length }, { headers: corsHeaders() });
  } catch (err) {
    console.error("Analytics collect error:", err);
    return NextResponse.json({ ok: false, error: "Internal error" }, { status: 500, headers: corsHeaders() });
  }
}
