import { readStore, writeStore } from "@/lib/db/storage";
import { getFrames, addAuditLog } from "@/lib/db/repository";
import { FrameItem } from "@/lib/db/types";
import {
  MarketplaceProduct,
  MarketplaceVariant,
  LensOption,
  MarketplaceSettings,
  MarketplaceOrder,
  FrameRequest,
  InventoryLedgerEntry,
} from "./types";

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

// =============================================================================
// DEFAULT APPROVED LENS CATALOG
// =============================================================================
export const DEFAULT_LENS_OPTIONS: LensOption[] = [
  {
    id: "lens-frame-only",
    name: "Frame Saja (Tanpa Lensa Tambahan)",
    type: "frame_only",
    description: "Kacamata dikirim dengan lensa dummy bawaan pabrik. Cocok jika Anda ingin memasang lensa sendiri di cabang.",
    price: 0,
    features: ["Lensa dummy proteksi display", "Lapisan anti gores standar", "Siap pasang lensa di lab optik"],
    badge: "Paling Hemat",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "lens-single-vision-crmc",
    name: "Lensa Single Vision Standar (CRMC)",
    type: "single_vision",
    description: "Lensa mika optik dengan lapisan anti radiasi elektromagnetik (EMI) dan perlindungan sinar UV standar.",
    price: 150000,
    features: ["Untuk Minus, Plus, atau Silinder", "Lapisan Anti Pantul (Multi-Coating)", "Tahan Gores & Licin"],
    badge: "Favorit",
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "lens-blueray-protection",
    name: "Lensa Blueray Protection (Anti Radiasi Layar)",
    type: "blueray",
    description: "Lensa spesialis penyaring sinar biru (Blue Light Filter) berbahaya dari layar gadget, laptop, dan TV. Mata tidak mudah lelah.",
    price: 250000,
    features: ["Filter Radiasi Sinar Biru 420nm", "Mengurangi Mata Lelah & Kering", "Lapisan Super Hidrofobik"],
    badge: "Rekomendasi Kerja",
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "lens-photochromic-transition",
    name: "Lensa Photochromic Transition",
    type: "photochromic",
    description: "Lensa adaptif yang otomatis berubah warna menjadi gelap saat terpapar sinar matahari UV di luar ruangan, dan kembali bening di dalam ruangan.",
    price: 300000,
    features: ["Transisi Cepat Bening ke Gelap", "100% Proteksi UV400", "Solusi 2-in-1 Kacamata & Sunglasses"],
    badge: "Outdoor",
    isActive: true,
    sortOrder: 4,
  },
  {
    id: "lens-bluechromic-2in1",
    name: "Lensa Bluechromic Ultimate (Blueray + Photochromic)",
    type: "blueray",
    description: "Kombinasi terlengkap: Perlindungan penuh radiasi sinar biru gadget sekaligus transisi otomatis gelap saat kena sinar matahari.",
    price: 450000,
    features: ["Proteksi Ganda Blueray + UV400", "Transisi Cepat & Gelap Pekat", "Anti Radiasi Komputer & Panas Terik"],
    badge: "Best Seller",
    isActive: true,
    sortOrder: 5,
  },
  {
    id: "lens-antifog-blueray",
    name: "Lensa Antifog Blueray (Bebas Embun)",
    type: "antifog",
    description: "Lapisan mutakhir anti kabur dan anti embun saat minum kopi panas atau memakai masker, dilengkapi proteksi Blueray.",
    price: 400000,
    features: ["Bebas Embun Seketika", "Filter Sinar Biru Monitor", "Mudah Dibersihkan Tanpa Lap Khusus"],
    badge: "Promo Spesial",
    isActive: true,
    sortOrder: 6,
  },
  {
    id: "lens-progressive",
    name: "Lensa Progresif / 2 Fokus (Jauh & Dekat)",
    type: "bifocal_progressive",
    description: "Lensa multifokal tanpa batas garis nyata, memberikan penglihatan jernih untuk jarak jauh, menengah, dan baca dekat.",
    price: 550000,
    features: ["Tanpa Batas Garis Loncat", "Koreksi Jauh & Baca Dekat (Presbiopia)", "Penglihatan Alami & Nyaman"],
    badge: "Kenyamanan Total",
    isActive: true,
    sortOrder: 7,
  },
];

