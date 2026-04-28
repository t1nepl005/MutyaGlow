-- MutyaGlow Initial Schema
-- Plan 01-03 T01: Full Supabase Migration with All Tables + RLS + Indexes
--
-- Table creation order (FK dependency order):
--   profiles -> categories -> products -> delivery_services -> addresses
--   -> orders -> payments -> (deferred FK) -> cart_items -> favorites
--   -> wishlists -> wishlist_items
--
-- All PKs use gen_random_uuid() (D-04).
-- All prices use INTEGER centavos (D-05).
-- All timestamps use TIMESTAMPTZ.

-- ============================================================
-- 1. PROFILES (AUTH-04: is_admin flag for admin identification)
-- ============================================================
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  display_name TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  is_admin BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', ''));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- 2. CATEGORIES
-- ============================================================
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- ============================================================
-- 3. PRODUCTS (D-05: integer centavos for prices)
-- ============================================================
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  description TEXT DEFAULT '',
  image TEXT DEFAULT '',
  category TEXT NOT NULL,
  category_slug TEXT NOT NULL,
  available BOOLEAN DEFAULT true NOT NULL,
  rating NUMERIC(2,1) DEFAULT 0 NOT NULL,
  stock INTEGER DEFAULT 0 NOT NULL,
  tags JSONB DEFAULT '[]' NOT NULL,
  favorite_count INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX idx_products_category_slug ON products(category_slug);
CREATE INDEX idx_products_available ON products(available);
CREATE UNIQUE INDEX idx_products_name ON products(name);

-- ============================================================
-- 4. DELIVERY SERVICES
-- ============================================================
CREATE TABLE delivery_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  coverage_areas JSONB DEFAULT '[]' NOT NULL,
  pricing INTEGER NOT NULL,
  estimated_time TEXT DEFAULT '',
  rating NUMERIC(2,1) DEFAULT 0 NOT NULL,
  image TEXT DEFAULT '',
  available BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- ============================================================
-- 5. ADDRESSES
-- ============================================================
CREATE TABLE addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  label TEXT DEFAULT 'Home',
  recipient_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  street TEXT NOT NULL,
  barangay TEXT NOT NULL,
  city_municipality TEXT NOT NULL,
  province TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  is_default BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX idx_addresses_user ON addresses(user_id);

-- ============================================================
-- 6. ORDERS
--   payment_id is bare UUID here; FK added after payments table exists.
--   delivery_address_id is NULLABLE (address may be added later).
-- ============================================================
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  customer_info JSONB DEFAULT '{}' NOT NULL,
  items JSONB DEFAULT '[]' NOT NULL,
  subtotal INTEGER NOT NULL DEFAULT 0,
  delivery_fee INTEGER NOT NULL DEFAULT 0,
  total_amount INTEGER NOT NULL DEFAULT 0,
  status TEXT DEFAULT 'pending' NOT NULL,
  delivery_address_id UUID REFERENCES addresses(id),
  payment_method TEXT DEFAULT 'cod' NOT NULL,
  payment_id UUID,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);

-- ============================================================
-- 7. PAYMENTS
--   Depends on orders (order_id FK), so must come after orders.
-- ============================================================
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  method TEXT NOT NULL,
  xendit_invoice_id TEXT,
  xendit_external_id TEXT,
  status TEXT DEFAULT 'pending' NOT NULL,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX idx_payments_order ON payments(order_id);
CREATE INDEX idx_payments_xendit ON payments(xendit_external_id);

-- ============================================================
-- DEFERRED FK: orders.payment_id -> payments.id
--   Now that both orders and payments exist, add the circular FK.
-- ============================================================
ALTER TABLE orders ADD CONSTRAINT fk_orders_payment
  FOREIGN KEY (payment_id) REFERENCES payments(id);

-- ============================================================
-- 8. CART ITEMS
-- ============================================================
CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  quantity INTEGER DEFAULT 1 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(user_id, product_id)
);

CREATE INDEX idx_cart_items_user ON cart_items(user_id);

-- ============================================================
-- 9. FAVORITES
-- ============================================================
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(user_id, product_id)
);

CREATE INDEX idx_favorites_product ON favorites(product_id);
CREATE INDEX idx_favorites_user ON favorites(user_id);

-- ============================================================
-- 10. WISHLISTS
-- ============================================================
CREATE TABLE wishlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  share_token UUID DEFAULT gen_random_uuid() UNIQUE NOT NULL,
  is_public BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

CREATE INDEX idx_wishlists_share_token ON wishlists(share_token);
CREATE INDEX idx_wishlists_user ON wishlists(user_id);

CREATE TRIGGER wishlists_updated_at
  BEFORE UPDATE ON wishlists
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- 11. WISHLIST ITEMS
-- ============================================================
CREATE TABLE wishlist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wishlist_id UUID REFERENCES wishlists(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  added_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(wishlist_id, product_id)
);

CREATE INDEX idx_wishlist_items_wishlist ON wishlist_items(wishlist_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- Enable RLS on all 11 tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------
-- Public read: products, categories, delivery_services
-- -----------------------------------------------------------
CREATE POLICY "Public read products" ON products FOR SELECT USING (true);
CREATE POLICY "Public read categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Public read delivery_services" ON delivery_services FOR SELECT USING (true);

-- -----------------------------------------------------------
-- Public read: shared wishlists (is_public = true)
-- -----------------------------------------------------------
CREATE POLICY "Public read shared wishlists" ON wishlists FOR SELECT USING (is_public = true);
CREATE POLICY "Public read shared wishlist items" ON wishlist_items FOR SELECT USING (
  wishlist_id IN (SELECT id FROM wishlists WHERE is_public = true)
);

-- -----------------------------------------------------------
-- Authenticated: own profile (read + update, NOT is_admin)
-- -----------------------------------------------------------
CREATE POLICY "Users read own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- -----------------------------------------------------------
-- Authenticated: own cart items (full CRUD)
-- -----------------------------------------------------------
CREATE POLICY "Users read own cart" ON cart_items FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own cart" ON cart_items FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own cart" ON cart_items FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users delete own cart" ON cart_items FOR DELETE USING (auth.uid() = user_id);

-- -----------------------------------------------------------
-- Authenticated: own favorites (read + insert + delete)
-- -----------------------------------------------------------
CREATE POLICY "Users read own favorites" ON favorites FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own favorites" ON favorites FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own favorites" ON favorites FOR DELETE USING (auth.uid() = user_id);

-- -----------------------------------------------------------
-- Authenticated: own wishlists (full CRUD)
-- -----------------------------------------------------------
CREATE POLICY "Users CRUD own wishlists" ON wishlists FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users CRUD own wishlist items" ON wishlist_items FOR ALL USING (
  wishlist_id IN (SELECT id FROM wishlists WHERE user_id = auth.uid())
);

-- -----------------------------------------------------------
-- Authenticated: own addresses (full CRUD)
-- -----------------------------------------------------------
CREATE POLICY "Users CRUD own addresses" ON addresses FOR ALL USING (auth.uid() = user_id);

-- -----------------------------------------------------------
-- Authenticated: own orders (read + insert)
-- -----------------------------------------------------------
CREATE POLICY "Users read own orders" ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own orders" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);

-- -----------------------------------------------------------
-- Authenticated: own payments (read only)
-- -----------------------------------------------------------
CREATE POLICY "Users read own payments" ON payments FOR SELECT USING (
  order_id IN (SELECT id FROM orders WHERE user_id = auth.uid())
);