# Research Summary — MutyaGlow

**Synthesized:** 2026-04-28
**Sources:** STACK.md, FEATURES.md, ARCHITECTURE.md, PITFALLS.md

---

## Stack Summary

| Layer | Technology | Version | Notes |
|-------|-----------|---------|-------|
| Frontend | Ionic React | 8.x | Requires react-router v5 (NOT v7) |
| UI Framework | React | 19.x | Peer dep compatible with Ionic 8 |
| Mobile Shell | Capacitor | 7.x (7.6.2) | v8 available but v7 is safe |
| Backend | Express | 5.x | ESM, Render free tier |
| Database | Supabase PostgreSQL | Latest | Auth + Realtime + RLS |
| Auth | Supabase Auth | Latest | Email/password, JWT, RLS |
| State | Zustand | 5.0.12 | Persist middleware for cart |
| HTTP | Axios | Latest | Auth interceptors |
| Routing | React Router | 5.3.4 | **NOT v6/v7** — Ionic 8 requires v5 |
| Styling | Ionic CSS + Tailwind | 3.x | Minimalist Luxe design system |
| Icons | Lucide React | Latest | Tree-shakeable |
| Images | Cloudinary | Latest | CDN, transforms |
| Payments | Xendit | API v2 | Sandbox, Payment Request API |
| Seed | supabase/seed.sql | — | Categories + products |

### CRITICAL: React Router v5 Only

`@ionic/react-router@8.x` hard-depends on `react-router@^5.0.1`. Using v6/v7 will cause runtime navigation failures. Pin `react-router@5.3.4`.

---

## Table Stakes (Must-Have)

1. **Product catalog with 7 categories** — browsable, filterable, dynamically fetched
2. **Auth (email/password)** — Supabase Auth, session persistence, role-based (user/admin)
3. **Favorites (per-item heart + count)** — social proof, toggle, aggregate count
4. **Cart management** — add/remove, quantity update, stock validation, persist
5. **Checkout with COD** — address selection, delivery fee, order placement
6. **Order tracking** — status pipeline (pending → confirmed → shipped → delivered)
7. **Profile + address book** — name, phone, delivery addresses
8. **Admin product CRUD** — create, update, delete products + image upload
9. **Responsive mobile UI** — Ionic components, bottom nav, product cards
10. **Native features** — Camera (admin), Geolocation (delivery area), Haptics/Toast (cart)

## Differentiators (Competitive Advantage)

1. **Wishlist sharing** — shareable link, recipient adds items to cart/wishlist
2. **Xendit e-wallet integration** — GCash, Maya, GrabPay, ShopeePay
3. **Favorite count display** — "1.2k people love this" social proof
4. **Realtime product updates** — Supabase Realtime for stock/price changes

## Anti-Features (Explicitly NOT Building)

- AR try-on / virtual mirror
- AI skin analysis / recommendations
- Loyalty points / rewards system
- Product reviews/comments
- Chat/messaging
- Multi-vendor marketplace
- Subscriptions/recurring orders
- Social login (OAuth)
- Push notifications
- Multi-language (English only for v1)

---

## Architecture Summary

### New Database Tables (6)
- `favorites` — user-product heart toggle
- `wishlists` — named collections with share_token
- `wishlist_items` — products in wishlists
- `addresses` — PH-format delivery addresses
- `profiles` — user profile (display_name, phone, avatar, is_admin)
- `payments` — payment records (COD + Xendit)

### Modified Tables (2)
- `products` — add `category_slug`, `tags`, `favorite_count`
- `orders` — add `delivery_address_id`, `payment_method`, `payment_id`

### New API Routes (20+)
- Favorites: toggle, list
- Wishlists: CRUD + items + shared endpoint
- Addresses: CRUD
- Profile: get/update
- Xendit: checkout, webhook
- Admin: payment details, seed trigger

### Store Architecture (9 Zustand stores)
- authStore, productStore, cartStore, favoriteStore, wishlistStore
- orderStore, addressStore, checkoutStore, deliveryStore

### Build Order
1. Auth + Profile + DB Schema + Seed → foundation
2. Product Catalog + Favorites → core value
3. Cart + Checkout (COD) → transaction flow
4. Xendit Integration + Webhook → PH payments
5. Wishlists + Sharing → differentiator
6. Admin Panel + Order Management → back office
7. Native Features + Polish → rubric points

---

## Key Pitfalls to Watch

| # | Pitfall | Severity | Phase |
|---|---------|----------|-------|
| P1 | React Router v7 (MUST use v5) | CRITICAL | Phase 1 |
| P2 | Supabase Realtime subscription leaks | HIGH | Phase 2 |
| P3 | Cart race conditions | HIGH | Phase 3 |
| P4 | Xendit webhook signature verification | CRITICAL | Phase 4 |
| P5 | Wishlist share token security | MEDIUM | Phase 5 |
| P6 | Favorite count drift | LOW (v1) | Phase 2 |
| P7 | Ionic page lifecycle vs React hooks | MEDIUM | Phase 1 |
| P8 | Capacitor permissions on Android | HIGH | Phase 7 |
| P9 | PH address format complexity | MEDIUM | Phase 5 |
| P10 | Cloudinary upload auth bypass | HIGH | Phase 6 |
| P11 | Centavos floating-point display | MEDIUM | Phase 2 |
| P12 | Seed data FK ordering | MEDIUM | Phase 1 |