// =============================================================================
// DEFAULT MARKETPLACE SETTINGS
// =============================================================================
export const DEFAULT_MARKETPLACE_SETTINGS: MarketplaceSettings = {
  qrisImageUrl: "/marketplace/qris-iseeyou.svg",
  qrisMerchantName: "OPTIK I SEE YOU",
  bcaAccountNumber: "0462207903",
  bcaAccountName: "ERLINA SETIANI",
  csWhatsappNumber: "628214601328",
  paymentTimeoutHours: 24,
  shippingMode: "manual",
  manualShippingFee: 15000,
  freeShippingThreshold: 500000,
  supportedCouriers: [
    {
      id: "jne",
      name: "JNE Express",
      services: ["Reguler (2-3 hari kerja)", "YES - Yakin Esok Sampai (1 hari)"],
    },
    {
      id: "jnt",
      name: "J&T Express",
      services: ["EZ (Reguler 2-3 hari kerja)"],
    },
    {
      id: "sicepat",
      name: "SiCepat Ekspres",
      services: ["REG (Reguler 2-3 hari kerja)", "BEST - Besok Sampai Tujuan"],
    },
    {
      id: "pos",
      name: "POS Indonesia",
      services: ["Pos Kilat Khusus (2-4 hari)"],
    },
  ],
  updatedAt: new Date().toISOString(),
  updatedBy: "System",
};

// =============================================================================
// SEEDING LOGIC
// =============================================================================
export async function seedMarketplaceInitialDataIfNeeded() {
  // 1. Seed Settings
  const existingSettings = await readStore<MarketplaceSettings | null>("marketplace_settings", null);
  if (!existingSettings) {
    await writeStore("marketplace_settings", DEFAULT_MARKETPLACE_SETTINGS);
  } else {
    // Ensure BCA account information is synced if missing
    if (!existingSettings.bcaAccountNumber || !existingSettings.bcaAccountName) {
      existingSettings.bcaAccountNumber = "0462207903";
      existingSettings.bcaAccountName = "ERLINA SETIANI";
      existingSettings.csWhatsappNumber = "628214601328";
      await writeStore("marketplace_settings", existingSettings);
    }
  }

  // 2. Seed Lens Options
  const existingLenses = await readStore<LensOption[]>("marketplace_lenses", []);
  if (!existingLenses || existingLenses.length === 0) {
    await writeStore("marketplace_lenses", DEFAULT_LENS_OPTIONS);
  }

  // 3. Seed Marketplace Products from Existing Frames
  const existingProducts = await readStore<MarketplaceProduct[]>("marketplace_products", []);
  if (!existingProducts || existingProducts.length === 0) {
    const rawFrames = await getFrames();
    const seededProducts: MarketplaceProduct[] = [];

    // Fallback price generator based on collection / material
    const getCalculatedPrice = (frame: FrameItem): number => {
      if (frame.price && frame.price > 0) return frame.price;
      const lowerMat = (frame.material || "").toLowerCase();
      if (lowerMat.includes("titanium")) return 450000;
      if (lowerMat.includes("acetate") || lowerMat.includes("asetat")) return 350000;
      if (lowerMat.includes("metal")) return 280000;
      return 250000; // default affordable eyewear
    };

    let idx = 0;
    for (const frame of rawFrames) {
      idx++;
      const basePrice = getCalculatedPrice(frame);
      const isFeatured = idx <= 4;
      const isNewArrival = idx <= 6;
      const promoPrice = isFeatured ? Math.round(basePrice * 0.85) : undefined;

      // Generate variant stock records
      const variants: MarketplaceVariant[] = (frame.colors && frame.colors.length > 0
        ? frame.colors
        : [{ name: "Standard Black", hex: "#1C1C1C", image: frame.image }]
      ).map((color, vIdx) => ({
        id: `var-${frame.id}-${vIdx + 1}`,
        productId: frame.id,
        colorName: color.name,
        colorHex: color.hex,
        variantSku: `${frame.sku || `ISY-${frame.id.toUpperCase()}`}-${vIdx + 1}`,
        stock: 12 + ((idx * 3 + vIdx * 2) % 15), // realistic ready-stock (12 - 27 pcs)
        reservedStock: 0,
        image: color.image || frame.image,
        isActive: true,
      }));

      const totalStock = variants.reduce((sum, v) => sum + v.stock, 0);

      seededProducts.push({
        id: frame.id,
        sku: frame.sku || `ISY-${frame.id.toUpperCase()}`,
        name: frame.name,
        slug: slugify(frame.name) || frame.id,
        collectionId: frame.collection,
        collectionName: frame.collection,
        shape: frame.shape,
        material: frame.material || "High Quality Composite Acetate",
        dimensions: frame.dimensions,
        colors: frame.colors || [],
        basePrice,
        promotionalPrice: promoPrice,
        coverImage: frame.coverImage || frame.image,
        images: frame.images && frame.images.length > 0 ? frame.images : [frame.image],
        lifestyleImages: frame.lifestyleImages || [],
        specsImage: frame.specsImage,
        description:
          frame.description ||
          `Frame kacamata trendi ${frame.name} dengan material ringan berdaya tahan tinggi, engsel presisi, dan proporsi anatomis yang nyaman digunakan seharian.`,
        style: frame.style,
        arAssetId: frame.arAssetId,
        glassesId: frame.glassesId,
        recommendedFor: frame.recommendedFor || [],
        isMarketplaceEligible: frame.isPublished !== false,
        isFeatured,
        isNewArrival,
        totalStock,
        variants,
        sortOrder: frame.sortOrder || idx,
        createdAt: frame.createdAt || new Date().toISOString(),
        updatedAt: frame.updatedAt || new Date().toISOString(),
      });
    }

    await writeStore("marketplace_products", seededProducts);
  }
}

