# Requirements: MutyaGlow

**Defined:** 2026-04-28
**Core Value:** Users can discover, save, and purchase beauty products from a curated local brand catalog — the complete shop-to-checkout flow must work end-to-end.

## v1 Requirements

### Authentication

- [ ] **AUTH-01**: User can sign up with email and password via Supabase Auth
- [ ] **AUTH-02**: User can log in and stay logged in across sessions (JWT persistence)
- [ ] **AUTH-03**: User can log out from any page
- [ ] **AUTH-04**: Admin users are identified via `is_admin` flag in profiles table
- [ ] **AUTH-05**: Protected routes redirect unauthenticated users to login

### Profile & Account

- [ ] **PROF-01**: User can view and edit display name, phone number, and avatar
- [ ] **PROF-02**: User can upload avatar image via Camera or file picker
- [ ] **PROF-03**: User can view order history with status tracking (pending → confirmed → shipped → delivered)
- [ ] **PROF-04**: User can view order details (items, totals, delivery address, payment method)

### Address Book

- [ ] **ADDR-01**: User can add delivery addresses (street, barangay, city/municipality, province, postal code)
- [ ] **ADDR-02**: User can edit existing addresses
- [ ] **ADDR-03**: User can delete addresses (except default)
- [ ] **ADDR-04**: User can set a default address
- [ ] **ADDR-05**: User can select from saved addresses during checkout

### Product Catalog

- [ ] **PROD-01**: User can browse products grouped by 7 categories (skincare, makeup, haircare, bodycare, fragrances, nailcare, tools/accessories)
- [ ] **PROD-02**: User can filter products by category
- [ ] **PROD-03**: User can search products by name
- [ ] **PROD-04**: Products display name, price (₱), image, category, and tags
- [ ] **PROD-05**: Product tags show "New", "Best Seller", "Sale" labels
- [ ] **PROD-06**: Product data is fetched dynamically from Express API (not hardcoded)
- [ ] **PROD-07**: Product list updates in realtime when admin changes stock/price/availability

### Favorites

- [ ] **FAV-01**: User can toggle favorite (heart) on any product
- [ ] **FAV-02**: Product card shows aggregate favorite count ("1.2k people love this")
- [ ] **FAV-03**: User can view their favorited products list
- [ ] **FAV-04**: Favorite state persists across sessions (server-side)

### Cart

- [ ] **CART-01**: User can add products to cart with quantity
- [ ] **CART-02**: User can update item quantity in cart
- [ ] **CART-03**: User can remove items from cart
- [ ] **CART-04**: Cart shows subtotal and item count
- [ ] **CART-05**: Cart persists to localStorage (survives page refresh)
- [ ] **CART-06**: Adding to cart triggers haptic feedback and toast notification
- [ ] **CART-07**: Server validates stock before adding to cart (prevents overselling)

### Checkout — COD

- [ ] **CHK-01**: User can select a saved delivery address during checkout
- [ ] **CHK-02**: User can select a delivery service with fee and estimated time
- [ ] **CHK-03**: Checkout shows order summary (items, subtotal, delivery fee, total)
- [ ] **CHK-04**: User can place order with Cash on Delivery payment
- [ ] **CHK-05**: Order stock is deducted atomically when placed
- [ ] **CHK-06**: User sees order confirmation page after successful checkout

### Checkout — Xendit

- [ ] **XND-01**: User can select Xendit e-wallet payment (GCash, Maya, GrabPay, ShopeePay)
- [ ] **XND-02**: Checkout creates Xendit Payment Request and returns payment URL
- [ ] **XND-03**: User is redirected to Xendit payment page
- [ ] **XND-04**: Xendit webhook confirms payment and updates order status
- [ ] **XND-05**: Webhook verifies Xendit callback signature

### Wishlists

- [ ] **WISH-01**: User can create named wishlists (e.g., "Birthday Haul")
- [ ] **WISH-02**: User can add/remove products from wishlists
- [ ] **WISH-03**: User can rename and delete their wishlists
- [ ] **WISH-04**: User can share a wishlist via public link (share_token)
- [ ] **WISH-05**: Anyone with the link can view a shared wishlist (no auth required)
- [ ] **WISH-06**: Recipient can add shared wishlist items to their cart or save to their own wishlist

### Admin — Products

- [ ] **ADM-01**: Admin can create new products (name, price, description, category, tags, image)
- [ ] **ADM-02**: Admin can edit existing products
- [ ] **ADM-03**: Admin can delete products (soft delete via `available` flag)
- [ ] **ADM-04**: Admin can upload product images via Cloudinary (Camera plugin support)
- [ ] **ADM-05**: Admin can trigger product seed (populate all 30 products)

### Admin — Orders

- [ ] **ADM-06**: Admin can view all orders with status filter
- [ ] **ADM-07**: Admin can update order status (pending → confirmed → shipped → delivered)
- [ ] **ADM-08**: Admin can view payment details (method, Xendit invoice ID, status)

### Native Features (Capacitor)

- [ ] **NAT-01**: Camera plugin for product image upload (admin)
- [ ] **NAT-02**: Geolocation plugin for auto-detecting delivery area
- [ ] **NAT-03**: Haptics plugin for cart actions (add, remove)
- [ ] **NAT-04**: Toast plugin for status notifications

### Seed Data

- [ ] **SEED-01**: Database is seeded with 7 categories and ~30 products on deploy
- [ ] **SEED-02**: Seed script is idempotent (INSERT ... ON CONFLICT DO NOTHING)
- [ ] **SEED-03**: Products use placeholder images until real photos are uploaded

