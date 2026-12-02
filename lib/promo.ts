import { PromoCategory, PromoItem, PromoPopupSettings } from "./db/types";

export const DEFAULT_PROMO_POPUP_SETTINGS: PromoPopupSettings = {
  enabled: true,
  frequency: "once-per-session",
  delayMs: 1500,
  layout: "image-left",
  updatedAt: new Date().toISOString(),
};

export const PROMO_CATEGORIES: { id: PromoCategory; label: string; desc: string }[] = [
  { id: "daily", label: "Promo Harian", desc: "Penawaran kilat eksklusif 1–3 hari" },
  { id: "weekly", label: "Promo Mingguan", desc: "Penawaran terbatas yang berganti setiap minggu" },
  { id: "monthly", label: "Promo Bulanan", desc: "Program promo utama untuk bulan berjalan" },
  { id: "special", label: "Promo Spesial", desc: "Promo event khusus, hari raya, dan kolaborasi" },
];

export function getCategoryLabel(category: PromoCategory): string {
  switch (category) {
    case "daily":
      return "Promo Harian";
    case "weekly":
      return "Promo Mingguan";
    case "monthly":
      return "Promo Bulanan";
    case "special":
      return "Promo Spesial";
    default:
      return "Promo";
  }
}

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}

/**
 * Checks if a promo is currently active for public display.
 * Requires:
 * 1. status is 'published'
 * 2. startAt <= now (in Asia/Jakarta time or ISO comparison)
 * 3. endAt is undefined/null or now <= endAt
 */
export function isPromoActive(promo: PromoItem, refDate: Date = new Date()): boolean {
  if (promo.status !== "published") return false;

  const refTime = refDate.getTime();
  const startTime = new Date(promo.startAt).getTime();
  if (isNaN(startTime) || refTime < startTime) return false;

  if (promo.endAt) {
    const endTime = new Date(promo.endAt).getTime();
    if (!isNaN(endTime) && refTime > endTime) return false;
  }

  return true;
}

export type PromoDisplayStatus = "active" | "scheduled" | "expired" | "draft" | "archived";

export function getPromoDisplayStatus(
  promo: PromoItem,
  refDate: Date = new Date()
): PromoDisplayStatus {
  if (promo.status === "draft") return "draft";
  if (promo.status === "archived") return "archived";

  const refTime = refDate.getTime();
  const startTime = new Date(promo.startAt).getTime();
  if (!isNaN(startTime) && refTime < startTime) return "scheduled";

  if (promo.endAt) {
    const endTime = new Date(promo.endAt).getTime();
    if (!isNaN(endTime) && refTime > endTime) return "expired";
  }

  return "active";
}

export type PromoRetailStatus = "active" | "ending-soon" | "expired" | "scheduled";

/**
 * Converts a Date to YYYY-MM-DD in Asia/Jakarta timezone for accurate day-level comparison.
 */
function toJakartaDateKey(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

/**
 * Determines retail display status ("Promo Aktif", "Segera Berakhir", "Promo Berakhir")
 * based on startAt and endAt in Asia/Jakarta timezone.
 */
export function getPromoRetailStatus(
  promo: PromoItem,
  refDate: Date = new Date()
): PromoRetailStatus {
  if (promo.status !== "published") return "expired";

  const nowKey = toJakartaDateKey(refDate);
  const startDate = new Date(promo.startAt);
  if (!isNaN(startDate.getTime())) {
    const startKey = toJakartaDateKey(startDate);
    if (nowKey < startKey) return "scheduled";
  }

  if (promo.endAt) {
    const endDate = new Date(promo.endAt);
    if (!isNaN(endDate.getTime())) {
      const endKey = toJakartaDateKey(endDate);
      if (nowKey > endKey) return "expired";

      // Check if ending within 3 days (inclusive of today) in Asia/Jakarta
      const nowMidnightUtc = Date.parse(`${nowKey}T00:00:00Z`);
      const endMidnightUtc = Date.parse(`${endKey}T00:00:00Z`);
      const diffDays = Math.round((endMidnightUtc - nowMidnightUtc) / (1000 * 60 * 60 * 24));
      if (diffDays >= 0 && diffDays <= 3) {
        return "ending-soon";
      }
    }
  }

  return "active";
}

export function getPromoRetailStatusLabel(status: PromoRetailStatus): string {
  switch (status) {
    case "active":
      return "Promo Aktif";
    case "ending-soon":
      return "Segera Berakhir";
    case "expired":
      return "Promo Berakhir";
    case "scheduled":
      return "Akan Datang";
  }
}

export function formatPromoDate(dateString: string): string {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  } catch {
    return dateString;
  }
}

export function formatPromoDateTime(dateString: string): string {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date) + " WIB";
  } catch {
    return dateString;
  }
}

export function formatPromoPeriod(startAt: string, endAt?: string): string {
  if (!startAt) return "";
  const startFmt = formatPromoDate(startAt);
  if (!endAt) return `Mulai ${startFmt}`;
  const endFmt = formatPromoDate(endAt);
  return `${startFmt} – ${endFmt}`;
}

/**
 * Returns the full URL to the promo microsite.
 * In production or on optikiseeyou.com, points directly to https://promo.optikiseeyou.com
 */
export function getPromoSubdomainUrl(slug?: string): string {
  const isProd =
    process.env.NODE_ENV === "production" ||
    (typeof window !== "undefined" &&
      window.location.hostname.includes("optikiseeyou.com"));

  if (isProd) {
    return slug
      ? `https://promo.optikiseeyou.com/${slug}`
      : "https://promo.optikiseeyou.com";
  }

  return slug ? `/promo/${slug}` : "/promo";
}

/**
 * Unifies brand text so "Optik I See You" is never awkwardly broken across multiple lines.
 * Uses non-breaking spaces so all 4 words remain strictly on the same line.
 */
export function formatBrandText(text?: string | null): string {
  if (!text) return "";
  return text.replace(/Optik\s+I\s+See\s+You/gi, "Optik\u00A0I\u00A0See\u00A0You");
}
