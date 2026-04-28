# Feature Landscape

**Domain:** Beauty e-commerce hybrid app (Filipino brand, lab exam project, 60pt rubric)
**Researched:** 2026-04-28

---

## Table Stakes

Features users expect. Missing any of these makes the app feel incomplete or untrustworthy.

| Feature | Why Expected | Complexity | Notes |
|---------|-------------|------------|-------|
| Product catalog with 7 categories | Core purpose of the app; beauty shoppers filter by category (skincare, makeup, haircare, bodycare, fragrances, nailcare, tools/accessories) | Low | Already defined in schema; category is a TEXT field on products |
| Product detail page | Users need to see images, description, price, stock, rating before purchasing | Low | Standard page; price stored in centavos, displayed as PHP |
| Search with category filters | Beauty shoppers browse by category and search by name; standard e-commerce UX | Medium | Category tabs/filter bar + text search; both are expected |
| Cart management | Add, remove, update quantity; core rubric item (10pts "Add to Cart") | Medium | Cart items stored in `cart_items` table with stock validation on POST |
| User authentication (email/password) | Required for cart persistence, orders, favorites, wishlist | Medium | Supabase Auth handles JWT, sessions, RLS; rubric expects account-based auth |
| Checkout with payment | Users must complete purchase; core rubric item (10pts implied) | High | COD + Xendit sandbox e-wallets; delivery fee calculation |
| Order history | Users expect to track past purchases and order status | Medium | Orders table with status flow: pending -> confirmed -> shipped -> delivered |
| Favorites (heart icon on products) | Standard pattern in beauty apps; Sephora, Glossier, Shopee all have hearts | Low | Per-item toggle; shows social proof count (total favorites per product) |
| Responsive mobile UI | Rubric item (10pts "UI/Responsiveness"); Ionic + Tailwind must look good on mobile and web | Medium | Bottom nav on mobile, side nav on desktop; product cards must be touch-friendly |
| Product availability indicators | Out-of-stock or low-stock badges; prevents user frustration from adding unavailable items | Low | `available` boolean + `stock` integer on products; show badge on card |
| PHP currency display | Filipino brand, Filipino market; prices must display in Philippine Peso | Low | Price stored as centavos; display as `P${(price/100).toFixed(2)}` |
| Delivery service selection | Philippine e-commerce requires delivery provider; users choose provider and see fee | Medium | `delivery_services` table with coverage areas, pricing, estimated time |

## Differentiators

Features that set MutyaGlow apart. Not expected by every user, but valued when discovered.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Per-item favorites count (social proof) | "1,247 people loved this" creates urgency and trust; beauty purchases are social | Low | Aggregate count on `favorites` table; display on ProductCard and ProductDetail |
| Shareable wishlist links | Users can share curated collections (birthday wishlist, gift ideas); drives organic traffic via link sharing | Medium | Generate unique shareable URL per wishlist; no login required to view shared wishlist |
| Real-time product updates | Products update instantly when admin changes stock, price, or availability; no manual refresh needed | Medium | Supabase Realtime subscription on `products` table; already in architecture |
| Real-time order status | Users see order status changes immediately (pending -> confirmed -> shipped -> delivered) | Medium | Supabase Realtime subscription on `orders` table; already in architecture |
| Product labels (Best Seller, New, Leaving Soon) | Curated labels guide purchasing; Glossier uses these effectively | Low | Add `labels` JSONB column or `tag` TEXT column to products; filter by tag on frontend |
| Wishlist grouping | Users organize favorites into named collections (e.g., "Birthday List", "Skincare Routine") vs a single flat list | Medium | `wishlists` table (id, user_id, name, created_at) + `wishlist_items` join table |
| Native camera for product images (admin) | Admin uses device camera to photograph products; native feature rubric item (10pts) | Low | Capacitor Camera plugin; upload to Cloudinary; already in architecture |
| Native geolocation for delivery | Auto-detect user location for delivery area validation; native feature rubric item (10pts) | Low | Capacitor Geolocation plugin; check if coordinates fall in `coverage_areas`; already in architecture |
| Haptic feedback on cart actions | Subtle vibration on "Add to Cart" success; premium feel on mobile | Low | Capacitor Haptics plugin; one-line call after cart action; already in architecture |
| Dark/alabaster theme consistency | Minimalist Luxe design system (from DESIGN_SYSTEM.md) sets visual tone apart from generic blue e-commerce apps | Low | CSS variables defined; Ionic theme override + Tailwind config; implementation, not invention |

## Anti-Features

Features to explicitly NOT build. These exceed scope, add complexity, or distract from rubric coverage.

