/**
 * app/api/track/route.ts
 *
 * Telemetry endpoint for Optik I See You Photobooth & Virtual Try-On.
 * - Saves session & booking data partitioned by month (tryon/YYYY-MM/ & antrian/YYYY-MM/) in Cloudflare R2.
 * - Forwards live events to IMI (iseeyou-marketing-intelligence.vercel.app) for real-time dashboard analytics.
 */

import { NextRequest, NextResponse } from "next/server";
import {
  getCurrentYearMonth,
  writeJsonToR2,
  updateMonthlySummary,
  getMonthlySummary,
} from "@/lib/db/r2Analytics";
import {
  createAntrianBooking,
  updateAntrianSyncStatus,
  validateAntrianPayload,
  AntrianSource,
} from "@/lib/db/antrianRepository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const IMI_TRACK_URL =
  process.env.IMI_API_URL ||
  "https://iseeyou-marketing-intelligence.vercel.app/api/track-event";

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders() });
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const month = searchParams.get("month") || getCurrentYearMonth();
    const summary = await getMonthlySummary(month);
    return NextResponse.json({ ok: true, summary }, { headers: corsHeaders() });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error reading analytics";
    return NextResponse.json({ ok: false, error: msg }, { status: 500, headers: corsHeaders() });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const {
      type = "tryon_session",
      sessionId = `ses-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      visitorId = "anon",
      frameId,
      frameName,
      faceShape,
      channel,
      branch,
      city,
      source,
      notes,
      customerName,
      customerPhone,
      bookingDate,
      bookingTime,
    } = body;

    const yearMonth = getCurrentYearMonth();
    const timestamp = new Date().toISOString();
    let createdBooking: Awaited<ReturnType<typeof createAntrianBooking>> | null = null;
    let r2Synced = false;

    // 1. Save specific event record into Admin CMS store & Cloudflare R2 per month
    if (type === "antrian_booking") {
      const validation = validateAntrianPayload({
        customerName,
        customerPhone,
        branch,
        city,
      });
      if (!validation.valid) {
        return NextResponse.json(
          { ok: false, error: validation.error },
          { status: 400, headers: corsHeaders() }
        );
      }

      const bookingId = `book-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      createdBooking = await createAntrianBooking({
        id: bookingId,
        branch,
        city,
        customerName,
        customerPhone,
        bookingDate,
        bookingTime,
        source: (source as AntrianSource) || "website",
        notes,
        sessionId,
        visitorId,
      });

      const bookingRecord = {
        bookingId: createdBooking.id,
        queueCode: createdBooking.queueCode,
        sessionId,
        visitorId,
        branch: createdBooking.branch,
        city: createdBooking.city,
        customerName: createdBooking.customerName,
        customerPhone: createdBooking.customerPhone,
        bookingDate: createdBooking.bookingDate,
        bookingTime: createdBooking.bookingTime,
        source: createdBooking.source,
        timestamp,
        yearMonth,
      };

      // Save to antrian/YYYY-MM/ in Cloudflare R2
      r2Synced = await writeJsonToR2(`antrian/${yearMonth}/${bookingId}.json`, bookingRecord);

      // Update monthly summary in R2
      await updateMonthlySummary((prev) => {
        prev.antrianBookings = (prev.antrianBookings || 0) + 1;
        const b = createdBooking!.branch.toLowerCase();
        if (b.includes("clp") || b.includes("cilacap")) {
          prev.branches.cilacap = (prev.branches.cilacap || 0) + 1;
        } else if (b.includes("pbg") || b.includes("purbalingga")) {
          prev.branches.purbalingga = (prev.branches.purbalingga || 0) + 1;
        } else if (b.includes("wns") || b.includes("wonosobo")) {
          prev.branches.wonosobo = (prev.branches.wonosobo || 0) + 1;
        } else {
          prev.branches.purwokerto = (prev.branches.purwokerto || 0) + 1;
        }
      }, yearMonth);
    } else if (type === "photo_share") {
      // Photo share/download event
      await updateMonthlySummary((prev) => {
        prev.photosShared = (prev.photosShared || 0) + 1;
      }, yearMonth);
    } else {
      // Try-on session or frame selection event
      const sessionRecord = {
        sessionId,
        visitorId,
        type,
        frameId: frameId || "default",
        frameName: frameName || "Model Standar",
        faceShape: faceShape || "normal",
        channel: channel || "direct",
        timestamp,
        yearMonth,
      };

      // Save to tryon/YYYY-MM/sessions/
      await writeJsonToR2(`tryon/${yearMonth}/sessions/${sessionId}.json`, sessionRecord);

      // Update monthly summary in R2
      await updateMonthlySummary((prev) => {
        if (type === "tryon_session") {
          prev.totalSessions = (prev.totalSessions || 0) + 1;
          if (channel) {
            prev.acquisitionChannels[channel] = (prev.acquisitionChannels[channel] || 0) + 1;
          }
        }
        if (frameName) {
          if (!prev.topFrames[frameName]) {
            prev.topFrames[frameName] = { tryOnCount: 1, frameName };
          } else {
            prev.topFrames[frameName].tryOnCount += 1;
          }
        }
      }, yearMonth);
    }

    // 2. Forward telemetry to IMI (iseeyou-marketing-intelligence)
    let imiSynced = false;
    try {
      const imiPayload = {
        eventType:
          type === "antrian_booking"
            ? "antrian_booking"
            : type === "photo_share"
            ? "photobooth_share"
            : "photobooth_tryon",
        branch: createdBooking?.branch || branch || "pwt",
        city: createdBooking?.city,
        queueCode: createdBooking?.queueCode,
        sourceUrl: "https://optikiseeyou.com",
        device: "mobile",
        frameName,
        sessionId,
        timestamp,
      };

      const imiRes = await fetch(IMI_TRACK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(imiPayload),
        signal: AbortSignal.timeout(2500),
      }).catch((err) => {
        console.warn("IMI webhook dispatch skipped:", err?.message || err);
        return null;
      });
      imiSynced = Boolean(imiRes && imiRes.ok);
    } catch (imiErr) {
      console.warn("IMI sync skipped:", imiErr);
    }

    if (createdBooking) {
      await updateAntrianSyncStatus(createdBooking.id, {
        syncedToR2: r2Synced,
        syncedToImi: imiSynced,
      });
    }

    return NextResponse.json(
      {
        ok: true,
        timestamp,
        bookingId: createdBooking?.id,
        queueCode: createdBooking?.queueCode,
        city: createdBooking?.city,
      },
      { headers: corsHeaders() }
    );

    return NextResponse.json(
      {
        ok: true,
        type,
        month: yearMonth,
        timestamp,
      },
      { headers: corsHeaders() }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Internal telemetry error";
    console.error("Telemetry error:", err);
    return NextResponse.json({ ok: false, error: msg }, { status: 500, headers: corsHeaders() });
  }
}
