-- =============================================================================
-- OPTIK I SEE YOU - MARKETPLACE POSTGRESQL SCHEMA (SUPABASE)
-- Migration: 20261123_marketplace_schema.sql
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. MARKETPLACE PRODUCTS
CREATE TABLE IF NOT EXISTS marketplace_products (
  id TEXT PRIMARY KEY,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  collection_id TEXT,
  collection_name TEXT,
  shape TEXT NOT NULL,
  material TEXT,
  dimensions JSONB,
  colors JSONB NOT NULL DEFAULT '[]'::jsonb,
  base_price NUMERIC NOT NULL DEFAULT 0,
  promotional_price NUMERIC,
  cover_image TEXT NOT NULL,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  lifestyle_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  specs_image TEXT,
  description TEXT NOT NULL,
  style TEXT,
  ar_asset_id TEXT,
  glasses_id TEXT,
  recommended_for JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_marketplace_eligible BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_new_arrival BOOLEAN NOT NULL DEFAULT false,
  total_stock INT NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. MARKETPLACE VARIANTS
CREATE TABLE IF NOT EXISTS marketplace_variants (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES marketplace_products(id) ON DELETE CASCADE,
  color_name TEXT NOT NULL,
  color_hex TEXT,
  variant_sku TEXT UNIQUE NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  reserved_stock INT NOT NULL DEFAULT 0,
  image TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. MARKETPLACE LENS OPTIONS
CREATE TABLE IF NOT EXISTS marketplace_lens_options (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  description TEXT NOT NULL,
  price NUMERIC NOT NULL DEFAULT 0,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  badge TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. MARKETPLACE ORDERS
CREATE TABLE IF NOT EXISTS marketplace_orders (
  id TEXT PRIMARY KEY,
  order_code TEXT UNIQUE NOT NULL,
  tracking_token_hash TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  province TEXT NOT NULL,
  city TEXT NOT NULL,
  district TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  full_address TEXT NOT NULL,
  delivery_notes TEXT,
  subtotal NUMERIC NOT NULL,
  discount NUMERIC NOT NULL DEFAULT 0,
  shipping_cost NUMERIC NOT NULL DEFAULT 0,
  courier_name TEXT NOT NULL DEFAULT 'JNE',
  courier_service TEXT NOT NULL DEFAULT 'Reguler',
  grand_total NUMERIC NOT NULL,
  order_status TEXT NOT NULL DEFAULT 'WAITING_PAYMENT' 
    CHECK (order_status IN ('WAITING_PAYMENT', 'PAID', 'PROCESSING', 'PACKED', 'SHIPPED', 'COMPLETED', 'CANCELLED')),
  payment_method TEXT NOT NULL DEFAULT 'QRIS' 
    CHECK (payment_method IN ('QRIS', 'BCA_TRANSFER')),
  payment_status TEXT NOT NULL DEFAULT 'PENDING' 
    CHECK (payment_status IN ('PENDING', 'PAID', 'REJECTED', 'REFUNDED')),
  payment_proof_url TEXT,
  qris_reference TEXT,
  tracking_number TEXT,
  tracking_url TEXT,
  shipped_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  cancellation_reason TEXT,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. MARKETPLACE ORDER ITEMS
CREATE TABLE IF NOT EXISTS marketplace_order_items (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES marketplace_orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  product_slug TEXT NOT NULL,
  product_image TEXT NOT NULL,
  variant_id TEXT NOT NULL,
  variant_color TEXT NOT NULL,
  variant_sku TEXT NOT NULL,
  unit_price NUMERIC NOT NULL,
  lens_option_id TEXT,
  lens_option_name TEXT,
  lens_price NUMERIC NOT NULL DEFAULT 0,
  quantity INT NOT NULL DEFAULT 1,
  total_price NUMERIC NOT NULL,
  prescription_type TEXT DEFAULT 'none',
  manual_prescription JSONB,
  prescription_file JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. MARKETPLACE FRAME REQUESTS
CREATE TABLE IF NOT EXISTS marketplace_frame_requests (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  brand TEXT,
  model_description TEXT NOT NULL,
  shape TEXT,
  preferred_color TEXT,
  budget_range TEXT,
  reference_image_url TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'NEW' 
    CHECK (status IN ('NEW', 'SEARCHING', 'AVAILABLE', 'UNAVAILABLE', 'COMPLETED')),
  assigned_cs TEXT,
  internal_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. MARKETPLACE INVENTORY LEDGER
CREATE TABLE IF NOT EXISTS marketplace_inventory_ledger (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  variant_id TEXT NOT NULL,
  change_qty INT NOT NULL,
  balance_after INT NOT NULL,
  change_type TEXT NOT NULL, -- 'order_placed', 'order_cancelled', 'manual_adjustment', 'restock'
  reference_id TEXT,
  actor_id TEXT,
  actor_email TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. MARKETPLACE SETTINGS
CREATE TABLE IF NOT EXISTS marketplace_settings (
  id TEXT PRIMARY KEY DEFAULT 'global_settings',
  qris_image_url TEXT NOT NULL,
  qris_merchant_name TEXT NOT NULL DEFAULT 'OPTIK I SEE YOU',
  bca_account_number TEXT NOT NULL DEFAULT '0462207903',
  bca_account_name TEXT NOT NULL DEFAULT 'ERLINA SETIANI',
  cs_whatsapp_number TEXT NOT NULL DEFAULT '628214601328',
  payment_timeout_hours INT NOT NULL DEFAULT 24,
  shipping_mode TEXT NOT NULL DEFAULT 'manual',
  manual_shipping_fee NUMERIC NOT NULL DEFAULT 15000,
  free_shipping_threshold NUMERIC NOT NULL DEFAULT 500000,
  supported_couriers JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT
);

-- 9. INDEXES
CREATE INDEX IF NOT EXISTS idx_mk_products_slug ON marketplace_products(slug);
CREATE INDEX IF NOT EXISTS idx_mk_products_shape ON marketplace_products(shape);
CREATE INDEX IF NOT EXISTS idx_mk_products_eligible ON marketplace_products(is_marketplace_eligible);
CREATE INDEX IF NOT EXISTS idx_mk_variants_product ON marketplace_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_mk_orders_code ON marketplace_orders(order_code);
CREATE INDEX IF NOT EXISTS idx_mk_orders_status ON marketplace_orders(order_status);
CREATE INDEX IF NOT EXISTS idx_mk_orders_created ON marketplace_orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mk_order_items_order ON marketplace_order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_mk_ledger_variant ON marketplace_inventory_ledger(variant_id);

-- 10. ROW LEVEL SECURITY (RLS)
ALTER TABLE marketplace_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_lens_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_frame_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_inventory_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE marketplace_settings ENABLE ROW LEVEL SECURITY;

-- Public can read active products, variants, lens options, and public store settings
CREATE POLICY "Public read eligible products" ON marketplace_products
  FOR SELECT USING (is_marketplace_eligible = true);

CREATE POLICY "Public read active variants" ON marketplace_variants
  FOR SELECT USING (is_active = true);

CREATE POLICY "Public read active lens options" ON marketplace_lens_options
  FOR SELECT USING (is_active = true);

CREATE POLICY "Public read marketplace settings" ON marketplace_settings
  FOR SELECT USING (true);

-- Service role has full access (Next.js server-side operations)
CREATE POLICY "Service role full access marketplace_products" ON marketplace_products FOR ALL USING (true);
CREATE POLICY "Service role full access marketplace_variants" ON marketplace_variants FOR ALL USING (true);
CREATE POLICY "Service role full access marketplace_lens_options" ON marketplace_lens_options FOR ALL USING (true);
CREATE POLICY "Service role full access marketplace_orders" ON marketplace_orders FOR ALL USING (true);
CREATE POLICY "Service role full access marketplace_order_items" ON marketplace_order_items FOR ALL USING (true);
CREATE POLICY "Service role full access marketplace_frame_requests" ON marketplace_frame_requests FOR ALL USING (true);
CREATE POLICY "Service role full access marketplace_inventory_ledger" ON marketplace_inventory_ledger FOR ALL USING (true);
CREATE POLICY "Service role full access marketplace_settings" ON marketplace_settings FOR ALL USING (true);