// =============================================================================
// REPOSITORY METHODS: PRODUCTS
// =============================================================================

export interface ProductFilterOptions {
  shape?: string;
  material?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  search?: string;
  sortBy?: "latest" | "price_asc" | "price_desc" | "popular";
  page?: number;
  limit?: number;
}

export async function getMarketplaceProducts(
  options?: ProductFilterOptions
): Promise<{ products: MarketplaceProduct[]; total: number }> {
  await seedMarketplaceInitialDataIfNeeded();
  let list = await readStore<MarketplaceProduct[]>("marketplace_products", []);

  // Filter only eligible products
  list = list.filter((p) => p.isMarketplaceEligible);

  // Shape filter
  if (options?.shape && options.shape !== "all") {
    const qShape = options.shape.toLowerCase();
    list = list.filter((p) => p.shape.toLowerCase().includes(qShape));
  }

  // Material filter
  if (options?.material && options.material !== "all") {
    const qMat = options.material.toLowerCase();
    list = list.filter((p) => (p.material || "").toLowerCase().includes(qMat));
  }

  // Color filter
  if (options?.color && options.color !== "all") {
    const qCol = options.color.toLowerCase();
    list = list.filter((p) =>
      p.colors.some((c) => c.name.toLowerCase().includes(qCol))
    );
  }

  // Price range filter
  if (options?.minPrice !== undefined && options.minPrice > 0) {
    list = list.filter((p) => (p.promotionalPrice || p.basePrice) >= options.minPrice!);
  }
  if (options?.maxPrice !== undefined && options.maxPrice > 0) {
    list = list.filter((p) => (p.promotionalPrice || p.basePrice) <= options.maxPrice!);
  }

  // In-stock only filter
  if (options?.inStockOnly) {
    list = list.filter((p) => p.totalStock > 0);
  }

  // Search keyword filter
  if (options?.search && options.search.trim() !== "") {
    const q = options.search.toLowerCase().trim();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.shape.toLowerCase().includes(q) ||
        (p.collectionName && p.collectionName.toLowerCase().includes(q)) ||
        p.description.toLowerCase().includes(q)
    );
  }

  // Sort
  if (options?.sortBy === "price_asc") {
    list.sort((a, b) => (a.promotionalPrice || a.basePrice) - (b.promotionalPrice || b.basePrice));
  } else if (options?.sortBy === "price_desc") {
    list.sort((a, b) => (b.promotionalPrice || b.basePrice) - (a.promotionalPrice || a.basePrice));
  } else if (options?.sortBy === "popular") {
    list.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
  } else {
    // Default latest
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  const total = list.length;

  // Pagination
  if (options?.page && options?.limit) {
    const start = (options.page - 1) * options.limit;
    list = list.slice(start, start + options.limit);
  }

  return { products: list, total };
}

