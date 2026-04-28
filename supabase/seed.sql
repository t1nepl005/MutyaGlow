-- MutyaGlow Seed Data
-- Plan 01-03 T02: Categories, Products, and Delivery Services
--
-- PITFALL GUARDS:
--   D-05: All prices in integer centavos (display: P${cents/100}.toFixed(2))
--   D-07: seed.sql for catalog data (not migration)
--   P12:  Categories seeded BEFORE products (FK via category_slug)
--   SEED-02: ON CONFLICT DO NOTHING for idempotency
--   SEED-03: Placeholder Cloudinary URLs (replace in Phase 6)

BEGIN;

-- ============================================================
-- CATEGORIES (P12: seeded BEFORE products)
-- ============================================================
INSERT INTO categories (id, slug, name, display_order) VALUES
  ('10000000-0000-0000-0000-000000000001', 'skincare', 'Skincare', 1),
  ('10000000-0000-0000-0000-000000000002', 'makeup', 'Makeup', 2),
  ('10000000-0000-0000-0000-000000000003', 'haircare', 'Haircare', 3),
  ('10000000-0000-0000-0000-000000000004', 'bodycare', 'Body Care', 4),
  ('10000000-0000-0000-0000-000000000005', 'fragrances', 'Fragrances', 5),
  ('10000000-0000-0000-0000-000000000006', 'nailcare', 'Nail Care', 6),
  ('10000000-0000-0000-0000-000000000007', 'tools-accessories', 'Tools & Accessories', 7)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- PRODUCTS (SEED-01: ~32 products, SEED-03: placeholder images)
-- Prices in centavos (D-05)
-- ============================================================

-- Skincare (7 products, P199-P899)
INSERT INTO products (name, price, description, image, category, category_slug, available, rating, stock, tags, favorite_count) VALUES
  ('Gentle Foam Cleanser', 19900, 'A mild, non-stripping foam cleanser for daily use.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-skincare-1.jpg', 'Skincare', 'skincare', true, 4.5, 80, '["best-seller"]', 124),
  ('Vitamin C Brightening Serum', 69900, 'Potent vitamin C serum that brightens and evens skin tone.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-skincare-2.jpg', 'Skincare', 'skincare', true, 4.8, 45, '["new", "best-seller"]', 210),
  ('Rose Hydrating Toner', 24900, 'Alcohol-free toner infused with rose water for gentle hydration.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-skincare-3.jpg', 'Skincare', 'skincare', true, 4.3, 60, '[]', 67),
  ('Lightweight Moisturizer', 34900, 'Oil-free gel moisturizer perfect for humid Philippine weather.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-skincare-4.jpg', 'Skincare', 'skincare', true, 4.6, 55, '["best-seller"]', 178),
  ('SPF 50 Sunscreen', 49900, 'Lightweight, non-greasy SPF 50 sunscreen for daily protection.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-skincare-5.jpg', 'Skincare', 'skincare', true, 4.7, 70, '["best-seller"]', 245),
  ('Brightening Face Oil', 89900, 'Luxurious face oil with niacinamide and squalane for radiant skin.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-skincare-6.jpg', 'Skincare', 'skincare', true, 4.4, 25, '["new"]', 32),
  ('Overnight Lip Mask', 29900, 'Nourishing overnight lip treatment with shea butter and vitamin E.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-skincare-7.jpg', 'Skincare', 'skincare', true, 4.2, 40, '["new"]', 48)
ON CONFLICT (name) DO NOTHING;

-- Makeup (6 products, P149-P599)
INSERT INTO products (name, price, description, image, category, category_slug, available, rating, stock, tags, favorite_count) VALUES
  ('Skin Tint BB Cream', 39900, 'Lightweight skin tint with buildable coverage for a natural glow.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-makeup-1.jpg', 'Makeup', 'makeup', true, 4.6, 50, '["best-seller"]', 156),
  ('Fiber Brow Gel', 24900, 'Smudge-proof fiber brow gel for full, natural-looking brows.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-makeup-2.jpg', 'Makeup', 'makeup', true, 4.3, 65, '[]', 73),
  ('Cream Concealer', 29900, 'Full-coverage cream concealer that blends seamlessly.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-makeup-3.jpg', 'Makeup', 'makeup', true, 4.5, 55, '[]', 89),
  ('Lip & Cheek Tint', 14900, 'Versatile lip and cheek tint in flattering shades for every skin tone.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-makeup-4.jpg', 'Makeup', 'makeup', true, 4.7, 90, '["best-seller", "sale"]', 198),
  ('Setting Powder', 34900, 'Finely milled setting powder that keeps makeup in place all day.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-makeup-5.jpg', 'Makeup', 'makeup', true, 4.4, 45, '[]', 61),
  ('Lengthening Mascara', 59900, 'Volumizing and lengthening mascara for dramatic lashes.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-makeup-6.jpg', 'Makeup', 'makeup', true, 4.1, 35, '["new"]', 27)
ON CONFLICT (name) DO NOTHING;

-- Haircare (5 products, P199-P699)
INSERT INTO products (name, price, description, image, category, category_slug, available, rating, stock, tags, favorite_count) VALUES
  ('Strengthening Shampoo', 19900, 'Gentle shampoo enriched with biotin for stronger, healthier hair.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-haircare-1.jpg', 'Haircare', 'haircare', true, 4.5, 70, '["best-seller"]', 134),
  ('Deep Repair Hair Mask', 49900, 'Intensive hair mask that repairs damage from heat and coloring.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-haircare-2.jpg', 'Haircare', 'haircare', true, 4.6, 30, '[]', 56),
  ('Scalp Massaging Oil', 34900, 'Soothing scalp oil with tea tree and peppermint for healthy roots.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-haircare-3.jpg', 'Haircare', 'haircare', true, 4.2, 40, '["new"]', 43),
  ('Heat Protectant Spray', 29900, 'Lightweight spray that shields hair from heat styling up to 230C.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-haircare-4.jpg', 'Haircare', 'haircare', true, 4.4, 55, '[]', 71),
  ('Argan Oil Finishing Serum', 69900, 'Luxurious argan oil serum for smooth, shiny, frizz-free hair.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-haircare-5.jpg', 'Haircare', 'haircare', true, 4.7, 25, '["best-seller"]', 99)
