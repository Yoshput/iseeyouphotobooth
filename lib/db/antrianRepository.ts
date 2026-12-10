/**
 * lib/db/antrianRepository.ts
 *
 * Canonical repository for "Antrian Cek Mata" bookings.
 * Persists real validated queue bookings in `antrian_bookings` store
 * so Admin CMS, Cloudflare R2, and IMI stay consistent.
 */

import { ListObjectsV2Command, GetObjectCommand } from "@aws-sdk/client-s3";
import { readStore, writeStore } from "@/lib/db/storage";
import { AnalyticsDateFilter, AnalyticsEvent } from "@/lib/analytics/types";
import { getR2Client, isR2Configured, R2_BUCKET_NAME } from "@/lib/r2Client";

export type AntrianStatus = "Menunggu" | "Dikonfirmasi" | "Selesai" | "Batal";
export type AntrianSource =
  | "website"
  | "marketplace"
  | "promo"
  | "shopee"
  | "whatsapp"
  | "direct";

export interface AntrianBooking {
  id: string;
  queueCode: string;
  branch: string;
  city: string;
  customerName: string;
  customerPhone: string;
  bookingDate: string;
  bookingTime: string;
  source: AntrianSource;
  status: AntrianStatus;
  notes?: string;
  sessionId?: string;
  visitorId?: string;
  syncedToR2?: boolean;
  syncedToImi?: boolean;
  createdAt: string;
  updatedAt: string;
}

const STORE_KEY = "antrian_bookings";

export function normalizeCityAndBranch(branchOrCity?: string): {
  branch: string;
  city: string;
} {
  const raw = (branchOrCity || "purwokerto").trim();
  const lower = raw.toLowerCase();

  if (lower.includes("clp") || lower.includes("cilacap")) {
    return { branch: "cilacap", city: "Cilacap" };
  }
  if (lower.includes("pbg") || lower.includes("purbalingga")) {
    return { branch: "purbalingga", city: "Purbalingga" };
  }
  if (lower.includes("wns") || lower.includes("wonosobo")) {
    return { branch: "wonosobo", city: "Wonosobo" };
  }
  if (lower.includes("pwt") || lower.includes("purwokerto")) {
    return { branch: "purwokerto", city: "Purwokerto" };
  }

  // Custom city name (e.g. Banyumas, Banjarnegara, Kebumen, etc.)
  const formattedCity = raw
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");

  return {
    branch: lower.replace(/[^a-z0-9]+/g, "-") || "purwokerto",
    city: formattedCity || "Purwokerto",
  };
}

export function normalizePhone(phone?: string): string {
  const digits = (phone || "").replace(/\D/g, "");
  if (!digits) return "-";
  if (digits.startsWith("62")) return "0" + digits.slice(2);
  if (digits.startsWith("8")) return "0" + digits;
  return digits;
}

export function validateAntrianPayload(payload: {
  customerName?: string;
  customerPhone?: string;
  branch?: string;
  city?: string;
}): { valid: boolean; error?: string } {
  const name = (payload.customerName || "").trim();
  if (name.length < 2) {
    return { valid: false, error: "Nama lengkap minimal 2 karakter." };
  }

  const phoneDigits = (payload.customerPhone || "").replace(/\D/g, "");
  if (phoneDigits.length > 0 && (phoneDigits.length < 9 || phoneDigits.length > 15)) {
    return {
      valid: false,
      error: "Nomor WhatsApp tidak valid (gunakan 9–15 digit angka).",
    };
  }

  return { valid: true };
}

