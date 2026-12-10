/**
 * app/api/admin/media-activity/route.ts
 *
 * Fast, cached Admin CMS API for viewing finished Photobooth photos/GIFs (`photos/`)
 * and finished Virtual Try-On photos/sessions (`tryon-photos/` + completed `analytics_events`).
 * Uses only fast ListObjectsV2 calls (no N+1 GetObject loops) + 30s memory cache.
 */

import { NextRequest, NextResponse } from "next/server";
import { ListObjectsV2Command } from "@aws-sdk/client-s3";
import { authenticateAdminRequest } from "@/lib/auth/guard";
import { getR2Client, isR2Configured, R2_BUCKET_NAME } from "@/lib/r2Client";
import { readStore } from "@/lib/db/storage";
import { AnalyticsEvent } from "@/lib/analytics/types";
import {
  getRangeStartIso,
  toWibDateStr,
  AntrianPeriodFilter,
} from "@/lib/db/antrianRepository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export type MediaActivityCategory =
  | "photobooth_photo"
  | "photobooth_gif"
  | "tryon";

export interface MediaActivityItem {
  id: string;
  category: MediaActivityCategory;
  title: string;
  subtitle: string;
  imageUrl?: string;
  r2Key?: string;
  sizeBytes?: number;
  frameName?: string;
  faceShape?: string;
  channel?: string;
  createdAt: string;
  wibDate: string;
}

let CACHE: { items: MediaActivityItem[]; expiresAt: number } | null = null;
const CACHE_TTL_MS = 30 * 1000;

async function loadMediaActivity(forceRefresh = false): Promise<MediaActivityItem[]> {
  const now = Date.now();
  if (!forceRefresh && CACHE && now < CACHE.expiresAt) {
    return CACHE.items;
  }

  const items: MediaActivityItem[] = [];

  if (isR2Configured()) {
    try {
      const client = getR2Client();

      // 1. Photobooth photos & GIFs + Finished Try-On photos in parallel (2 fast ListObjects calls)
      const [listedPhotos, listedTryonPhotos] = await Promise.all([
        client.send(
          new ListObjectsV2Command({
            Bucket: R2_BUCKET_NAME,
            Prefix: "photos/",
            MaxKeys: 500,
          })
        ),
        client.send(
          new ListObjectsV2Command({
            Bucket: R2_BUCKET_NAME,
            Prefix: "tryon-photos/",
            MaxKeys: 500,
          })
        ),
      ]);

      for (const obj of listedPhotos.Contents || []) {
        const key = obj.Key || "";
        if (!key.match(/\.(jpg|jpeg|png|gif|webp)$/i)) continue;
        const isGif = key.toLowerCase().endsWith(".gif");
        const createdAt =
          obj.LastModified?.toISOString() || new Date().toISOString();
        const fileName = key.split("/").pop() || key;

        items.push({
          id: key,
          category: isGif ? "photobooth_gif" : "photobooth_photo",
          title: isGif ? `Photobooth GIF (${fileName})` : `Photobooth Foto (${fileName})`,
          subtitle: `Cloudflare R2 • ${((obj.Size || 0) / 1024).toFixed(0)} KB`,
          imageUrl: `/api/photo?key=${encodeURIComponent(key)}`,
          r2Key: key,
          sizeBytes: obj.Size || 0,
          channel: "Photobooth",
          createdAt,
          wibDate: toWibDateStr(createdAt),
        });
      }

      for (const obj of listedTryonPhotos.Contents || []) {
        const key = obj.Key || "";
        if (!key.match(/\.(jpg|jpeg|png|webp)$/i)) continue;
        const createdAt =
          obj.LastModified?.toISOString() || new Date().toISOString();
        const fileName = key.split("/").pop() || key;

        items.push({
          id: key,
          category: "tryon",
          title: `Try-On Selesai (${fileName})`,
          subtitle: `Foto Tersimpan • ${((obj.Size || 0) / 1024).toFixed(0)} KB`,
          imageUrl: `/api/photo?key=${encodeURIComponent(key)}`,
          r2Key: key,
          sizeBytes: obj.Size || 0,
          channel: "Virtual Try-On",
          createdAt,
          wibDate: toWibDateStr(createdAt),
        });
      }
    } catch (r2Err) {
      console.warn("R2 media-activity list warning:", r2Err);
    }
  }

  // 2. Completed Try-On sessions from `analytics_events` (ONLY `tryon_completed`, NOT frame-click spam)
  try {
    const events = await readStore<AnalyticsEvent[]>("analytics_events", []);
    const completedTryon = events.filter((e) => e.eventName === "tryon_completed");

    for (const ev of completedTryon) {
      const meta = (ev.metadata || {}) as Record<string, unknown>;
      const frameName = String(meta.frameName || meta.frameId || "Virtual Try-On");
      const faceShape = String(meta.faceShape || "normal");
      items.push({
        id: ev.eventId,
        category: "tryon",
        title: `Try-On: ${frameName}`,
        subtitle: `Sesi Selesai • Bentuk Wajah: ${faceShape}`,
        frameName,
        faceShape,
        channel: String(meta.channel || "Virtual Try-On"),
        createdAt: ev.occurredAt,
        wibDate: toWibDateStr(ev.occurredAt),
      });
    }
  } catch {
    // Ignore
  }

  items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  CACHE = { items, expiresAt: now + CACHE_TTL_MS };
  return items;
}

export async function GET(req: NextRequest) {
  const auth = await authenticateAdminRequest(req);
  if (!auth.authorized) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const filter = (searchParams.get("filter") || "7d") as AntrianPeriodFilter;
    const category = searchParams.get("category") || "all";
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const forceRefresh = searchParams.get("refresh") === "1";

    const items = await loadMediaActivity(forceRefresh);

    const startDate = getRangeStartIso(filter);
    const inRange = startDate
      ? items.filter((i) => i.wibDate >= startDate)
      : items;

    const counts = {
      all: inRange.length,
      photobooth_photo: inRange.filter((i) => i.category === "photobooth_photo").length,
      photobooth_gif: inRange.filter((i) => i.category === "photobooth_gif").length,
      tryon: inRange.filter((i) => i.category === "tryon").length,
    };

    let filtered = inRange;
    if (category !== "all") {
      filtered = filtered.filter((i) => i.category === category);
    }
    if (search) {
      filtered = filtered.filter(
        (i) =>
          i.title.toLowerCase().includes(search) ||
          i.subtitle.toLowerCase().includes(search) ||
          (i.frameName || "").toLowerCase().includes(search) ||
          (i.r2Key || "").toLowerCase().includes(search)
      );
    }

    return NextResponse.json({
      ok: true,
      items: filtered,
      counts,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Gagal memuat data aktivitas media";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
