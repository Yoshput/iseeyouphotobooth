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
import { CLEAN_STUDIO_PRODUCTS } from "./clean-catalog-seed";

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
    name: "Frame Saja",
    type: "frame_only",
    description: "Frame saja tanpa pasang lensa resep.",
    price: 0,
    features: ["Frame standar pabrik"],
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "lens-std-crmc",
    name: "Lensa Standar - CRMC",
    type: "single_vision",
    tier: "standard",
    badge: "Lensa Standar",
    description: "Lensa standar anti radiasi 30%. Harga sudah termasuk paket lengkap hingga Mata Minus dan Silinder.",
    price: 90000,
    features: [
      "Anti radiasi standar 30%",
      "Mata Normal: Rp70.000 • Minus/Plus: Rp80.000",
      "Silinder: Rp85.000 • Minus & Silinder: Rp90.000",
    ],
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "lens-std-blueray",
    name: "Lensa Standar - Blueray",
    type: "blueray",
    tier: "standard",
    badge: "Lensa Standar",
    description: "Lensa anti radiasi 95% + sinar biru, sangat baik dipakai sehari-hari untuk yang sering di depan komputer atau HP.",
    price: 170000,
    features: [
      "Anti radiasi 95% + filter sinar biru",
      "Mata Normal: Rp150.000 • Minus/Plus: Rp160.000",
      "Silinder: Rp165.000 • Minus & Silinder: Rp170.000",
    ],
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "lens-std-photokromik",
    name: "Lensa Standar - Photokromik",
    type: "photochromic",
    tier: "standard",
    badge: "Lensa Standar",
    description: "Lensa anti radiasi anti UV: dapat berubah menjadi HITAM secara otomatis jika terkena sinar matahari dan kembali jernih di dalam ruangan.",
    price: 195000,
    features: [
      "Anti radiasi UV & berubah gelap otomatis",
      "Mata Normal: Rp175.000 • Minus: Rp185.000 • Plus: Rp225.000",
      "Silinder: Rp190.000 • Minus & Silinder: Rp195.000",
    ],
    isActive: true,
    sortOrder: 4,
  },
  {
    id: "lens-std-photobrown",
    name: "Lensa Standar - Photobrown",
    type: "photochromic",
    tier: "standard",
    badge: "Lensa Standar",
    description: "Lensa anti radiasi anti UV yang dapat berubah menjadi COKLAT secara otomatis saat terkena sinar matahari.",
    price: 215000,
    features: [
      "Anti radiasi UV & berubah coklat otomatis",
      "Mata Normal: Rp195.000 • Minus: Rp205.000",
      "Silinder: Rp210.000 • Minus & Silinder: Rp215.000",
    ],
    isActive: true,
    sortOrder: 5,
  },
  {
    id: "lens-std-bluekromik",
    name: "Lensa Standar - Bluekromik",
    type: "blueray",
    tier: "standard",
    badge: "Lensa Standar",
    description: "Gabungan antara lensa BLUERAY dan PHOTOKROMIK untuk perlindungan layar digital sekaligus sinar matahari.",
    price: 290000,
    features: [
      "2-in-1 Filter Blueray + Photokromik",
      "Mata Normal: Rp270.000 • Minus: Rp280.000 • Plus: Rp330.000",
      "Silinder: Rp285.000 • Minus & Silinder: Rp290.000",
    ],
    isActive: true,
    sortOrder: 6,
  },
  {
    id: "lens-std-bluekromik-drive",
    name: "Lensa Standar - Bluekromik Drive",
    type: "blueray",
    tier: "standard",
    badge: "Lensa Standar",
    description: "Gabungan antara lensa BLUERAY dan PHOTOKROMIK serta teknologi DRIVE anti silau lampu kendaraan.",
    price: 360000,
    features: [
      "Filter Blueray + Photokromik + Anti Silau Drive",
      "Mata Normal: Rp320.000 • Minus: Rp340.000 • Plus: Rp460.000",
      "Silinder: Rp350.000 • Minus & Silinder: Rp360.000",
    ],
    isActive: true,
    sortOrder: 7,
  },
  {
    id: "lens-prem-hoya-crmc",
    name: "CRMC - PREMIUM - HOYA",
    type: "single_vision",
    tier: "premium",
    badge: "Premium • HOYA",
    brandLogoUrl: "/marketplace/hoya-logo.svg",
    description: "Lensa HOYA FSV 1.56 HVP XP UV-420 dengan lapisan jernih, tahan gores, dan proteksi UV-420.",
    price: 350000,
    features: [
      "Seri: FSV 1.56 HVP XP UV-420 (ST)",
      "Sph: +2.00 s/d -6.00 | +2.25 s/d +4.00",
      "Cyl: s/d -2.00 (Max kombinasi -8.00)",
    ],
    isActive: true,
    sortOrder: 8,
  },
  {
    id: "lens-prem-hoya-blueray",
    name: "Blueray - PREMIUM - HOYA",
    type: "blueray",
    tier: "premium",
    badge: "Premium • HOYA",
    brandLogoUrl: "/marketplace/hoya-logo.svg",
    description: "Lensa HOYA FSV 1.55 HVP BP dengan proteksi Blue Control untuk kenyamanan kerja di depan layar.",
    price: 400000,
    features: [
      "Seri: FSV 1.55 HVP BP (ST)",
      "Sph: +2.00 s/d -6.00 | +2.25 s/d +4.00",
      "Cyl: s/d -2.00 (Max kombinasi -8.00)",
    ],
    isActive: true,
    sortOrder: 9,
  },
  {
    id: "lens-prem-hoya-photochromic",
    name: "PHOTOCHROMIC - PREMIUM - HOYA",
    type: "photochromic",
    tier: "premium",
    badge: "Premium • HOYA",
    brandLogoUrl: "/marketplace/hoya-logo.svg",
    description: "Lensa HOYA FSV 1.56 Asp HVP XP UV-420 Photogrey desain aspheris tipis & adaptif terhadap cahaya matahari.",
    price: 590000,
    features: [
      "Seri: FSV 1.56 Asp HVP XP UV-420 Photogrey (ST)",
      "Sph: Plano s/d -6.00 | -6.25 s/d -8.00",
      "Cyl: s/d -2.00 (Max kombinasi -8.00)",
    ],
    isActive: true,
    sortOrder: 10,
  },
  {
    id: "lens-prem-hoya-bluechromic",
    name: "BLUECHROMIC - PREMIUM - HOYA",
    type: "blueray",
    tier: "premium",
    badge: "Premium • HOYA",
    brandLogoUrl: "/marketplace/hoya-logo.svg",
    description: "Lensa HOYA FSV Asp 1.56 HVP SPF-BLUE XP UV-420 Photogrey kombinasi perlindungan sinar biru dan photogrey.",
    price: 690000,
    features: [
      "Seri: FSV Asp 1.56 HVP SPF-BLUE XP UV-420 Photogrey (ST)",
      "Sph: +2.00 s/d -6.00 | +2.25 s/d +4.00",
      "Cyl: s/d -2.00 (Max kombinasi -8.00)",
    ],
    isActive: true,
    sortOrder: 11,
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

  // Auto-sync to clean studio white-bg catalog (replaces legacy poster products or missing Try-On links)
  const hasLegacyProducts = list.some((p) => !p.id.startsWith("clean-frame-"));
  const missingTryOnLinks = !list.some((p) => p.id === "clean-frame-06" && p.glassesId === "cateye-lebar-real");
  const missingMlbbNames = !list.some((p) => p.id === "clean-frame-12" && p.name === "Immortality");
  if (list.length === 0 || hasLegacyProducts || missingTryOnLinks || missingMlbbNames) {
    list = CLEAN_STUDIO_PRODUCTS;
    await writeStore("marketplace_products", CLEAN_STUDIO_PRODUCTS);
  }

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
  let options = await readStore<LensOption[]>("marketplace_lenses", DEFAULT_LENS_OPTIONS);

  // Auto-sync legacy Single Vision / Dual Vision records to the new Lensa Standar & Lensa Premium (HOYA) pricelist
  const hasLegacyIds = options.some((l) => l.id === "lens-sv-crmc" || l.id === "lens-dv-crmc");
  const hasPremiumTier = options.some((l) => l.tier === "premium");
  if (hasLegacyIds || !hasPremiumTier) {
    options = DEFAULT_LENS_OPTIONS;
    await writeStore("marketplace_lenses", DEFAULT_LENS_OPTIONS);
  }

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
