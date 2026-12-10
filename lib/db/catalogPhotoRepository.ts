/**
 * lib/db/catalogPhotoRepository.ts
 *
 * Repository for "Data Foto Katalog Kacamata" in Admin CMS.
 * Stores frame codes, color-coded price labels (from Pricelist Frame),
 * cm dimensions, Google Drive asset links for photos & Try-On, and workflow status.
 */

import { readStore, writeStore, invalidateStoreCache } from "@/lib/db/storage";
import {
  PRICELIST_COLOR_LABELS,
  CatalogPhotoStatus,
  CatalogPhotoRecord,
  PriceColorLabel,
} from "@/lib/db/catalogPhotoTypes";

export { PRICELIST_COLOR_LABELS };
export type { CatalogPhotoStatus, CatalogPhotoRecord, PriceColorLabel };

const STORE_KEY = "catalog_photo_records";

export async function getCatalogPhotoRecords(fresh = false): Promise<CatalogPhotoRecord[]> {
  if (fresh) {
    invalidateStoreCache(STORE_KEY);
  }
  return readStore<CatalogPhotoRecord[]>(STORE_KEY, []);
}

export async function saveCatalogPhotoRecord(
  input: Omit<CatalogPhotoRecord, "id" | "createdAt" | "updatedAt"> & {
    id?: string;
  }
): Promise<CatalogPhotoRecord> {
  const all = await getCatalogPhotoRecords();
  const now = new Date().toISOString();
  const isCustom = input.priceLabelId === "custom";
  const matchedLabel =
    PRICELIST_COLOR_LABELS.find((l) => l.id === input.priceLabelId) ||
    PRICELIST_COLOR_LABELS[0];

  const resolvedLabelId = isCustom ? "custom" : matchedLabel.id;
  const resolvedLabelName = isCustom ? "Custom" : matchedLabel.labelName;
  const resolvedColorHex = isCustom ? "#64748B" : matchedLabel.colorHex;
  const resolvedPrice = isCustom
    ? Math.max(0, Number(input.price) || 0)
    : matchedLabel.price;

  if (input.id) {
    const idx = all.findIndex((r) => r.id === input.id);
    if (idx !== -1) {
      const updated: CatalogPhotoRecord = {
        ...all[idx],
        code: input.code.trim().toUpperCase(),
        shape: input.shape?.trim() || "",
        frameColor: input.frameColor?.trim() || "",
        priceLabelId: resolvedLabelId,
        priceLabelName: resolvedLabelName,
        priceColorHex: resolvedColorHex,
        price: resolvedPrice,
        dimensionsCm: input.dimensionsCm,
        driveAssetLink: input.driveAssetLink?.trim() || "",
        status: input.status || "Belum Difoto",
        notes: input.notes?.trim() || "",
        updatedAt: now,
      };
      all[idx] = updated;
      await writeStore(STORE_KEY, all);
      return updated;
    }
  }

  const created: CatalogPhotoRecord = {
    id: `catphoto-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    code: input.code.trim().toUpperCase(),
    shape: input.shape?.trim() || "",
    frameColor: input.frameColor?.trim() || "",
    priceLabelId: resolvedLabelId,
    priceLabelName: resolvedLabelName,
    priceColorHex: resolvedColorHex,
    price: resolvedPrice,
    dimensionsCm: input.dimensionsCm,
    driveAssetLink: input.driveAssetLink?.trim() || "",
    status: input.status || "Belum Difoto",
    notes: input.notes?.trim() || "",
    createdAt: now,
    updatedAt: now,
  };

  all.unshift(created);
  await writeStore(STORE_KEY, all);
  return created;
}

export async function deleteCatalogPhotoRecord(id: string): Promise<boolean> {
  const all = await getCatalogPhotoRecords();
  const next = all.filter((r) => r.id !== id);
  if (next.length === all.length) return false;
  await writeStore(STORE_KEY, next);
  return true;
}
