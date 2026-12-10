export interface PriceColorLabel {
  id: string;
  labelName: string;
  colorHex: string;
  price: number;
  priceFormatted: string;
}

export const PRICELIST_COLOR_LABELS: PriceColorLabel[] = [
  { id: "lbl-99k", labelName: "Abu Muda", colorHex: "#E5E2DC", price: 99000, priceFormatted: "IDR 99.000" },
  { id: "lbl-109k", labelName: "Abu-Abu", colorHex: "#7A7D80", price: 109000, priceFormatted: "IDR 109.000" },
  { id: "lbl-119k", labelName: "Hitam", colorHex: "#182028", price: 119000, priceFormatted: "IDR 119.000" },
  { id: "lbl-129k", labelName: "Hijau Mint", colorHex: "#C5E3CD", price: 129000, priceFormatted: "IDR 129.000" },
  { id: "lbl-139k", labelName: "Hijau Terang", colorHex: "#089E44", price: 139000, priceFormatted: "IDR 139.000" },
  { id: "lbl-149k", labelName: "Hijau Tua", colorHex: "#0A4F32", price: 149000, priceFormatted: "IDR 149.000" },
  { id: "lbl-159k", labelName: "Biru Muda", colorHex: "#8CD2EA", price: 159000, priceFormatted: "IDR 159.000" },
  { id: "lbl-179k", labelName: "Biru Cerah", colorHex: "#007AC2", price: 179000, priceFormatted: "IDR 179.000" },
  { id: "lbl-199k", labelName: "Biru Navy", colorHex: "#282D78", price: 199000, priceFormatted: "IDR 199.000" },
  { id: "lbl-219k", labelName: "Pink Muda", colorHex: "#F4A2C4", price: 219000, priceFormatted: "IDR 219.000" },
  { id: "lbl-249k", labelName: "Merah Coral", colorHex: "#F44E5F", price: 249000, priceFormatted: "IDR 249.000" },
  { id: "lbl-279k", labelName: "Merah Tua", colorHex: "#9E1718", price: 279000, priceFormatted: "IDR 279.000" },
  { id: "lbl-309k", labelName: "Kuning Muda", colorHex: "#FBF3A4", price: 309000, priceFormatted: "IDR 309.000" },
  { id: "lbl-349k", labelName: "Kuning Terang", colorHex: "#FAEB00", price: 349000, priceFormatted: "IDR 349.000" },
  { id: "lbl-389k", labelName: "Oranye", colorHex: "#F58220", price: 389000, priceFormatted: "IDR 389.000" },
];

export type CatalogPhotoStatus =
  | "Belum Difoto"
  | "Sudah Difoto"
  | "Siap Try-On"
  | "Selesai";

export interface CatalogPhotoRecord {
  id: string;
  code: string;
  shape?: string;
  frameColor?: string;
  priceLabelId: string;
  priceLabelName: string;
  priceColorHex: string;
  price: number;
  dimensionsCm: {
    lebarLensa: string;
    lebarFrameDepan: string;
    tinggiKacamata: string;
    jarakHidung: string;
    panjangGagang: string;
  };
  driveAssetLink?: string;
  status: CatalogPhotoStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}
