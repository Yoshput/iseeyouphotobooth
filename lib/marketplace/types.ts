import { ProductColorVariant, ProductDimensions } from "@/lib/catalog";

export interface MarketplaceVariant {
  id: string;
  productId: string;
  colorName: string;
  colorHex?: string;
  variantSku: string;
  stock: number;
  reservedStock?: number;
  image?: string;
  isActive: boolean;
  updatedAt?: string;
}

export interface MarketplaceProduct {
  id: string;
  sku: string;
  name: string;
  slug: string;
  collectionId?: string;
  collectionName?: string;
  shape: string;
  material?: string;
  dimensions?: ProductDimensions;
  colors: ProductColorVariant[];
  basePrice: number;
  promotionalPrice?: number;
  coverImage: string;
  images: string[];
  lifestyleImages?: string[];
  specsImage?: string;
  description: string;
  style?: string;
  arAssetId?: string;
  glassesId?: string;
  recommendedFor?: string[];
  isMarketplaceEligible: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
  soldCount?: number;
  totalStock: number;
  variants: MarketplaceVariant[];
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export type LensType =
  | "frame_only"
  | "single_vision"
  | "bifocal_progressive"
  | "blueray"
  | "photochromic"
  | "antifog";

export interface LensOption {
  id: string;
  name: string;
  type: LensType;
  description: string;
  price: number;
  features: string[];
  badge?: string;
  tier?: "standard" | "premium";
  brandLogoUrl?: string;
  isActive: boolean;
  sortOrder: number;
}

export interface ManualPrescriptionData {
  odSph?: string;
  odCyl?: string;
  odAxis?: string;
  odAdd?: string;
  osSph?: string;
  osCyl?: string;
  osAxis?: string;
  osAdd?: string;
  pd?: string;
  notes?: string;
}

export interface PrescriptionFile {
  fileUrl: string;
  fileKey: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
}

export interface CustomerShippingAddress {
  fullName: string;
  phone: string;
  email?: string;
  province: string;
  city: string;
  district: string;
  subdistrict?: string; // Kelurahan / Desa
  postalCode: string;
  fullAddress: string;
  notes?: string;
  latitude?: number;
  longitude?: number;
  mapsUrl?: string;
}

export type OrderStatus =
  | "WAITING_PAYMENT"
  | "PAID"
  | "PROCESSING"
  | "PACKED"
  | "SHIPPED"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus = "PENDING" | "PAID" | "REJECTED" | "REFUNDED";
export type PaymentMethod = "QRIS" | "BCA_TRANSFER";

export interface MarketplaceOrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  productSlug: string;
  productImage: string;
  variantId: string;
  variantColor: string;
  variantSku: string;
  unitPrice: number;
  lensOptionId?: string;
  lensOptionName?: string;
  lensPrice: number;
  quantity: number;
  totalPrice: number;
  prescriptionType?: "none" | "manual" | "upload";
  manualPrescription?: ManualPrescriptionData;
  prescriptionManual?: ManualPrescriptionData;
  prescriptionFile?: PrescriptionFile;
}

export interface MarketplaceOrder {
  id: string;
  orderCode: string; // e.g. ISY-261123-A01
  trackingToken: string; // Random token for secure guest tracking
  customer: CustomerShippingAddress;
  items: MarketplaceOrderItem[];
  subtotal: number;
  discount: number;
  shippingCost: number;
  courierName: string;
  courierService: string;
  voucherCode?: string;
  grandTotal: number;
  orderStatus: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentProofUrl?: string;
  qrisReference?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  shippedAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MarketplaceSettings {
  qrisImageUrl: string;
  qrisMerchantName: string;
  bcaAccountNumber: string;
  bcaAccountName: string;
  csWhatsappNumber: string;
  paymentTimeoutHours: number;
  shippingMode: "manual" | "api";
  manualShippingFee: number;
  freeShippingThreshold: number;
  supportedCouriers: { id: string; name: string; services: string[] }[];
  updatedAt: string;
  updatedBy?: string;
}

export interface FrameRequest {
  id: string;
  customerName: string;
  whatsapp: string;
  brand?: string;
  modelDescription: string;
  shape?: string;
  preferredColor?: string;
  budgetRange?: string;
  referenceImageUrl?: string;
  notes?: string;
  status: "NEW" | "SEARCHING" | "AVAILABLE" | "UNAVAILABLE" | "COMPLETED";
  assignedCs?: string;
  internalNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryLedgerEntry {
  id: string;
  variantId: string;
  productName: string;
  variantColor: string;
  variantSku: string;
  changeQty: number;
  balanceAfter: number;
  changeType: "order_placed" | "order_cancelled" | "manual_adjustment" | "restock";
  referenceId?: string;
  actorId?: string;
  actorEmail?: string;
  notes?: string;
  createdAt: string;
}

export interface CartItem {
  id: string; // Unique cart item ID (productId + variantId + lensOptionId)
  productId: string;
  productSlug: string;
  productName: string;
  productImage: string;
  variantId: string;
  variantColor: string;
  variantSku: string;
  stock: number;
  price: number;
  originalPrice?: number;
  quantity: number;
  lensOptionId?: string;
  lensOptionName?: string;
  lensPrice?: number;
  purchaseType: "frame_only" | "frame_and_lens";
  prescriptionType?: "none" | "manual" | "upload";
  manualPrescription?: ManualPrescriptionData;
  prescriptionFile?: PrescriptionFile;
}
