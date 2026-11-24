import fs from "fs";
import path from "path";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getR2Client, isR2Configured, deleteObjectFromR2 } from "@/lib/r2Client";

export interface SponsorshipItem {
  id: string;
  nama: string;
  instansi: string;
  whatsapp: string;
  email: string;
  cabang: string;
  namaKegiatan: string;
  tanggalKegiatan: string;
  targetPeserta: string;
  resumeKegiatan: string;
  bentukSponsor: string[];
  proposalUrl: string;
  status: "Menunggu Review" | "Dalam Proses" | "Disetujui" | "Ditolak";
  catatanInternal?: string;
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "sponsorships.json");
const R2_DB_KEY = "data/sponsorships.json";

function getSponsorBucket(): string {
  return process.env.R2_SPONSOR_BUCKET_NAME?.trim() || "isy-sponsor-storage";
}

// Helper to read sponsorships from Cloudflare R2 or local fallback
export async function readSponsorships(): Promise<SponsorshipItem[]> {
  // 1. Primary: Read from Cloudflare R2 (persistent across all Vercel serverless instances)
  if (isR2Configured()) {
    try {
      const client = getR2Client();
      const cmd = new GetObjectCommand({
        Bucket: getSponsorBucket(),
        Key: R2_DB_KEY,
      });
      const res = await client.send(cmd);
      const text = await res.Body?.transformToString();
      if (text) {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (r2Err: any) {
      if (r2Err.name === "NoSuchKey" || r2Err.Code === "NoSuchKey") {
        return [];
      }
      console.warn("R2 database read failed, falling back to local file:", r2Err.message);
    }
  }

  // 2. Fallback: Local filesystem for development
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2), "utf-8");
      return [];
    }
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading local sponsorships.json:", err);
    return [];
  }
}

// Helper to write sponsorships to Cloudflare R2 and local fallback
export async function writeSponsorships(items: SponsorshipItem[]): Promise<void> {
  const jsonContent = JSON.stringify(items, null, 2);

  // 1. Primary: Save to Cloudflare R2
  if (isR2Configured()) {
    try {
      const client = getR2Client();
      const cmd = new PutObjectCommand({
        Bucket: getSponsorBucket(),
        Key: R2_DB_KEY,
        Body: jsonContent,
        ContentType: "application/json",
      });
      await client.send(cmd);
    } catch (r2Err: any) {
      console.error("R2 database write failed:", r2Err.message);
    }
  }

  // 2. Fallback: Local file
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, jsonContent, "utf-8");
  } catch {
    // Expected on Vercel read-only filesystem
  }
}

// Optional sync to Google Sheets via Webhook URL if configured
export async function syncToGoogleSheet(item: SponsorshipItem) {
  const webhookUrl = process.env.GOOGLE_SHEET_WEBHOOK_URL;
  if (!webhookUrl) return;

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: item.id,
        timestamp: item.createdAt,
        nama: item.nama,
        instansi: item.instansi,
        whatsapp: item.whatsapp,
        email: item.email,
        cabang: item.cabang,
        namaKegiatan: item.namaKegiatan,
        tanggalKegiatan: item.tanggalKegiatan,
        targetPeserta: item.targetPeserta,
        bentukSponsor: item.bentukSponsor.join(", "),
        resumeKegiatan: item.resumeKegiatan,
        proposalUrl: item.proposalUrl,
        status: item.status,
      }),
    });
  } catch (e) {
    console.warn("Failed to sync to Google Sheet webhook:", e);
  }
}

/**
 * Check if a sponsorship proposal has expired (Hari H acara sudah terlewati).
 */
export function isProposalExpired(item: SponsorshipItem): boolean {
  if (!item.tanggalKegiatan) return false;
  try {
    const cleanDate = item.tanggalKegiatan.trim();
    // Support format YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(cleanDate)) {
      // Expired after 23:59:59 WIB (+07:00) on the day of the event
      const endOfDay = new Date(`${cleanDate}T23:59:59+07:00`).getTime();
      if (!isNaN(endOfDay)) {
        return Date.now() > endOfDay;
      }
    }
    // Fallback standard parse
    const parsed = new Date(cleanDate).getTime();
    if (!isNaN(parsed)) {
      // 24-hour buffer after the date
      return Date.now() > parsed + 24 * 60 * 60 * 1000;
    }
  } catch {
    // If unparseable date, keep safe
  }
  return false;
}

/**
 * Delete a proposal PDF file from Cloudflare R2 bucket ('isy-sponsor-storage') or local disk.
 */
export async function deleteSponsorshipFile(proposalUrl: string): Promise<boolean> {
  if (!proposalUrl) return false;
  const cleanUrl = proposalUrl.trim();
  const bucket = getSponsorBucket();

  // 1. Delete from Cloudflare R2 (key format 'proposals/prop_...')
  if (cleanUrl.includes("proposals/")) {
    const key = cleanUrl.substring(cleanUrl.indexOf("proposals/"));
    try {
      await deleteObjectFromR2(key, bucket);
    } catch (e) {
      console.warn(`R2 delete failed for key ${key}:`, e);
    }
  }

  // 2. Delete from local filesystem fallback
  if (cleanUrl.startsWith("/uploads/proposals/")) {
    try {
      const localPath = path.join(process.cwd(), "public", cleanUrl.replace(/^\//, ""));
      if (fs.existsSync(localPath)) {
        fs.unlinkSync(localPath);
      }
    } catch (e) {
      console.warn(`Local file delete failed for ${cleanUrl}:`, e);
    }
  }

  return true;
}

/**
 * Automatically prune expired sponsorship proposals whose event date has passed.
 * Also permanently deletes the uploaded PDF files from Cloudflare R2 storage to save disk space.
 */
export async function pruneExpiredSponsorships(): Promise<{
  removedCount: number;
  remainingCount: number;
  removedItems: { id: string; namaKegiatan: string; tanggalKegiatan: string }[];
}> {
  const items = await readSponsorships();
  const activeItems: SponsorshipItem[] = [];
  const expiredItems: SponsorshipItem[] = [];

  for (const item of items) {
    if (isProposalExpired(item)) {
      expiredItems.push(item);
    } else {
      activeItems.push(item);
    }
  }

  if (expiredItems.length === 0) {
    return {
      removedCount: 0,
      remainingCount: items.length,
      removedItems: [],
    };
  }

  // Permanently delete PDF files from Cloudflare R2 to reclaim storage
  for (const expired of expiredItems) {
    if (expired.proposalUrl) {
      await deleteSponsorshipFile(expired.proposalUrl);
    }
  }

  // Persist updated list
  await writeSponsorships(activeItems);

  return {
    removedCount: expiredItems.length,
    remainingCount: activeItems.length,
    removedItems: expiredItems.map((e) => ({
      id: e.id,
      namaKegiatan: e.namaKegiatan,
      tanggalKegiatan: e.tanggalKegiatan,
    })),
  };
}