### UI/Responsiveness

- [ ] **UI-01**: App follows Minimalist Luxe design system (Noto Serif + Manrope, Rosemary Gold + Deep Magenta)
- [ ] **UI-02**: Responsive layout works on mobile (375px) and tablet (768px+)
- [ ] **UI-03**: Product cards show image, name, price, favorite heart, and tags
- [ ] **UI-04**: Bottom navigation: Home, Categories, Cart, Wishlist, Account
- [ ] **UI-05**: All Ionic components use theme variables from DESIGN_SYSTEM.md

## v2 Requirements

### Enhanced Features

- **PROF-05**: User can change password and email preferences
- **FAV-05**: Anonymous users see favorite count but must log in to favorite
- **WISH-07**: Wishlist owner receives notification when someone views their shared list
- **NAT-05**: Push notifications for order status updates
- **PROD-08**: Product sorting (price, popularity, newest)
- **CART-08**: Cart item quantity limit per product
- **XND-06**: Xendit bank transfer (BPI, BDO, etc.)
- **XND-07**: Xendit OTC (7-Eleven, Cebuana, etc.)
- **CHK-07**: Promo/discount code support

## Out of Scope

| Feature | Reason |
|---------|--------|
| AR try-on / virtual mirror | High complexity, not core to rubric |
| AI skin analysis / recommendations | ML infrastructure beyond scope |
| Loyalty points / rewards system | Not required for lab exam |
| Product reviews/comments | Moderation overhead, not rubric-critical |
| Chat / messaging | Infrastructure cost, not core value |
| Multi-vendor marketplace | Single brand store only |
| Subscriptions / recurring orders | Payment complexity, defer to v2 |
| OAuth login (Google/GitHub) | Email/password sufficient for rubric |
| Push notifications | Backend infrastructure, defer to v2 |
| Multi-language (Filipino) | English only for v1 |
| Product recommendations engine | Algorithm complexity, not required |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| AUTH-01 | Phase 1 | Pending |
| AUTH-02 | Phase 1 | Pending |
| AUTH-03 | Phase 1 | Pending |
| AUTH-04 | Phase 1 | Pending |
| AUTH-05 | Phase 1 | Pending |
| PROF-01 | Phase 1 | Pending |
| PROF-02 | Phase 5 | Pending |
| PROF-03 | Phase 5 | Pending |
| PROF-04 | Phase 5 | Pending |
| ADDR-01 | Phase 5 | Pending |
| ADDR-02 | Phase 5 | Pending |
| ADDR-03 | Phase 5 | Pending |
| ADDR-04 | Phase 5 | Pending |
| ADDR-05 | Phase 3 | Pending |
| PROD-01 | Phase 2 | Pending |
| PROD-02 | Phase 2 | Pending |
| PROD-03 | Phase 2 | Pending |
| PROD-04 | Phase 2 | Pending |
| PROD-05 | Phase 2 | Pending |
| PROD-06 | Phase 2 | Pending |
| PROD-07 | Phase 2 | Pending |
| FAV-01 | Phase 2 | Pending |
| FAV-02 | Phase 2 | Pending |
| FAV-03 | Phase 2 | Pending |
| FAV-04 | Phase 2 | Pending |
| CART-01 | Phase 3 | Pending |
| CART-02 | Phase 3 | Pending |
| CART-03 | Phase 3 | Pending |
| CART-04 | Phase 3 | Pending |
| CART-05 | Phase 3 | Pending |
| CART-06 | Phase 7 | Pending |
| CART-07 | Phase 3 | Pending |
| CHK-01 | Phase 3 | Pending |
| CHK-02 | Phase 3 | Pending |
| CHK-03 | Phase 3 | Pending |
| CHK-04 | Phase 3 | Pending |
| CHK-05 | Phase 3 | Pending |
| CHK-06 | Phase 3 | Pending |
| XND-01 | Phase 4 | Pending |
| XND-02 | Phase 4 | Pending |
| XND-03 | Phase 4 | Pending |
| XND-04 | Phase 4 | Pending |
| XND-05 | Phase 4 | Pending |
| WISH-01 | Phase 5 | Pending |
| WISH-02 | Phase 5 | Pending |
| WISH-03 | Phase 5 | Pending |
| WISH-04 | Phase 5 | Pending |
| WISH-05 | Phase 5 | Pending |
| WISH-06 | Phase 5 | Pending |
| ADM-01 | Phase 6 | Pending |
| ADM-02 | Phase 6 | Pending |
| ADM-03 | Phase 6 | Pending |
| ADM-04 | Phase 6 | Pending |
| ADM-05 | Phase 6 | Pending |
| ADM-06 | Phase 6 | Pending |
| ADM-07 | Phase 6 | Pending |
| ADM-08 | Phase 6 | Pending |
| NAT-01 | Phase 7 | Pending |
| NAT-02 | Phase 7 | Pending |
| NAT-03 | Phase 7 | Pending |
| NAT-04 | Phase 7 | Pending |
| SEED-01 | Phase 1 | Pending |
| SEED-02 | Phase 1 | Pending |
| SEED-03 | Phase 1 | Pending |
| UI-01 | Phase 2 | Pending |
| UI-02 | Phase 2 | Pending |
| UI-03 | Phase 2 | Pending |
| UI-04 | Phase 2 | Pending |
| UI-05 | Phase 2 | Pending |

**Coverage:**
- v1 requirements: 45 total
- Mapped to phases: 45
- Unmapped: 0 ✓

---
*Requirements defined: 2026-04-28*
*Last updated: 2026-04-28 after initial definition*