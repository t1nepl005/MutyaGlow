# Architecture Research — MutyaGlow

**Researched:** 2026-04-28
**Confidence:** HIGH (stack verified), MEDIUM (payment flow from docs)

---

## Component Architecture

### System Boundaries

```
┌─────────────────────────────────────────────────────────────┐
│                    Ionic + React 19 App                       │
│                                                               │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────────────┐  │
│  │ Products │ │   Cart   │ │ Wishlist │ │   Account      │  │
│  │   Page   │ │   Page   │ │  Page    │ │   Page         │  │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └──────┬─────────┘  │
│       │             │           │               │            │
│  ┌────┴─────────────┴───────────┴───────────────┴────────┐  │
│  │                   Zustand Stores                        │  │
│  │  authStore | productStore | cartStore | wishlistStore   │  │
│  │  favoriteStore | orderStore | addressStore              │  │
│  └────┬──────────────┬──────────────┬──────────────────────┘  │
│       │              │              │                         │
│  ┌────┴──────┐ ┌─────┴──────┐ ┌────┴──────────┐             │
│  │ Supabase  │ │  Axios     │ │  Capacitor    │             │
│  │  Client   │ │  HTTP      │ │  Plugins      │             │
│  │ (Auth +   │ │  (REST)    │ │ (Camera, Geo, │             │
│  │  Realtime)│ │            │ │  Haptics,     │             │
│  │           │ │            │ │  Toast)       │             │
│  └────┬──────┘ └─────┬──────┘ └───────────────┘             │
└───────┼──────────────┼──────────────────────────────────────┘
        │              │
   ┌────┴────┐    ┌───┴──────────────┐
   │ Supabase│    │ Express 5 API     │
   │ Auth    │    │  (Render)          │
   │ DB      │    │ ┌──────────────┐   │
   │ Realtime│    │ │ Public routes│   │
   │ Storage │    │ │ Auth routes  │   │
   └─────────┘    │ │ Admin routes│   │
                  │ │ Xendit webhhk│  │
                  │ └──────────────┘   │
                  │ ┌──────────────┐   │
                  │ │ Cloudinary   │   │
                  │ │ Upload       │   │
                  │ └──────────────┘   │
                  └────────────────────┘
                         │
                  ┌──────┴──────┐
                  │  Cloudinary  │
                  │  CDN (images)│
                  └─────────────┘
```

### Data Flow: Key Transactions

**1. Product Browse + Favorites**
```
App loads → Zustand productStore.fetchProducts() → GET /products
          → Supabase Realtime subscription on products table
User taps heart → POST /products/:id/favorite → DB insert favorites
               → Realtime event → all clients see updated count
```

**2. Cart Flow**
```
Add to cart → POST /cart (stock check server-side)
            → Zustand cartStore updated
            → Haptic feedback + Toast
Checkout → POST /orders → stock deduction
        → If Xendit: POST /xendit/create-invoice → redirect URL
        → If COD: order status = 'pending', no payment gateway
Xendit webhook → POST /xendit/webhook → verify signature → update order status
```

**3. Wishlist Sharing**
```
Create wishlist → POST /wishlists (name, items[])
Share → Generate: /wishlist/{share_token} (public, no auth)
Recipient → GET /wishlists/shared/:token → product list
         → "Add all to cart" or "Save to my wishlist" (auth required)
```

**4. Xendit Payment Flow**
```
User selects Xendit → POST /checkout/xendit
  → Server creates Payment Request (Xendit API)
  → Returns: { invoice_url, external_id, channel_code }
  → App opens invoice_url (in-app browser or redirect)
  → User completes payment (GCash/Maya/GrabPay/ShopeePay)
  → Xendit sends webhook: POST /webhooks/xendit
  → Server verifies Xendit signature header
  → Updates order status: 'paid' → 'confirmed'
```

---

## Database Schema (Expanded)

### New Tables (beyond Planned-Architecture.md)

#### `favorites`
| Column | Type | Default | Notes |
|--------|------|---------|-------|
| id | UUID (PK) | `gen_random_uuid()` | Auto |
| user_id | UUID (FK → auth.users) | — | Who favorited |
| product_id | UUID (FK → products) | — | Which product |
| created_at | TIMESTAMPTZ | `now()` | When |

**Unique:** `(user_id, product_id)` — one favorite per user per product
**Index:** `idx_favorites_product` on `product_id` (for count queries)
**Count query:** `SELECT product_id, COUNT(*) FROM favorites GROUP BY product_id`

#### `wishlists`
| Column | Type | Default | Notes |
|--------|------|---------|-------|
| id | UUID (PK) | `gen_random_uuid()` | Auto |
| user_id | UUID (FK → auth.users) | — | Owner |
| name | TEXT NOT NULL | — | "Birthday Haul" etc. |
| share_token | UUID | `gen_random_uuid()` | Public sharing token |
| is_public | BOOLEAN | `false` | Toggle sharing |
| created_at | TIMESTAMPTZ | `now()` | — |
| updated_at | TIMESTAMPTZ | `now()` | Auto-update trigger |

**Index:** `idx_wishlists_share_token` on `share_token` (public lookup)

