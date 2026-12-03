-- ==============================================================================
-- DELICIOUS DELIGHT — SUPABASE 2-STEP COD E-COMMERCE SCHEMA (IDEMPOTENT)
-- Run in Supabase Dashboard -> SQL Editor. Safe to re-run.
-- Replace 'admin@deliciousdelight.com' with your real admin auth email.
-- ==============================================================================

-- 1. PRODUCTS TABLE ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id                    TEXT PRIMARY KEY,
  title                 TEXT NOT NULL,
  subtitle              TEXT,
  description           TEXT,
  price_in_cents        BIGINT NOT NULL DEFAULT 0,
  sale_price_in_cents   BIGINT,
  currency              TEXT NOT NULL DEFAULT 'qar',
  price_formatted       TEXT,
  sale_price_formatted  TEXT,
  image                 TEXT NOT NULL DEFAULT '',
  images                JSONB NOT NULL DEFAULT '[]'::jsonb,
  category_slug         TEXT NOT NULL DEFAULT 'cakes',
  badge                 TEXT,
  rating                NUMERIC DEFAULT 5.0,
  reviews_count         INTEGER DEFAULT 0,
  inventory_quantity    INTEGER DEFAULT 10,
  manage_inventory      BOOLEAN DEFAULT true,
  variants              JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS products_category_idx   ON public.products (category_slug);
CREATE INDEX IF NOT EXISTS products_created_at_idx ON public.products (created_at DESC);

-- 2. CATEGORIES TABLE ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
  id          TEXT PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  tagline     TEXT DEFAULT '',
  image       TEXT NOT NULL DEFAULT '',
  keywords    JSONB NOT NULL DEFAULT '[]'::jsonb,
  "isCustom"  BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. ORDERS TABLE --------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
  id                          TEXT PRIMARY KEY,
  ref                         TEXT NOT NULL UNIQUE,
  status                      TEXT NOT NULL DEFAULT 'pending_admin_review',
  customer                    JSONB NOT NULL DEFAULT '{}'::jsonb,
  items                       JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal_in_cents           BIGINT NOT NULL DEFAULT 0,
  subtotal_formatted          TEXT,
  delivery_charges_in_cents   BIGINT,
  delivery_charges_formatted  TEXT,
  total_in_cents              BIGINT NOT NULL DEFAULT 0,
  total_formatted             TEXT,
  payment_method              TEXT NOT NULL DEFAULT 'Cash on Delivery (COD)',
  admin_review_token          TEXT,
  invoice_sent_at             TIMESTAMPTZ,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS orders_created_at_idx ON public.orders (created_at DESC);
CREATE INDEX IF NOT EXISTS orders_status_idx     ON public.orders (status);

-- 4. UPDATED_AT TRIGGER --------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS products_set_updated_at ON public.products;
CREATE TRIGGER products_set_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS categories_set_updated_at ON public.categories;
CREATE TRIGGER categories_set_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS orders_set_updated_at ON public.orders;
CREATE TRIGGER orders_set_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. ROW LEVEL SECURITY (PRODUCTION HARDENED) ----------------------------------
ALTER TABLE public.products   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders     ENABLE ROW LEVEL SECURITY;

-- Public storefront read access
DROP POLICY IF EXISTS "Public can view products" ON public.products;
CREATE POLICY "Public can view products"
  ON public.products FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public can view categories" ON public.categories;
CREATE POLICY "Public can view categories"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (true);

-- Admin-only catalog management (initPlan-wrapped auth.jwt() for performance)
DROP POLICY IF EXISTS "Admin manages products" ON public.products;
CREATE POLICY "Admin manages products"
  ON public.products FOR ALL
  TO authenticated
  USING (((select auth.jwt()) ->> 'email') = 'admin@deliciousdelight.com')
  WITH CHECK (((select auth.jwt()) ->> 'email') = 'admin@deliciousdelight.com');

DROP POLICY IF EXISTS "Admin manages categories" ON public.categories;
CREATE POLICY "Admin manages categories"
  ON public.categories FOR ALL
  TO authenticated
  USING (((select auth.jwt()) ->> 'email') = 'admin@deliciousdelight.com')
  WITH CHECK (((select auth.jwt()) ->> 'email') = 'admin@deliciousdelight.com');

-- Orders: anyone can place a pending order; only admin reads/updates; no browser DELETE
GRANT INSERT ON public.orders TO anon;
GRANT SELECT, INSERT, UPDATE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;

DROP POLICY IF EXISTS "Customers can create orders" ON public.orders;
CREATE POLICY "Customers can create orders"
  ON public.orders FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'pending_admin_review');

DROP POLICY IF EXISTS "Admin reads orders" ON public.orders;
CREATE POLICY "Admin reads orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING (((select auth.jwt()) ->> 'email') = 'admin@deliciousdelight.com');

DROP POLICY IF EXISTS "Admin updates orders" ON public.orders;
CREATE POLICY "Admin updates orders"
  ON public.orders FOR UPDATE
  TO authenticated
  USING (((select auth.jwt()) ->> 'email') = 'admin@deliciousdelight.com')
  WITH CHECK (((select auth.jwt()) ->> 'email') = 'admin@deliciousdelight.com');

-- 6. STORAGE BUCKET FOR PRODUCT & CATEGORY IMAGES ------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public reads product images" ON storage.objects;
CREATE POLICY "Public reads product images"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Admin uploads product images" ON storage.objects;
CREATE POLICY "Admin uploads product images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'product-images'
    AND ((select auth.jwt()) ->> 'email') = 'admin@deliciousdelight.com'
  );

DROP POLICY IF EXISTS "Admin deletes product images" ON storage.objects;
CREATE POLICY "Admin deletes product images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'product-images'
    AND ((select auth.jwt()) ->> 'email') = 'admin@deliciousdelight.com'
  );

-- 7. SEED DEFAULT BAKERY CATEGORIES --------------------------------------------
INSERT INTO public.categories (id, slug, name, tagline, image, "isCustom")
VALUES
  ('cat-cakes', 'cakes', 'Cakes', 'Signature celebration cakes', '/images/cakes/chocolate-heart-truffle.jpeg', false),
  ('cat-bento', 'bento', 'Bento', 'Small cake, big feeling', '/images/bento/sweet-as-you-heart.jpeg', false),
  ('cat-cupcakes', 'cupcakes', 'Cupcakes', 'Little celebrations', '/images/cupcakes/blue-gold-floral-dozen.jpeg', false),
  ('cat-brownies', 'brownies', 'Brownies', 'Warm, fudgy squares', '', false),
  ('cat-cookies', 'cookies', 'Cookies', 'Baked golden, buttery', '', false)
ON CONFLICT (slug) DO NOTHING;

-- 8. REALTIME & SCHEMA CACHE REFRESH -------------------------------------------
-- Enable Realtime on products (also verify in Supabase Dashboard -> Replication):
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.products;

NOTIFY pgrst, 'reload schema';