ON CONFLICT (name) DO NOTHING;

-- Bodycare (3 products, P149-P499)
INSERT INTO products (name, price, description, image, category, category_slug, available, rating, stock, tags, favorite_count) VALUES
  ('Exfoliating Body Scrub', 24900, 'Gentle body scrub with natural exfoliants for soft, smooth skin.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-bodycare-1.jpg', 'Body Care', 'bodycare', true, 4.5, 45, '["best-seller"]', 88),
  ('Brightening Body Wash', 14900, 'Moisturizing body wash with papaya enzymes for brighter skin.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-bodycare-2.jpg', 'Body Care', 'bodycare', true, 4.3, 75, '[]', 62),
  ('Silkening Body Lotion', 49900, 'Rich body lotion with shea butter for all-day moisture and glow.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-bodycare-3.jpg', 'Body Care', 'bodycare', true, 4.6, 50, '["new"]', 47)
ON CONFLICT (name) DO NOTHING;

-- Fragrances (3 products, P299-P1,499)
INSERT INTO products (name, price, description, image, category, category_slug, available, rating, stock, tags, favorite_count) VALUES
  ('Signature Eau de Parfum', 149900, 'Our signature fragrance blending jasmine, sandalwood, and vanilla.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-fragrances-1.jpg', 'Fragrances', 'fragrances', true, 4.8, 15, '["new"]', 34),
  ('Floral Body Mist', 29900, 'Light and refreshing body mist with rose and hibiscus notes.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-fragrances-2.jpg', 'Fragrances', 'fragrances', true, 4.4, 60, '["best-seller"]', 112),
  ('Solid Perfume Balm', 49900, 'Compact solid perfume balm perfect for on-the-go touch-ups.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-fragrances-3.jpg', 'Fragrances', 'fragrances', true, 4.1, 35, '[]', 29)
ON CONFLICT (name) DO NOTHING;

-- Nailcare (3 products, P99-P299)
INSERT INTO products (name, price, description, image, category, category_slug, available, rating, stock, tags, favorite_count) VALUES
  ('Gel Nail Polish', 19900, 'Long-lasting gel polish with chip-resistant formula.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-nailcare-1.jpg', 'Nail Care', 'nailcare', true, 4.5, 80, '["best-seller"]', 95),
  ('Nourishing Cuticle Oil', 9900, 'Vitamin E-enriched cuticle oil for healthy nail beds.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-nailcare-2.jpg', 'Nail Care', 'nailcare', true, 4.2, 90, '[]', 53),
  ('Acetone-Free Nail Remover', 14900, 'Gentle, acetone-free nail polish remover with moisturizing ingredients.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-nailcare-3.jpg', 'Nail Care', 'nailcare', true, 4.0, 70, '[]', 41)
ON CONFLICT (name) DO NOTHING;

-- Tools & Accessories (5 products, P99-P799)
INSERT INTO products (name, price, description, image, category, category_slug, available, rating, stock, tags, favorite_count) VALUES
  ('Cotton Hair Wrap', 14900, 'Soft cotton hair wrap that reduces frizz and drying time.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-tools-1.jpg', 'Tools & Accessories', 'tools-accessories', true, 4.3, 60, '[]', 38),
  ('Silicone Face Scrubber', 9900, 'Gentle silicone face scrubber for deep cleansing and exfoliation.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-tools-2.jpg', 'Tools & Accessories', 'tools-accessories', true, 4.4, 85, '["sale"]', 72),
  ('Makeup Sponge Set (3 pcs)', 19900, 'Latex-free makeup sponge set for flawless foundation application.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-tools-3.jpg', 'Tools & Accessories', 'tools-accessories', true, 4.6, 70, '["best-seller"]', 143),
  ('Pro Makeup Brush Set (8 pcs)', 79900, 'Professional-grade brush set with synthetic bristles for every look.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-tools-4.jpg', 'Tools & Accessories', 'tools-accessories', true, 4.7, 20, '["best-seller"]', 87),
  ('Satin Pillowcase', 49900, 'Premium satin pillowcase that reduces hair breakage and skin creasing.', 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-tools-5.jpg', 'Tools & Accessories', 'tools-accessories', true, 4.5, 35, '["new"]', 51)
ON CONFLICT (name) DO NOTHING;

-- ============================================================
-- DELIVERY SERVICES (PH market, prices in centavos)
-- ============================================================
INSERT INTO delivery_services (id, name, description, coverage_areas, pricing, estimated_time, rating, image, available) VALUES
  ('20000000-0000-0000-0000-000000000001', 'Metro Manila Express', 'Same-day delivery within Metro Manila', '["Metro Manila"]', 9900, 'Same day', 4.7, 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-delivery-1.jpg', true),
  ('20000000-0000-0000-0000-000000000002', 'Provincial Standard', '2-3 day delivery nationwide', '["Nationwide"]', 14900, '2-3 days', 4.5, 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-delivery-2.jpg', true),
  ('20000000-0000-0000-0000-000000000003', 'Express Provincial', 'Next-day delivery to select provinces', '["Central Luzon","Calabarzon","Cebu","Davao"]', 19900, '1-2 days', 4.3, 'https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-delivery-3.jpg', true)
ON CONFLICT (id) DO NOTHING;

COMMIT;