function generateQueueCode(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ANT-${y}${m}${d}-${rand}`;
}

export async function createAntrianBooking(input: {
  id?: string;
  branch?: string;
  city?: string;
  customerName: string;
  customerPhone?: string;
  bookingDate?: string;
  bookingTime?: string;
  source?: AntrianSource;
  status?: AntrianStatus;
  notes?: string;
  sessionId?: string;
  visitorId?: string;
  syncedToR2?: boolean;
  syncedToImi?: boolean;
}): Promise<AntrianBooking> {
  const all = await readStore<AntrianBooking[]>(STORE_KEY, []);
  const { branch, city } = normalizeCityAndBranch(input.city || input.branch);
  const cleanName = input.customerName.trim();
  const cleanPhone = normalizePhone(input.customerPhone);
  const cleanDate = input.bookingDate?.trim() || toWibDateStr(new Date());
  const nowMs = Date.now();
  const now = new Date(nowMs).toISOString();

  // Anti-duplicate guard: if identical name + phone + city + bookingDate was submitted within 10 minutes, return existing
  const duplicate = all.find(
    (b) =>
      b.customerName.toLowerCase() === cleanName.toLowerCase() &&
      b.customerPhone === cleanPhone &&
      b.city.toLowerCase() === city.toLowerCase() &&
      b.bookingDate === cleanDate &&
      Math.abs(nowMs - new Date(b.createdAt).getTime()) < 10 * 60 * 1000
  );
  if (duplicate) {
    return duplicate;
  }

  const record: AntrianBooking = {
    id:
      input.id ||
      `book-${nowMs}-${Math.random().toString(36).substring(2, 6)}`,
    queueCode: generateQueueCode(),
    branch,
    city,
    customerName: cleanName,
    customerPhone: cleanPhone,
    bookingDate: cleanDate,
    bookingTime: input.bookingTime?.trim() || "Siang (12.00 - 15.00 WIB)",
    source: input.source || "website",
    status: input.status || "Menunggu",
    notes: input.notes?.trim() || undefined,
    sessionId: input.sessionId,
    visitorId: input.visitorId,
    syncedToR2: Boolean(input.syncedToR2),
    syncedToImi: Boolean(input.syncedToImi),
    createdAt: now,
    updatedAt: now,
  };

  all.unshift(record);
  // Keep latest 5000 bookings
  await writeStore(STORE_KEY, all.slice(0, 5000));
  return record;
}

export async function updateAntrianSyncStatus(
  id: string,
  sync: { syncedToR2?: boolean; syncedToImi?: boolean }
): Promise<void> {
  const all = await readStore<AntrianBooking[]>(STORE_KEY, []);
  const idx = all.findIndex((b) => b.id === id);
  if (idx === -1) return;
  all[idx] = {
    ...all[idx],
    ...sync,
    updatedAt: new Date().toISOString(),
  };
  await writeStore(STORE_KEY, all);
}

export async function updateAntrianBookingStatus(
  id: string,
  status: AntrianStatus,
  notes?: string
): Promise<AntrianBooking | null> {
  const all = await readStore<AntrianBooking[]>(STORE_KEY, []);
  const idx = all.findIndex((b) => b.id === id);
  if (idx === -1) return null;

  all[idx] = {
    ...all[idx],
    status,
    notes: notes !== undefined ? notes : all[idx].notes,
    updatedAt: new Date().toISOString(),
  };
  await writeStore(STORE_KEY, all);
  return all[idx];
}

export type AntrianPeriodFilter = AnalyticsDateFilter | "1d" | "all";

let lastR2BackfillAt = 0;
const BACKFILL_TTL_MS = 30 * 1000;

export function toWibDateStr(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return new Date().toISOString().split("T")[0];
  const jakartaOffset = 7 * 60;
  const wib = new Date(d.getTime() + (jakartaOffset + d.getTimezoneOffset()) * 60000);
  return wib.toISOString().split("T")[0];
}

export function getRangeStartIso(filter: AntrianPeriodFilter): string | null {
  if (filter === "all") return null;
  const now = new Date();
  const jakartaOffset = 7 * 60;
  const localNow = new Date(now.getTime() + (jakartaOffset + now.getTimezoneOffset()) * 60000);

  const days =
    filter === "1d" || filter === "today"
      ? 0
      : filter === "yesterday"
      ? 1
      : filter === "7d"
      ? 6
      : filter === "30d"
      ? 29
      : 6;
  const start = new Date(localNow);
  start.setDate(start.getDate() - days);
  return start.toISOString().split("T")[0];
}

/**
 * Sync historical antrian bookings from Cloudflare R2 (`antrian/`) and `analytics_events`
 * into the canonical `antrian_bookings` store so Admin CMS & Analytics are 100% consistent.
 */
export async function syncAntrianFromR2AndEvents(force = false): Promise<AntrianBooking[]> {
  const existing = await readStore<AntrianBooking[]>(STORE_KEY, []);
  const nowMs = Date.now();
  if (!force && nowMs - lastR2BackfillAt < BACKFILL_TTL_MS) {
    return existing;
  }
  lastR2BackfillAt = nowMs;

  let changed = false;
  const byId = new Map<string, AntrianBooking>();
  for (const item of existing) {
    byId.set(item.id, item);
  }

  // 1. Backfill from Cloudflare R2 `antrian/` folder
  if (isR2Configured()) {
    try {
      const client = getR2Client();
      const listed = await client.send(
        new ListObjectsV2Command({
          Bucket: R2_BUCKET_NAME,
          Prefix: "antrian/",
          MaxKeys: 500,
        })
      );

      for (const obj of listed.Contents || []) {
        const key = obj.Key || "";
        if (!key.endsWith(".json")) continue;
        const fileId = key.split("/").pop()?.replace(".json", "") || "";
        if (!fileId || byId.has(fileId)) continue;

        try {
          const res = await client.send(
            new GetObjectCommand({ Bucket: R2_BUCKET_NAME, Key: key })
          );
          const raw = await res.Body?.transformToString();
          if (!raw) continue;
          const rec = JSON.parse(raw);
          const { branch, city } = normalizeCityAndBranch(rec.city || rec.branch);
          const createdAt = rec.timestamp || obj.LastModified?.toISOString() || new Date().toISOString();
          const imported: AntrianBooking = {
            id: rec.bookingId || fileId,
            queueCode: rec.queueCode || `ANT-${toWibDateStr(createdAt).replace(/-/g, "")}-${fileId.slice(-4).toUpperCase()}`,
            branch,
            city,
            customerName: (rec.customerName || "Pelanggan").trim(),
            customerPhone: normalizePhone(rec.customerPhone),
            bookingDate: rec.bookingDate || toWibDateStr(createdAt),
            bookingTime: rec.bookingTime || "Siang",
            source: (rec.source as AntrianSource) || "website",
            status: "Menunggu",
            sessionId: rec.sessionId,
            visitorId: rec.visitorId,
            syncedToR2: true,
            syncedToImi: true,
            createdAt,
            updatedAt: createdAt,
          };
          byId.set(imported.id, imported);
          changed = true;
        } catch {
          // Skip malformed object
        }
      }
    } catch (err) {
      console.warn("R2 antrian backfill warning:", err);
    }
  }

  // 2. Backfill any `antrian_booking` events from `analytics_events` not yet in `antrian_bookings`
  try {
    const events = await readStore<AnalyticsEvent[]>("analytics_events", []);
    const bookingEvents = events.filter(
      (e) => e.eventName === "antrian_booking" || e.eventName === "booking_submitted"
    );

    const existingList = Array.from(byId.values());
    for (const ev of bookingEvents) {
      const evMs = new Date(ev.occurredAt).getTime();
      const alreadyMatched = existingList.some(
        (b) =>
          b.id === ev.eventId ||
          (b.sessionId &&
            b.sessionId === ev.sessionId &&
            Math.abs(new Date(b.createdAt).getTime() - evMs) < 120000)
      );
      if (alreadyMatched) continue;

      const meta = (ev.metadata || {}) as Record<string, unknown>;
      const { branch, city } = normalizeCityAndBranch(
        String(meta.city || meta.branch || "purwokerto")
      );
      const createdAt = ev.occurredAt || new Date().toISOString();
      const imported: AntrianBooking = {
        id: ev.eventId || `ev-${evMs}`,
        queueCode: `ANT-${toWibDateStr(createdAt).replace(/-/g, "")}-${String(ev.eventId || evMs).slice(-4).toUpperCase()}`,
        branch,
        city,
        customerName: String(meta.customerName || "Pelanggan Website").trim(),
        customerPhone: normalizePhone(meta.customerPhone ? String(meta.customerPhone) : ""),
        bookingDate: String(meta.bookingDate || toWibDateStr(createdAt)),
        bookingTime: String(meta.bookingTime || "Siang"),
        source: (String(meta.source || "website") as AntrianSource),
        status: "Menunggu",
        sessionId: ev.sessionId,
        visitorId: ev.visitorId,
        syncedToR2: false,
        syncedToImi: true,
        createdAt,
        updatedAt: createdAt,
      };
      byId.set(imported.id, imported);
      existingList.push(imported);
      changed = true;
    }
  } catch (err) {
    console.warn("Events antrian backfill warning:", err);
  }

  const sorted = Array.from(byId.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  // Deduplicate rapid double-clicks (same name + phone + city + bookingDate within 5 minutes)
  const deduped: AntrianBooking[] = [];
  for (const item of sorted) {
    const itemMs = new Date(item.createdAt).getTime();
    const isDup = deduped.some(
      (kept) =>
        kept.customerName.toLowerCase() === item.customerName.toLowerCase() &&
        kept.customerPhone === item.customerPhone &&
        kept.city.toLowerCase() === item.city.toLowerCase() &&
        kept.bookingDate === item.bookingDate &&
        Math.abs(new Date(kept.createdAt).getTime() - itemMs) < 5 * 60 * 1000
    );
    if (!isDup) {
      deduped.push(item);
    } else {
      changed = true;
    }
  }

  if (changed) {
    await writeStore(STORE_KEY, deduped.slice(0, 5000));
  }

  return deduped;
}

export async function queryAntrianBookings(params: {
  filter?: AntrianPeriodFilter;
  city?: string;
  status?: string;
  source?: string;
  search?: string;
}): Promise<{
  bookings: AntrianBooking[];
  totalInRange: number;
  cityCounts: Record<string, number>;
  statusCounts: Record<string, number>;
}> {
  const all = await syncAntrianFromR2AndEvents();
  const filter = params.filter || "7d";
  const startDate = getRangeStartIso(filter);

  // Filter by WIB date range first so cityCounts & statusCounts reflect the active period
  const inRange = startDate
    ? all.filter((b) => toWibDateStr(b.createdAt) >= startDate)
    : all;

  const cityCounts: Record<string, number> = {
    Purwokerto: 0,
    Cilacap: 0,
    Purbalingga: 0,
    Wonosobo: 0,
  };
  const statusCounts: Record<string, number> = {
    Menunggu: 0,
    Dikonfirmasi: 0,
    Selesai: 0,
    Batal: 0,
  };

  for (const b of inRange) {
    cityCounts[b.city] = (cityCounts[b.city] || 0) + 1;
    statusCounts[b.status] = (statusCounts[b.status] || 0) + 1;
  }

  let filtered = inRange;

  if (params.city && params.city !== "all") {
    const targetCity = params.city.toLowerCase();
    filtered = filtered.filter((b) => b.city.toLowerCase() === targetCity);
  }

  if (params.status && params.status !== "all") {
    filtered = filtered.filter((b) => b.status === params.status);
  }

  if (params.source && params.source !== "all") {
    filtered = filtered.filter((b) => b.source === params.source);
  }

  if (params.search && params.search.trim()) {
    const q = params.search.trim().toLowerCase();
    filtered = filtered.filter(
      (b) =>
        b.customerName.toLowerCase().includes(q) ||
        b.customerPhone.toLowerCase().includes(q) ||
        b.queueCode.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.branch.toLowerCase().includes(q)
    );
  }

  return {
    bookings: filtered,
    totalInRange: inRange.length,
    cityCounts,
    statusCounts,
  };
}