export async function getMarketplaceProductBySlug(
  slug: string
): Promise<MarketplaceProduct | null> {
  await seedMarketplaceInitialDataIfNeeded();
  const list = await readStore<MarketplaceProduct[]>("marketplace_products", []);
  const cleanSlug = slugify(slug);
  return (
    list.find(
      (p) =>
        p.slug === cleanSlug ||
        slugify(p.name) === cleanSlug ||
        p.id.toLowerCase() === slug.toLowerCase()
    ) || null
  );
}

export async function getMarketplaceProductById(
  id: string
): Promise<MarketplaceProduct | null> {
  await seedMarketplaceInitialDataIfNeeded();
  const list = await readStore<MarketplaceProduct[]>("marketplace_products", []);
  return list.find((p) => p.id === id) || null;
}

export async function getFeaturedMarketplaceProducts(
  limit: number = 4
): Promise<MarketplaceProduct[]> {
  const { products } = await getMarketplaceProducts();
  const featured = products.filter((p) => p.isFeatured);
  return featured.length > 0 ? featured.slice(0, limit) : products.slice(0, limit);
}

export async function getNewArrivalProducts(
  limit: number = 8
): Promise<MarketplaceProduct[]> {
  const { products } = await getMarketplaceProducts({ sortBy: "latest" });
  return products.slice(0, limit);
}