#### `wishlist_items`
| Column | Type | Default | Notes |
|--------|------|---------|-------|
| id | UUID (PK) | `gen_random_uuid()` | Auto |
| wishlist_id | UUID (FK → wishlists) | — | Parent list |
| product_id | UUID (FK → products) | — | Product |
| added_at | TIMESTAMPTZ | `now()` | When added |

**Unique:** `(wishlist_id, product_id)` — no duplicates in same list

#### `addresses`
| Column | Type | Default | Notes |
|--------|------|---------|-------|
| id | UUID (PK) | `gen_random_uuid()` | Auto |
| user_id | UUID (FK → auth.users) | — | Owner |
| label | TEXT | `'Home'` | "Home", "Office", etc. |
| recipient_name | TEXT NOT NULL | — | Full name |
| phone | TEXT NOT NULL | — | PH mobile format |
| street | TEXT NOT NULL | — | Street address |
| barangay | TEXT NOT NULL | — | Barangay |
| city_municipality | TEXT NOT NULL | — | City/Municipality |
| province | TEXT NOT NULL | — | Province |
| postal_code | TEXT NOT NULL | — | ZIP code |
| is_default | BOOLEAN | `false` | Default address toggle |
| created_at | TIMESTAMPTZ | `now()` | — |

**Index:** `idx_addresses_user` on `user_id`

#### `profiles`
| Column | Type | Default | Notes |
|--------|------|---------|-------|
| id | UUID (FK → auth.users, PK) | — | Same as auth user ID |
| display_name | TEXT | `''` | User display name |
| phone | TEXT | `''` | Phone number |
| avatar_url | TEXT | `''` | Cloudinary URL |
| is_admin | BOOLEAN | `false` | Admin flag |
| created_at | TIMESTAMPTZ | `now()` | — |
| updated_at | TIMESTAMPTZ | `now()` | Auto-update trigger |

#### `payments`
| Column | Type | Default | Notes |
|--------|------|---------|-------|
| id | UUID (PK) | `gen_random_uuid()` | Auto |
| order_id | UUID (FK → orders) | — | Related order |
| method | TEXT NOT NULL | — | 'cod', 'xendit_ewallet', 'xendit_bank' |
| xendit_invoice_id | TEXT | — | Xendit invoice ID (if applicable) |
| xendit_external_id | TEXT | — | Xendit external ID |
| status | TEXT | `'pending'` | pending → paid → failed → expired |
| paid_at | TIMESTAMPTZ | — | When payment confirmed |
| created_at | TIMESTAMPTZ | `now()` | — |

**Index:** `idx_payments_order` on `order_id`
**Index:** `idx_payments_xendit` on `xendit_external_id`

### Modified Tables

#### `products` (additions)
| Column | Type | Default | Notes |
|--------|------|---------|-------|
| category_slug | TEXT | `''` | 'skincare', 'makeup', etc. |
| tags | JSONB | `'[]'` | ["new", "best-seller", "sale"] |
| favorite_count | INTEGER | `0` | Denormalized count (updated via trigger or batch) |

#### `orders` (additions)
| Column | Type | Default | Notes |
|--------|------|---------|-------|
| delivery_address_id | UUID (FK → addresses) | — | Delivery address |
| payment_method | TEXT | `'cod'` | 'cod', 'xendit_ewallet', 'xendit_bank' |
| payment_id | UUID (FK → payments) | — | Payment record |

---

## API Routes (Expanded)

### New Public Routes
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/products/:category` | Products by category slug |
| GET | `/wishlists/shared/:token` | Public wishlist view |

### New Authenticated Routes
| Method | Path | Purpose |
|--------|------|---------|
| POST | `/products/:id/favorite` | Toggle favorite (insert/delete) |
| GET | `/favorites` | User's favorited products |
| GET | `/wishlists` | User's wishlists |
| POST | `/wishlists` | Create wishlist |
| PATCH | `/wishlists/:id` | Update wishlist (rename, toggle public) |
| DELETE | `/wishlists/:id` | Delete wishlist |
| POST | `/wishlists/:id/items` | Add product to wishlist |
| DELETE | `/wishlists/:id/items/:productId` | Remove from wishlist |
| GET | `/addresses` | User's saved addresses |
| POST | `/addresses` | Add address |
| PATCH | `/addresses/:id` | Update address |
| DELETE | `/addresses/:id` | Remove address |
| GET | `/profile` | Get user profile |
| PATCH | `/profile` | Update profile |
| POST | `/checkout/xendit` | Create Xendit payment request |

### New Webhook Route
| Method | Path | Purpose |
|--------|------|---------|
| POST | `/webhooks/xendit` | Xendit payment callback |

### New Admin Routes
| Method | Path | Purpose |
|--------|------|---------|
| GET | `/admin/orders/:id/payments` | View payment details |
| PATCH | `/admin/payments/:id` | Update payment status |
| POST | `/admin/seed` | Trigger product seed |

---

## Frontend Store Architecture (Zustand)

```
stores/
├── useAuthStore.ts          # user, session, role, login/logout
├── useProductStore.ts       # products[], category filter, realtime
├── useCartStore.ts          # cartItems[], persist to localStorage
├── useFavoriteStore.ts      # favorites Set<product_id>, count map
├── useWishlistStore.ts      # wishlists[], activeWishlist, sharedWishlist
├── useOrderStore.ts         # orders[], currentOrder
├── useAddressStore.ts       # addresses[], defaultAddress
├── useCheckoutStore.ts      # checkout flow: address → delivery → payment → confirm
└── useDeliveryStore.ts      # delivery services, selected service
```

### Cart Store Pattern (persist)
```typescript
interface CartStore {
  items: CartItem[];
  addItem: (product: Product, qty: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, qty: number) => void;
  clearCart: () => void;
  subtotal: () => number;
  itemCount: () => number;
}
// persist: { name: 'mutyaglow-cart', partialize: (s) => ({ items: s.items }) }
```

### Favorite Store Pattern (realtime count)
```typescript
interface FavoriteStore {
  favorites: Set<string>;          // product_ids user has favorited
  favoriteCounts: Map<string, number>; // product_id → count
  toggleFavorite: (productId: string) => void;
  isFavorited: (productId: string) => boolean;
  getCount: (productId: string) => number;
}
```

---

## Build Order (Dependency Chain)

```
Phase 1: Auth + Profile + DB Schema + Seed
  → All other phases depend on authenticated users and product data