| Anti-Feature | Why Avoid | What to Do Instead |
|--------------|-----------|-------------------|
| AR virtual try-on | Massive scope; requires ML model integration, face tracking; not rubric-required | Show product images with zoom; ensure image quality is high |
| AI skin analysis / beauty quiz | Complex ML pipeline; no rubric coverage; scope killer | Static category filters; curated "Best for [skin type]" labels on products |
| Loyalty points / rewards system | Significant database + business logic; not in rubric; adds checkout complexity | Keep checkout simple; COD + Xendit e-wallet |
| Subscription / recurring orders | Requires scheduled billing, Xendit recurring integration; out of scope | One-time purchases only |
| Multi-vendor marketplace | Architecture assumes single admin; vendor onboarding is a separate product | Single-brand store; admin controls all products |
| Product reviews / written comments | Moderation burden; spam risk; not rubric-required; display-only rating (0-5) is sufficient | Show numeric rating (0.0-5.0) only; no review text; admin can update rating manually |
| Social feed / community | Builds engagement but is a separate product; scope creep | Shareable wishlist links provide lightweight social feature |
| Live chat / customer support | Requires WebSocket or third-party service; not rubric-required | Contact info in account page; order status via Realtime |
| Multi-language (Fil/Eng) | Not in rubric; doubles all string maintenance | English only; Filipino market commonly uses English for e-commerce |
| Product comparison tool | Nice-to-have but not expected; adds UI complexity | Product detail page with full specs is sufficient |
| Infinite scroll product feed | Performance complexity; pagination is fine for a catalog of <500 SKUs | Paginated product grid (20 per page); category filter reduces browse scope |

---

## Feature Dependencies

```
Authentication
  -> Favorites (requires user_id)
  -> Wishlist (requires user_id)
  -> Cart (requires user_id for persistence, but can work with local state)
  -> Checkout (requires user_id for order)
  -> Order History (requires user_id)

Product Catalog
  -> Product Detail (product must exist)
  -> Search + Filter (products must be indexed)
  -> Favorites (product must exist to favorite)
  -> Wishlist (product must exist to add)
  -> Cart (product must exist, stock must be > 0)

Cart
  -> Checkout (cart must have items)
  -> Stock Validation (cart add checks stock)

Checkout
  -> Delivery Service Selection (delivery fee + area)
  -> Payment Method (COD or Xendit e-wallet)
  -> Order Creation (checkout creates order)

Admin Panel
  -> Product CRUD (create, update, delete products)
  -> Image Upload (Cloudinary, requires admin auth)
  -> Order Management (update status, view all orders)
  -> Delivery Service CRUD

Favorites
  -> Social Proof Count (aggregate on product, no hard dependency on display)

Wishlist
  -> Shareable Links (wishlist must exist to share)
  -> Grouping (wishlist has name, items are per-group)
```

---

## MVP Recommendation

Based on rubric coverage (60pts total) and dependency analysis:

### Priority 1 - Rubric Essentials (MUST HAVE)

1. **Product catalog + dynamic fetch** (20pts combined: "Existing App" 10 + "Dynamic Fetch" 10)
   - 7 categories displayed with filter
   - Product cards with image, name, price, rating
   - Realtime product updates via Supabase

2. **Cart management** (10pts: "Add to Cart")
   - Add to cart with stock check
   - Update quantity, remove items
   - Cart total calculation with centavos precision

3. **Checkout + payment** (implied by rubric flow)
   - Delivery service selection with fee
   - COD option (must-have for PH market)
   - Xendit e-wallet sandbox (GCash, PayMaya, GrabPay, ShopeePay)
   - Order creation with status tracking

4. **Native features** (10pts: "Native Feature")
   - Camera for admin product image upload
   - Geolocation for delivery area check
   - Haptics for cart feedback

5. **UI/Responsiveness** (10pts)
   - Ionic components with Tailwind styling
   - Minimalist Luxe design system
   - Mobile-first bottom navigation
   - Responsive grid layout

### Priority 2 - Table Stakes (SHOULD HAVE)

6. **User auth** (required for cart persistence, orders, favorites)
7. **Order history** (completes the purchase loop)
8. **Product detail page** (required before add-to-cart)
9. **Favorites with social proof count** (differentiator, low complexity)
10. **Product labels** (New, Best Seller, low complexity)

### Priority 3 - Differentiators (NICE TO HAVE)

11. **Wishlist grouping** (medium complexity, strong UX value)
12. **Shareable wishlist links** (medium complexity, organic traffic)
13. **Real-time order status** (already in architecture via Supabase Realtime)

### Defer