export async function getLensOptions(): Promise<LensOption[]> {
  await seedMarketplaceInitialDataIfNeeded();
  const options = await readStore<LensOption[]>("marketplace_lenses", DEFAULT_LENS_OPTIONS);
  return options.filter((l) => l.isActive).sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getMarketplaceSettings(): Promise<MarketplaceSettings> {
  await seedMarketplaceInitialDataIfNeeded();
  return await readStore<MarketplaceSettings>(
    "marketplace_settings",
    DEFAULT_MARKETPLACE_SETTINGS
  );
}

export async function saveMarketplaceSettings(
  settings: MarketplaceSettings
): Promise<MarketplaceSettings> {
  settings.updatedAt = new Date().toISOString();
  await writeStore("marketplace_settings", settings);
  return settings;
}

// =============================================================================
// ORDERS AND FRAME REQUESTS STORE
// =============================================================================

export async function getMarketplaceOrders(): Promise<MarketplaceOrder[]> {
  return await readStore<MarketplaceOrder[]>("marketplace_orders", []);
}

export async function getMarketplaceOrderByCode(
  orderCode: string
): Promise<MarketplaceOrder | null> {
  const orders = await getMarketplaceOrders();
  const clean = orderCode.toUpperCase().trim();
  return orders.find((o) => o.orderCode.toUpperCase() === clean) || null;
}

export async function findMarketplaceOrderForTracking(
  query: string
): Promise<MarketplaceOrder | null> {
  const orders = await getMarketplaceOrders();
  const cleanQuery = query.trim().toUpperCase();
  const cleanPhone = query.trim().replace(/[^0-9]/g, "");

  return (
    orders.find((o) => {
      if (o.orderCode.toUpperCase() === cleanQuery) return true;
      if (cleanPhone.length >= 8) {
        const normQuery = cleanPhone.replace(/^(0|62)/, "");
        const normOrder = (o.customer?.phone || "").replace(/[^0-9]/g, "").replace(/^(0|62)/, "");
        if (normQuery && normOrder && (normQuery === normOrder || normOrder.endsWith(normQuery) || normQuery.endsWith(normOrder))) {
          return true;
        }
      }
      return false;
    }) || null
  );
}

export async function getMarketplaceOrderByToken(
  orderCode: string,
  token: string
): Promise<MarketplaceOrder | null> {
  const order = await getMarketplaceOrderByCode(orderCode);
  if (!order) return null;
  if (order.trackingToken === token.trim()) return order;
  return null;
}

export async function saveMarketplaceOrder(
  order: MarketplaceOrder
): Promise<MarketplaceOrder> {
  const orders = await getMarketplaceOrders();
  const idx = orders.findIndex((o) => o.id === order.id || o.orderCode === order.orderCode);
  order.updatedAt = new Date().toISOString();

  if (idx >= 0) {
    orders[idx] = { ...orders[idx], ...order };
  } else {
    order.createdAt = new Date().toISOString();
    orders.unshift(order);
  }

  await writeStore("marketplace_orders", orders);
  return order;
}

export async function getFrameRequests(): Promise<FrameRequest[]> {
  return await readStore<FrameRequest[]>("marketplace_frame_requests", []);
}

export async function saveFrameRequest(
  request: FrameRequest
): Promise<FrameRequest> {
  const requests = await getFrameRequests();
  const idx = requests.findIndex((r) => r.id === request.id);
  request.updatedAt = new Date().toISOString();

  if (idx >= 0) {
    requests[idx] = { ...requests[idx], ...request };
  } else {
    request.createdAt = new Date().toISOString();
    requests.unshift(request);
  }

  await writeStore("marketplace_frame_requests", requests);
  return request;
}

// =============================================================================
// ADMIN OPERATIONS: PRODUCTS, VARIANTS, STOCK, LENSES & AUDIT
// =============================================================================

export interface ActorInfo {
  userId?: string;
  userName?: string;
  userEmail: string;
  ipAddress?: string;
  userAgent?: string;
}

export async function saveMarketplaceProduct(
  product: MarketplaceProduct,
  actor?: ActorInfo
): Promise<MarketplaceProduct> {
  await seedMarketplaceInitialDataIfNeeded();
  const products = await readStore<MarketplaceProduct[]>("marketplace_products", []);
  const idx = products.findIndex((p) => p.id === product.id);

  // Recalculate totalStock from variants
  if (product.variants && product.variants.length > 0) {
    product.totalStock = product.variants.reduce((sum, v) => sum + (v.stock || 0), 0);
  }

  product.updatedAt = new Date().toISOString();
  const isNew = idx < 0;

  if (isNew) {
    product.createdAt = new Date().toISOString();
    products.unshift(product);
  } else {
    products[idx] = { ...products[idx], ...product };
  }

  await writeStore("marketplace_products", products);

  if (actor) {
    await addAuditLog({
      userId: actor.userId,
      userName: actor.userName,
      userEmail: actor.userEmail,
      action: isNew ? "create" : "update",
      module: "marketplace",
      targetId: product.id,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
      details: {
        productName: product.name,
        sku: product.sku,
        basePrice: product.basePrice,
        promotionalPrice: product.promotionalPrice,
        totalStock: product.totalStock,
        variantsCount: product.variants?.length || 0,
      },
    });
  }

  return product;
}

export async function deleteMarketplaceProduct(
  productId: string,
  actor?: ActorInfo
): Promise<boolean> {
  await seedMarketplaceInitialDataIfNeeded();
  const products = await readStore<MarketplaceProduct[]>("marketplace_products", []);
  const target = products.find((p) => p.id === productId);
  if (!target) return false;

  const filtered = products.filter((p) => p.id !== productId);
  await writeStore("marketplace_products", filtered);

  if (actor) {
    await addAuditLog({
      userId: actor.userId,
      userName: actor.userName,
      userEmail: actor.userEmail,
      action: "delete",
      module: "marketplace",
      targetId: productId,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
      details: { productName: target.name, sku: target.sku },
    });
  }

  return true;
}

export async function getInventoryLedger(): Promise<InventoryLedgerEntry[]> {
  return await readStore<InventoryLedgerEntry[]>("marketplace_inventory_ledger", []);
}

export async function updateMarketplaceVariantStock(
  productId: string,
  variantId: string,
  newStock: number,
  changeType: "order_placed" | "order_cancelled" | "manual_adjustment" | "restock",
  notes?: string,
  actor?: ActorInfo
): Promise<{ success: boolean; updatedStock: number }> {
  await seedMarketplaceInitialDataIfNeeded();
  const products = await readStore<MarketplaceProduct[]>("marketplace_products", []);
  const product = products.find((p) => p.id === productId);
  if (!product) throw new Error("Produk tidak ditemukan");

  const variant = product.variants.find((v) => v.id === variantId);
  if (!variant) throw new Error("Varian tidak ditemukan");

  const oldStock = variant.stock;
  const changeQty = newStock - oldStock;
  variant.stock = Math.max(0, newStock);
  variant.updatedAt = new Date().toISOString();

  // Recalculate total product stock
  product.totalStock = product.variants.reduce((sum, v) => sum + (v.stock || 0), 0);
  product.updatedAt = new Date().toISOString();

  await writeStore("marketplace_products", products);

  // Record into inventory ledger
  const ledger = await getInventoryLedger();
  const ledgerEntry: InventoryLedgerEntry = {
    id: `led-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    variantId,
    productName: product.name,
    variantColor: variant.colorName,
    variantSku: variant.variantSku,
    changeQty,
    balanceAfter: variant.stock,
    changeType,
    actorId: actor?.userId,
    actorEmail: actor?.userEmail,
    notes: notes || `Penyesuaian stok dari ${oldStock} ke ${variant.stock}`,
    createdAt: new Date().toISOString(),
  };
  ledger.unshift(ledgerEntry);
  await writeStore("marketplace_inventory_ledger", ledger.slice(0, 1000));

  if (actor) {
    await addAuditLog({
      userId: actor.userId,
      userName: actor.userName,
      userEmail: actor.userEmail,
      action: "stock_adjustment",
      module: "marketplace",
      targetId: variantId,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
      details: {
        productName: product.name,
        variantColor: variant.colorName,
        oldStock,
        newStock: variant.stock,
        changeQty,
        changeType,
        notes,
      },
    });
  }

  return { success: true, updatedStock: variant.stock };
}

export async function getAllLensOptions(): Promise<LensOption[]> {
  await seedMarketplaceInitialDataIfNeeded();
  const lenses = await readStore<LensOption[]>("marketplace_lenses", DEFAULT_LENS_OPTIONS);
  return lenses.sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function saveLensOption(
  lens: LensOption,
  actor?: ActorInfo
): Promise<LensOption> {
  await seedMarketplaceInitialDataIfNeeded();
  const lenses = await readStore<LensOption[]>("marketplace_lenses", DEFAULT_LENS_OPTIONS);
  const idx = lenses.findIndex((l) => l.id === lens.id);
  const isNew = idx < 0;

  if (isNew) {
    lenses.push(lens);
  } else {
    lenses[idx] = { ...lenses[idx], ...lens };
  }

  await writeStore("marketplace_lenses", lenses);

  if (actor) {
    await addAuditLog({
      userId: actor.userId,
      userName: actor.userName,
      userEmail: actor.userEmail,
      action: isNew ? "create_lens" : "update_lens",
      module: "marketplace",
      targetId: lens.id,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
      details: { lensName: lens.name, price: lens.price, isActive: lens.isActive },
    });
  }

  return lens;
}

export async function deleteLensOption(
  lensId: string,
  actor?: ActorInfo
): Promise<boolean> {
  await seedMarketplaceInitialDataIfNeeded();
  const lenses = await readStore<LensOption[]>("marketplace_lenses", DEFAULT_LENS_OPTIONS);
  const target = lenses.find((l) => l.id === lensId);
  if (!target) return false;

  const filtered = lenses.filter((l) => l.id !== lensId);
  await writeStore("marketplace_lenses", filtered);

  if (actor) {
    await addAuditLog({
      userId: actor.userId,
      userName: actor.userName,
      userEmail: actor.userEmail,
      action: "delete_lens",
      module: "marketplace",
      targetId: lensId,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
      details: { lensName: target.name },
    });
  }

  return true;
}

// =============================================================================
// ADMIN ORDER MANAGEMENT & CS VERIFICATION
// =============================================================================

export async function verifyMarketplacePayment(
  orderId: string,
  actor?: ActorInfo,
  notes?: string
): Promise<MarketplaceOrder> {
  const orders = await getMarketplaceOrders();
  const idx = orders.findIndex((o) => o.id === orderId || o.orderCode === orderId);
  if (idx < 0) throw new Error("Pesanan tidak ditemukan");

  const order = orders[idx];
  order.paymentStatus = "PAID";
  // Transition to PROCESSING (Diproses Lab Lensa)
  order.orderStatus = "PROCESSING";
  order.adminNotes = notes || (order.adminNotes ? `${order.adminNotes} | Pembayaran di-ACC oleh CS (${actor?.userName || actor?.userEmail || "Admin CS"})` : `Pembayaran di-ACC oleh CS (${actor?.userName || actor?.userEmail || "Admin CS"})`);
  order.updatedAt = new Date().toISOString();

  orders[idx] = order;
  await writeStore("marketplace_orders", orders);

  if (actor) {
    await addAuditLog({
      userId: actor.userId,
      userName: actor.userName,
      userEmail: actor.userEmail,
      action: "verify_payment",
      module: "marketplace",
      targetId: order.orderCode,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
      details: {
        orderCode: order.orderCode,
        customerName: order.customer.fullName,
        grandTotal: order.grandTotal,
        paymentMethod: order.paymentMethod,
        notes,
      },
    });
  }

  return order;
}

export async function updateMarketplaceOrderStatus(
  orderId: string,
  newStatus: MarketplaceOrder["orderStatus"],
  extra?: {
    trackingNumber?: string;
    courierName?: string;
    adminNotes?: string;
    cancellationReason?: string;
  },
  actor?: ActorInfo
): Promise<MarketplaceOrder> {
  const orders = await getMarketplaceOrders();
  const idx = orders.findIndex((o) => o.id === orderId || o.orderCode === orderId);
  if (idx < 0) throw new Error("Pesanan tidak ditemukan");

  const order = orders[idx];
  const oldStatus = order.orderStatus;
  order.orderStatus = newStatus;
  order.updatedAt = new Date().toISOString();

  if (extra?.trackingNumber) {
    order.trackingNumber = extra.trackingNumber;
    order.shippedAt = new Date().toISOString();
  }
  if (extra?.courierName) {
    order.courierName = extra.courierName;
  }
  if (extra?.adminNotes) {
    order.adminNotes = extra.adminNotes;
  }
  if (extra?.cancellationReason) {
    order.cancellationReason = extra.cancellationReason;
    order.cancelledAt = new Date().toISOString();
  }
  if (newStatus === "COMPLETED") {
    order.deliveredAt = new Date().toISOString();
  }

  orders[idx] = order;
  await writeStore("marketplace_orders", orders);

  if (actor) {
    await addAuditLog({
      userId: actor.userId,
      userName: actor.userName,
      userEmail: actor.userEmail,
      action: "update_order_status",
      module: "marketplace",
      targetId: order.orderCode,
      ipAddress: actor.ipAddress,
      userAgent: actor.userAgent,
      details: {
        orderCode: order.orderCode,
        customerName: order.customer.fullName,
        oldStatus,
        newStatus,
        trackingNumber: extra?.trackingNumber,
        notes: extra?.adminNotes,
      },
    });
  }

  return order;
}
