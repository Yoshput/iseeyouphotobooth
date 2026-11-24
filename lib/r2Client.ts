/**
 * lib/r2Client.ts
 *
 * Cloudflare R2 (S3-compatible) storage client for Optik I See You Photobooth.
 * Server-side only — keeps API credentials protected.
 */

import { S3Client, PutObjectCommand, HeadObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

export const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID?.trim() ?? "";
export const R2_ACCESS_KEY_ID = (
  process.env.R2_ACCESS_KEY_ID ??
  process.env.R2_SPONSOR_ACCESS_KEY_ID ??
  ""
).trim();
export const R2_SECRET_ACCESS_KEY = (
  process.env.R2_SECRET_ACCESS_KEY ??
  process.env.R2_SPONSOR_SECRET_ACCESS_KEY ??
  ""
).trim();
export const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME?.trim() ?? "iseeyou-photobooth-photos";
export const R2_PUBLIC_DOMAIN = (
  process.env.R2_PUBLIC_DOMAIN ??
  process.env.NEXT_PUBLIC_R2_PUBLIC_DOMAIN ??
  ""
).trim().replace(/\/+$/, "");

export function isR2Configured(): boolean {
  return Boolean(R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY);
}

let s3ClientInstance: S3Client | null = null;

export function getR2Client(): S3Client {
  if (!s3ClientInstance) {
    if (!isR2Configured()) {
      throw new Error(
        "Cloudflare R2 belum dikonfigurasi. Harap isi R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, dan R2_SECRET_ACCESS_KEY di environment variables Vercel / .env.local."
      );
    }

    s3ClientInstance = new S3Client({
      region: "auto",
      endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: R2_ACCESS_KEY_ID,
        secretAccessKey: R2_SECRET_ACCESS_KEY,
      },
    });
  }

  return s3ClientInstance;
}

export interface R2UploadResult {
  key: string;
  publicUrl: string;
}

export async function uploadBufferToR2(
  buffer: Buffer,
  key: string,
  contentType: string,
  bucketName?: string,
  publicDomain?: string
): Promise<R2UploadResult> {
  const client = getR2Client();
  const targetBucket = bucketName || R2_BUCKET_NAME;
  const targetDomain = (publicDomain || R2_PUBLIC_DOMAIN).trim().replace(/\/+$/, "");

  const command = new PutObjectCommand({
    Bucket: targetBucket,
    Key: key,
    Body: buffer,
    ContentType: contentType,
    // 7 days browser cache + immutable for fast CDN delivery
    CacheControl: "public, max-age=604800, immutable",
  });

  await client.send(command);

  const publicUrl = targetDomain
    ? `${targetDomain}/${key}`
    : `https://${targetBucket}.${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${key}`;

  return { key, publicUrl };
}

/**
 * Delete an object from Cloudflare R2 bucket.
 */
export async function deleteObjectFromR2(
  key: string,
  bucketName?: string
): Promise<boolean> {
  if (!isR2Configured()) return false;
  try {
    const client = getR2Client();
    const targetBucket = bucketName || R2_BUCKET_NAME;
    const command = new DeleteObjectCommand({
      Bucket: targetBucket,
      Key: key,
    });
    await client.send(command);
    return true;
  } catch (err: any) {
    console.warn(
      `Failed to delete object "${key}" from R2 bucket "${bucketName}":`,
      err.message
    );
    return false;
  }
}