- **Wishlist sharing**: Medium complexity; implement wishlist grouping first, then add sharing
- **Product reviews/comments**: Anti-feature; rating display is sufficient
- **Any anti-feature from the table above**: All are explicitly out of scope

---

## PH-Specific E-Commerce Notes

### Payment Methods

Xendit supports the following e-wallets for the Philippines (PHP):

| Channel Code | E-Wallet | Settlement | Refund | Save Token | Installments |
|---------------|----------|------------|--------|------------|--------------|
| GCASH | GCash | T+2 Business Days | Yes | No | Yes |
| GRABPAY | GrabPay | T+2 Business Days | Yes | Yes | No |
| PAYMAYA | Maya | T+2 Business Days | Yes | Yes | No |
| SHOPEEPAY | ShopeePay | T+2 Business Days | Yes | Yes | Yes |

For sandbox testing: Xendit provides a test environment where "requests made in the test environment will not interact with banking networks and incur no charges." Use Xendit sandbox API keys.

**COD** is not provided by Xendit. COD must be handled as a separate flow:
- Customer selects "Cash on Delivery" at checkout
- No payment gateway interaction; order is created with `payment_method: 'cod'`
- Admin marks order as "delivered" upon confirmed cash receipt

**Recommended payment flow:**
1. Show delivery service selection first (determines fee)
2. Show payment method: COD or e-wallet
3. If e-wallet: redirect to Xendit e-wallet charge URL (GCash/Maya/GrabPay/ShopeePay)
4. If COD: proceed directly to order creation
5. On success: create order with `payment_method` and `payment_status` fields

### Delivery

- Philippine e-commerce strongly favors delivery services over self-pickup
- `delivery_services` table already includes coverage_areas (JSONB) for location-based filtering
- Geolocation can validate if user is within a delivery zone

### Currency

- All prices stored as integers in centavos (P1 = 100 centavos)
- Display format: `P${(price/100).toFixed(2)}`
- Philippine Peso symbol: P (or PHP for international context)

---

## Beauty E-Commerce UX Patterns

### Bottom Navigation (Mobile)

Standard pattern for beauty e-commerce hybrid apps:
- **Home** (product catalog / categories)
- **Favorites** (heart icon - liked products)
- **Cart** (shopping bag icon with badge count)
- **Account** (profile icon - orders, settings)

### Product Card Pattern

Each product card should show:
- Product image (primary, with hover/tap for detail)
- Product name
- Price (PHP)
- Rating (0.0-5.0 with star icon)
- Favorites count ("1.2k loves")
- Heart icon (toggle favorite)
- Stock indicator badge (if low or out)
- Category label chip

### Favorites vs Wishlist Distinction

This is a meaningful UX distinction in beauty e-commerce:

| Aspect | Favorites (Heart) | Wishlist (Collection) |
|--------|-------------------|----------------------|
| Action | Single tap to like | Curated grouping |
| Purpose | "I like this" / social proof | "I want this" / planning to buy |
| Display | Heart icon with count | Named collection with items |
| Social | Public count on product | Shareable via link |
| Privacy | Per-user toggle | Per-collection visibility |

### Product Labels

Beauty e-commerce commonly uses labels to guide discovery:
- **New** - recently added products
- **Best Seller** - high sales volume
- **Leaving Soon** - low stock / being discontinued
- **Top Rated** - high average rating
- **Sale** - discounted price

These are implemented as a simple tag/label field on the product, rendered as a chip/badge on the card.

---

## Sources

- Project Planned-Architecture.md (tech stack, schema, rubric, API routes)
- Project DESIGN_SYSTEM.md (Minimalist Luxe design system, brand personality)
- Glossier.com (product categories, shopping features, product labels, engagement patterns)
- Xendit e-wallet documentation (PH e-wallets: GCASH, GRABPAY, PAYMAYA, SHOPEEPAY)
- Sephora app (industry standard beauty e-commerce features: favorites, wishlist, community, ratings)
- Philippine e-commerce market patterns (COD prevalence, e-wallet adoption, delivery-first UX)

---

## Confidence Assessment

| Area | Confidence | Notes |
|------|-----------|-------|
| Table stakes features | HIGH | Standard e-commerce patterns; rubric requirements are explicit |
| PH payment methods | HIGH | Xendit docs confirmed 4 e-wallets for PH; COD is manual flow |
| Favorites vs Wishlist | HIGH | Distinction is well-established in beauty e-commerce UX |
| Differentiators | MEDIUM | Shareable wishlist links are standard; per-item favorite count as social proof is common but implementation varies |
| Anti-features | HIGH | Lab exam scope is clear; complexity-based exclusion is well-justified |
| UX patterns | MEDIUM | Based on industry knowledge; specific PH beauty app patterns are less documented in English |