Phase 2: Product Catalog + Favorites
  → Product browsing is the core value; favorites share the product card UI

Phase 3: Cart + Checkout (COD)
  → Cart depends on products; COD is simplest payment

Phase 4: Xendit Integration + Webhook
  → Extends checkout with e-wallet/bank; depends on working COD flow

Phase 5: Wishlists + Sharing
  → Depends on products and auth; sharing is a differentiator

Phase 6: Admin Panel + Order Management
  → Depends on orders existing; can be partially parallel with Phase 4-5

Phase 7: Native Features + Polish
  → Camera, Geolocation, Haptics, Toast, UI refinement
```

---

## Xendit Integration Architecture

### Payment Request Flow (Recommended over Invoice API)

```
1. User selects e-wallet channel (GCash/Maya/GrabPay/ShopeePay)
2. Frontend: POST /checkout/xendit { orderId, channelCode }
3. Backend:
   a. Validate order exists + user owns it
   b. Create Xendit Payment Request:
      POST https://api.xendit.co/payment_requests
      {
        reference_id: order_id,
        amount: total_in_cents,
        currency: "PHP",
        payment_method: {
          type: "EWALLET",
          reusability: "ONE_TIME_USE",
          e_wallet: { channel_code: "ID_GCASH" | "PH_PAYMAYA" | ... }
        },
        customer: { ... }
      }
   c. Store payment record with xendit_external_id
   d. Return action URL to frontend
4. Frontend: Open action URL (in-app browser / deep link)
5. Xendit webhook: POST /webhooks/xendit
   a. Verify X-CALLBACK-VERIFICATION-TOKEN header
   b. Match external_id to payment record
   c. Update payment status → update order status
```

### Webhook Security
- Verify `X-CALLBACK-VERIFICATION-TOKEN` matches Xendit dashboard config
- Idempotent: check if payment already processed before updating
- Log all webhook payloads for debugging

### COD Flow (No Xendit)
```
1. User selects COD
2. Order created with status='pending', payment_method='cod'
3. No Xendit API call — purely in-app logic
4. Admin sees pending COD orders → confirms → status='confirmed'
```

---

## Seed Data Architecture

### Seed Strategy
- Supabase `seed.sql` in `supabase/seed.sql` (auto-runs on `supabase db reset`)
- Or Node.js seed script via `npm run seed` (for production)
- Products reference placeholder Cloudinary URLs (images uploaded post-seed)

### Category Map
```sql
INSERT INTO categories (slug, name, display_order) VALUES
  ('skincare', 'Skincare', 1),
  ('makeup', 'Makeup', 2),
  ('haircare', 'Haircare', 3),
  ('bodycare', 'Body Care', 4),
  ('fragrances', 'Fragrances', 5),
  ('nailcare', 'Nail Care', 6),
  ('tools-accessories', 'Tools & Accessories', 7);
```

### Product Pricing Guidelines (PH Market)
- Skincare: ₱199–₱899 (serums higher, cleansers lower)
- Makeup: ₱149–₱599
- Haircare: ₱199–₱699
- Bodycare: ₱149–₱499
- Fragrances: ₱299–₱1,499
- Nailcare: ₱99–₱299
- Tools: ₱99–₱799 (brushes sets higher)

All prices in centavos (multiply by 100).

---

## Routing Correction (CRITICAL)

**Planned-Architecture.md says React Router v7 — this is INCORRECT.**

`@ionic/react-router@8.x` has a hard peer dependency on `react-router@^5.0.1`. React Router v7 does NOT work with Ionic React 8. Use `react-router@5.3.4` + `react-router-dom@5.3.4`.

This affects:
- All `<Route>` components (v5 syntax, not v6/v7)
- `useHistory()` instead of `useNavigate()`
- No data routers or loaders
- `<Switch>` instead of `<Routes>`