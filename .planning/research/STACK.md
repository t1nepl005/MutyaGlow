# Technology Stack

**Project:** MutyaGlow
**Researched:** 2026-04-28

## Critical Compatibility Finding

**React Router v7 is NOT compatible with Ionic React 8.** Every version of `@ionic/react-router@8.x` (through 8.8.4) has a hard peer dependency on `react-router: ^5.0.1` and `react-router-dom: ^5.0.1`. The Planned Architecture listed "React Router v7 (Ionic wrapper)" -- this must be corrected to React Router v5.3.4. React Router v7 has a completely different API (data routers, loaders, actions) that Ionic's `IonReactRouter` and `IonRouterOutlet` do not support. Using v7 will cause runtime failures in navigation and page transitions.

**Confidence:** HIGH -- verified from npm peerDependencies of @ionic/react-router@8.8.4 and confirmed by official Ionic documentation.

---

## Recommended Stack

### Core Framework

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Ionic React | 8.8.4 | Hybrid mobile UI framework | Only viable option for hybrid React mobile with native feel; built-in page transitions, gestures, platform-adaptive styling | HIGH |
| React | 19.x | UI library | Per project decision; Ionic 8 peer dep is `>=16.8.6` so React 19 satisfies it | MEDIUM |
| TypeScript | 5.x | Type safety | Standard for production React apps; prevents runtime errors in cart/order logic | HIGH |
| Vite | 6.x | Build tool | Default for Ionic React starters; fast HMR, ESM-native | HIGH |

### Routing (CRITICAL CORRECTION)

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| react-router | 5.3.4 | Client-side routing | **Required** by @ionic/react-router peer dep; v6/v7 are incompatible with Ionic's IonReactRouter | HIGH |
| react-router-dom | 5.3.4 | DOM bindings for routing | Same version as react-router; required peer dep | HIGH |
| @ionic/react-router | 8.8.4 | Ionic router wrapper | Wraps react-router v5 to enable Ionic page lifecycle (IonRouterOutlet, page transitions) | HIGH |

**Why NOT React Router v7:** React Router v7 (aka Remix v3) uses data routers (`createBrowserRouter`), loaders, and actions. Ionic's `IonReactRouter` extends the v5 `<Router>` component pattern and `IonRouterOutlet` depends on v5's `<Route>` component API. These are fundamentally incompatible. Attempting v7 will break all Ionic navigation, tab routing, and page transitions.

### Mobile Shell

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| @capacitor/core | 7.6.2 | Native bridge runtime | Per project decision; stable LTS line; v8 exists but v7 is battle-tested | HIGH |
| @capacitor/cli | 7.6.2 | CLI for native project management | Must match core version | HIGH |
| @capacitor/android | 7.6.2 | Android platform | APK build target per rubric | HIGH |
| @capacitor/ios | 7.6.2 | iOS platform | Optional secondary target | HIGH |

**Note on Capacitor v8:** Capacitor v8.3.1 is the latest. The project can upgrade later, but v7.6.2 is the latest v7 release and is fully stable. Plugin ecosystem for v7 is mature. If upgrading, use `npm install @capacitor/camera@latest-8` tag convention.

### Capacitor Native Plugins

| Plugin | Version | Purpose | When to Use | Confidence |
|--------|---------|---------|-------------|------------|
| @capacitor/camera | 7.0.5 | Photo capture / gallery select | Admin product image uploads; returns URI/base64 for Cloudinary upload | HIGH |
| @capacitor/geolocation | 7.1.8 | GPS position access | Delivery area validation; check coverage zones | HIGH |
| @capacitor/toast | 7.0.4 | Native toast notifications | Cart feedback ("Added to cart"), order status updates | HIGH |
| @capacitor/haptics | 7.0.5 | Tactile feedback | Cart add confirmation, form validation errors, button presses | HIGH |

### Backend

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Express | 5.2.1 | REST API server | Per project decision; rubric requires Node.js backend; ESM support in v5 | HIGH |
| Node.js | 18+ (LTS) | Runtime | Required by xendit-node SDK (v7.0.0 needs Node 18+) | HIGH |
| cors | 2.8.5 | CORS middleware | Required for Ionic dev server (localhost:8100) to call API (localhost:3000) | HIGH |
| dotenv | 16.x | Environment variable loading | Standard for Express config | HIGH |
| multer | 1.4.5-lts | File upload handling | Cloudinary image uploads from admin panel | HIGH |
| cloudinary | 2.x | Image CDN upload/transform | Per project decision; CDN delivery, auto-quality, responsive transforms | HIGH |
| xendit-node | 7.0.0 | Payment processing SDK | Official SDK; PH e-wallet, bank transfer, OTC support | HIGH |

### Database & Auth

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Supabase PostgreSQL | 15.x | Primary database | Managed Postgres with Auth, Realtime, RLS built in; free tier sufficient | HIGH |
| @supabase/supabase-js | 2.105.1 | Client SDK | Auth, Realtime subscriptions, RLS-aware queries | HIGH |
| Supabase Auth | Built-in | Email/password auth | JWT session management, RLS integration, zero custom session code | HIGH |

### State Management

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Zustand | 5.0.12 | Global state management | Minimal boilerplate; slices pattern for cart/auth/products; built-in persist/devtools | HIGH |
| zustand/middleware (persist) | Built-in | Local/session storage sync | Cart persistence across refresh; partialize to only persist cart items, not transient state | HIGH |
| zustand/middleware (devtools) | Built-in | Redux DevTools integration | Debug state changes during development | HIGH |
| zustand/middleware (immer) | Built-in | Immutable updates with mutable syntax | Cart quantity updates, nested product state changes | MEDIUM |

### HTTP & API

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Axios | 1.15.2 | HTTP client | Per project decision; request/response interceptors for auth token injection | HIGH |

### Icons & Styling

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Lucide React | 1.11.0 | Icon library | Lightweight, tree-shakeable; thin-stroke aesthetic matches design system | HIGH |
| Tailwind CSS | 4.2.4 | Utility-first CSS | Custom layout, spacing, responsive utilities; composes with Ionic CSS | HIGH |
| @ionic/react CSS | Built-in | Component styling | Native feel for Ionic components; platform-adaptive | HIGH |

### Payments (Xendit)

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| xendit-node | 7.0.0 | Payment SDK | Official Node SDK for Invoice API and Payment Request API | HIGH |

---

## Xendit Integration Patterns for PH E-Commerce

### PH Payment Channels (Verified from Xendit Docs)

**E-Wallets (primary for PH consumers):**

| Channel Code | Name | Approval Flow | Settlement |
|--------------|------|---------------|------------|
| GCASH | GCash | REDIRECT | T+2 Business Days |
| PAYMAYA | Maya (formerly PayMaya) | REDIRECT, SKIP | T+2 Business Days |
| GRABPAY | GrabPay | REDIRECT, SKIP | T+2 Business Days |
| SHOPEEPAY | ShopeePay | REDIRECT, SKIP | T+2 Business Days |

**Bank Transfers / Online Banking (secondary):**

| Channel Code | Name | Settlement |
|--------------|------|------------|
| BDO_ONLINE_BANKING | BDO | T+1 Business Days |
| BPI_ONLINE_BANKING | BPI | T+1 Business Days |
| METROBANK_ONLINE_BANKING | Metrobank | T+1 Business Days |
| UNIONBANK_ONLINE_BANKING | UnionBank | T+1 Business Days |
| INSTAPAY_ONLINE_BANKING | InstaPay | T+1 Business Days |
| PESONET_ONLINE_BANKING | PESONet | T+1 Business Days |

(22 bank channels total available)

**Over-the-Counter (for unbanked users):**

| Channel Code | Name | Settlement |
|--------------|------|------------|
| 7ELEVEN | 7-Eleven | T+5 Business Days |
| CEBUANA | Cebuana Lhuillier | T+2 Business Days |
| MLHUILLIER | M.Lhuillier | T+2 Business Days |
| PALAWAN | Palawan Pawnshop | T+2 Business Days |
| LBC | LBC | T+2 Business Days |
| SM_BILLS_PAYMENT | SM Bills Payment | T+2 Business Days |

(14 OTC channels total)

**Other:** QRPH (national QR standard), CARDS (Visa/MC), BILLEASE (PayLater)

### Recommended Integration Approach

**Use the Payment Request API (not Invoice API) for e-wallet payments.** The Payment Request API gives direct control over channel selection and is the modern Xendit API. The Invoice API generates a hosted payment page -- useful for letting the user choose, but less branded.

**Architecture for MutyaGlow checkout:**

```
User selects payment method in app
        |
        v
Frontend sends POST /api/checkout { items, payment_method: 'GCASH' }
        |
        v
Express backend:
  1. Validate cart + stock
  2. Calculate totals (centavos)
  3. Create Xendit Payment Request via xendit-node SDK
     - country: "PH"
     - currency: "PHP"
     - channel_code: "GCASH" | "PAYMAYA" | etc.
     - request_amount: total in centavos / 100 (Xendit uses decimal PHP)
  4. Return payment_request_id + redirect URL to frontend
        |
        v
Frontend redirects user to Xendit redirect URL
        |
        v
User completes payment in GCash/Maya app
        |
        v
Xendit sends webhook to POST /api/webhook/xendit
        |
        v
Express backend:
  1. Verify webhook signature
  2. Update order status
  3. Deduct stock
  4. Clear cart
```

**COD handling:** Cash on Delivery is NOT a Xendit channel. Handle it entirely in app logic:
- Frontend: User selects "Cash on Delivery" as payment method
- Backend: Bypass Xendit, set `order.status = 'pending'`, `order.payment_method = 'COD'`
- No payment request created until delivery

**Sandbox setup:**
- Use Xendit sandbox secret key (prefixed `xnd_development_`)
- Sandbox base URL: `https://api.xendit.co` (same as production; key determines mode)
- Test e-wallet flows using Xendit's simulate endpoint: `POST /payment_requests/{id}/payments/simulate`
- All PH channel codes work in sandbox

**Confidence:** HIGH -- verified from xendit-node v7.0.0 SDK docs and official Xendit payment channels documentation.

---

## Zustand Best Practices for Cart/Wishlist/Favorites

### Store Architecture: Slices Pattern

Use the Zustand slices pattern (officially documented) to keep stores focused and composable. Each domain gets its own slice function, combined into a single store with shared middleware.

**Recommended store structure:**

```typescript
// stores/useCartStore.ts
import { create } from 'zustand'
import { persist, createJSONStorage, devtools } from 'zustand/middleware'

interface CartItem {
  id: string
  product_id: string
  name: string
  price: number  // centavos
  quantity: number
  image: string
}

interface CartState {
  items: CartItem[]
  addItem: (item: Omit<CartItem, 'id'>) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  totalItems: () => number
  totalAmount: () => number
}

export const useCartStore = create<CartState>()(
  devtools(
    persist(
      (set, get) => ({
        items: [],
        addItem: (item) => set((state) => ({
          items: [...state.items, { ...item, id: crypto.randomUUID() }]
        })),
        removeItem: (id) => set((state) => ({
          items: state.items.filter((i) => i.id !== id)
        })),
        updateQuantity: (id, quantity) => set((state) => ({
          items: state.items.map((i) =>
            i.id === id ? { ...i, quantity } : i
          )
        })),
        clearCart: () => set({ items: [] }),
        totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
        totalAmount: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      }),
      {
        name: 'mutya-cart',
        storage: createJSONStorage(() => localStorage),
        partialize: (state) => ({ items: state.items }),  // only persist items, not actions
      }
    ),
    { name: 'CartStore' }
  )
)
```

**Key patterns for MutyaGlow:**

1. **Persist cart to localStorage** -- Cart must survive page refresh and app restart. Use `partialize` to only persist `items`, not action functions.

2. **Derived values as getters** -- `totalItems()` and `totalAmount()` as `get()` calls, not stored state. This prevents stale derived data.

3. **Immutable updates** -- Always spread/create new arrays in setters. Never mutate `state.items` directly.

4. **Wishlist/favorites as separate store** -- Keep wishlist in its own store with similar structure:

```typescript
// stores/useWishlistStore.ts
interface WishlistState {
  productIds: Set<string>  // or string[] for JSON serialization
  toggle: (productId: string) => void
  isWishlisted: (productId: string) => boolean
}
```

5. **Product store with Realtime integration** -- The product store bridges Supabase Realtime events into Zustand state:

```typescript
// stores/useProductStore.ts
interface ProductState {
  products: Product[]
  loading: boolean
  setProducts: (products: Product[]) => void
  addProduct: (product: Product) => void
  updateProduct: (product: Product) => void
  removeProduct: (id: string) => void
}
```

6. **Avoid immer middleware initially** -- Standard spread operators work fine for flat cart items. Only add immer if nested updates become painful. The v5 immer+slice typing fix (v5.0.11 #3371) is available if needed.

**Confidence:** HIGH -- verified from Zustand v5.0.12 official docs, slices pattern guide, and persist middleware docs.

---

## Supabase Realtime Patterns for Product Listings

### Channel-Based Subscription (v2 API)

Supabase Realtime uses a channel-based API. Each subscription creates a WebSocket channel that listens for Postgres CDC (Change Data Capture) events.

**Recommended pattern for MutyaGlow:**

```typescript
// hooks/useRealtimeProducts.ts
import { supabase } from '../services/supabase'
import { useProductStore } from '../stores/useProductStore'
import { useEffect, useRef } from 'react'

export function useRealtimeProducts() {
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)
  const { setProducts, addProduct, updateProduct, removeProduct } = useProductStore()

  useEffect(() => {
    // Fetch initial data
    const fetchProducts = async () => {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('available', true)
      if (data) setProducts(data)
    }
    fetchProducts()

    // Subscribe to realtime changes
    const channel = supabase
      .channel('products-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        (payload) => {
          switch (payload.eventType) {
            case 'INSERT':
              addProduct(payload.new as Product)
              break
            case 'UPDATE':
              updateProduct(payload.new as Product)
              break
            case 'DELETE':
              removeProduct(payload.old.id)
              break
          }
        }
      )
      .subscribe()

    channelRef.current = channel

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
      }
    }
  }, [])

  return useProductStore()
}
```

**Critical patterns:**

1. **Always clean up channels** -- Call `supabase.removeChannel(channel)` in useEffect cleanup. Leaked channels cause memory leaks and unnecessary WebSocket connections.

2. **Fetch initial data first, then subscribe** -- Realtime only sends *changes* after subscription. Load existing data with a standard query first.

3. **Filter for available products** -- Use `filter: 'available=eq.true'` on the channel to only receive events for available products, reducing noise.

4. **Chain multiple subscriptions on one channel** -- For admin view, chain products + orders on a single channel:

```typescript
const adminChannel = supabase
  .channel('admin-dashboard')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, handleProductChange)
  .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, handleOrderChange)
  .subscribe()
```

5. **Enable Realtime on tables in Supabase dashboard** -- Realtime must be enabled per table. Go to Database > Replication and enable for `products`, `orders`, `delivery_services`.

6. **RLS applies to Realtime** -- Users only receive events for rows they can SELECT. Public tables (products, delivery_services) work for anonymous users. Cart items and orders require authenticated subscriptions.

**Confidence:** HIGH -- verified from Supabase v2 JS SDK documentation and official Realtime guide.

---

## Ionic 8 + React 19 Compatibility

### Verified Compatibility Matrix

| Component | Peer Dependency | Actual Version | Compatible? | Notes |
|-----------|---------------|----------------|-------------|-------|
| @ionic/react | react >=16.8.6 | React 19.x | YES (semver) | Satisfies peer dep; may have untested edge cases |
| @ionic/react-router | react-router ^5.0.1 | **MUST use v5.3.4** | YES (only v5) | v6/v7 will cause runtime failures |
| @ionic/react-router | react-router-dom ^5.0.1 | **MUST use v5.3.4** | YES (only v5) | Same constraint |
| @ionic/react | react-dom >=16.8.6 | React DOM 19.x | YES (semver) | Satisfies peer dep |
| Capacitor 7 | @ionic/react >=5.0.0 | 8.8.4 | YES | Compatible |

### React 19 Risk Assessment

**MEDIUM confidence** on React 19 runtime stability with Ionic 8.

React 19 satisfies the peer dependency (`>=16.8.6`), but Ionic 8 was developed and tested primarily against React 17 and 18. React 19 changes include:
- Ref cleanup functions (may affect Ionic ref-based components)
- `useDeferredValue` behavior changes
- `useEffect` timing changes in Strict Mode

**Mitigation:** Test all Ionic page transitions, tab navigation, modals, and alerts early in development. If issues arise, downgrade to React 18.3.1 (latest v18) which is the safest choice.

### React Router v5 Notes

React Router v5.3.4 is the final v5 release. It is stable and will not receive updates. Key API differences from v7:
- Uses `<Switch>`, `<Route>`, `<Redirect>` components (not data router API)
- `useParams()`, `useHistory()`, `useLocation()` hooks (not `useNavigate()`)
- `history.push()` / `history.replace()` for navigation (not `navigate()`)
- `render` prop on `<Route>` for inline rendering

These are well-known APIs with extensive community knowledge. No migration concern.

**Confidence:** HIGH on routing compatibility (verified from npm), MEDIUM on React 19 runtime.

---

## Seed Data Strategies for Product Catalogs in Supabase

### Approach 1: `supabase/seed.sql` (Recommended for MutyaGlow)

Supabase CLI supports a `supabase/seed.sql` file that runs after migrations when you run `supabase db reset`. This is the canonical way to seed local development data.

**Format:**

```sql
-- supabase/seed.sql
-- Run with: supabase db reset

-- Products
INSERT INTO products (id, name, price, description, image, category, available, rating, stock) VALUES
  ('a1b2c3d4-...', 'Glow Serum', 49900, 'Radiance-boosting vitamin C serum', 'https://res.cloudinary.com/.../glow-serum.jpg', 'Serums', true, 4.8, 50),
  ('e5f6g7h8-...', 'Rose Toner', 29900, 'Alcohol-free rose water toner', 'https://res.cloudinary.com/.../rose-toner.jpg', 'Toners', true, 4.5, 75),
  -- ... more products
  ;

-- Delivery Services
INSERT INTO delivery_services (id, name, description, coverage_areas, pricing, estimated_time, rating, available) VALUES
  ('i9j0k1l2-...', 'Metro Manila Express', 'Same-day delivery within Metro Manila', '["Metro Manila"]', 9900, 'Same day', 4.7, true),
  -- ... more services
  ;
```

**Why this approach:**
- Runs automatically with `supabase db reset` (no manual steps)
- Idempotent with `supabase db reset` (fresh DB each time)
- Version controlled alongside migrations
- Simple SQL INSERT statements -- no tooling overhead

### Approach 2: Node.js Seed Script

For more complex seeding (random data generation, Cloudinary image uploads, foreign key relationships):

```typescript
// scripts/seed.ts
import { createClient } from '@supabase/supabase-js'
import { supabaseUrl, supabaseServiceKey } from '../server/config'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function seed() {
  // Insert products with generated UUIDs
  const { error } = await supabase.from('products').insert([
    { name: 'Glow Serum', price: 49900, category: 'Serums', ... },
    // ...
  ])
  if (error) throw error
}

seed()
```

**When to use:** Only if you need dynamic data (e.g., generating 100+ products with randomized attributes, or uploading images to Cloudinary as part of seeding).

### Approach 3: Supabase Dashboard Manual Insert

For quick prototyping, use the Supabase dashboard Table Editor to manually insert rows.

**When to use:** Never for production. Only for quick ad-hoc testing during early development.

### Recommendation for MutyaGlow

**Use Approach 1 (seed.sql) as the primary strategy.** The product catalog is small (10-30 beauty products for a lab project), so SQL INSERT statements are sufficient. Create a seed file with:
- 10-15 products across categories (Serums, Toners, Moisturizers, Cleansers, Masks)
- 2-3 delivery services
- Cloudinary placeholder URLs (upload real images later via admin panel)

**Run once for initial setup, then maintain via admin CRUD operations.**

**Confidence:** MEDIUM -- Supabase docs for seed.sql exact format were unreachable (404s), but the pattern is well-established in the Supabase CLI community and confirmed by partial documentation access.

---

## Alternatives Considered

| Category | Recommended | Alternative | Why Not |
|----------|-------------|-------------|---------|
| Routing | React Router v5.3.4 | React Router v7 | Ionic React 8 hard-depends on v5; v7 API is incompatible |
| Routing | React Router v5.3.4 | React Router v6 | Same incompatibility; v6 removed `<Switch>`, uses `<Routes>` |
| React | 19.x | React 18.3.1 | 18 is safer (better tested with Ionic); 19 works but has MEDIUM risk; use 18 if issues arise |
| Mobile Shell | Capacitor 7.6.2 | Capacitor 8.3.1 | v8 is latest but v7 is per project decision and fully stable; upgrade path exists |
| Payments | Xendit Payment Request API | Xendit Invoice API | Invoice creates hosted payment page (less branded); Payment Request gives direct channel control |
| Payments | Xendit | PayMongo (PH-native) | PayMongo is PH-only, simpler API, but Xendit has more channels, better docs, official Node SDK |
| Payments | Xendit | Stripe | Stripe has limited PH payment methods; Xendit dominates PH e-commerce |
| State | Zustand | Redux Toolkit | Overkill for this scope; Zustand has 1/10 the boilerplate |
| State | Zustand | Jotai | Atomic model doesn't fit cart (aggregate state); Zustand stores map naturally |
| State | Zustand | React Context | Provider nesting, no devtools, unnecessary re-renders on every state change |
| HTTP | Axios | fetch API | Axios interceptors simplify auth token injection and error handling; fetch requires manual wrapper |
| Icons | Lucide React | Ionicons | Lucide is lighter (tree-shakeable), more modern; Ionicons is heavier but bundled with Ionic |
| CSS | Tailwind + Ionic CSS | Tailwind alone | Ionic CSS provides platform-adaptive component styling that Tailwind cannot replicate |
| CSS | Tailwind + Ionic CSS | Ionic CSS alone | Ionic CSS is insufficient for custom layouts, spacing, responsive utilities |
| DB Seed | seed.sql | Prisma Seed | Prisma not used; Supabase has native seed.sql support |
| DB Seed | seed.sql | Faker.js script | Overkill for 10-15 products; SQL is simpler and version-controlled |

---

## Installation

```bash
# Create Ionic React project
npm install -g @ionic/cli
ionic start mutya-glow blank --type react
cd mutya-glow

# Core dependencies (corrected versions)
npm install react@19 react-dom@19
npm install react-router@5.3.4 react-router-dom@5.3.4
npm install @ionic/react@8 @ionic/react-router@8

# Capacitor
npm install @capacitor/core@7 @capacitor/cli@7
npx cap init mutya-glow com.mutyaglow.app
npm install @capacitor/android@7

# Capacitor plugins
npm install @capacitor/camera@7 @capacitor/geolocation@7 @capacitor/toast@7 @capacitor/haptics@7
npx cap sync

# State management
npm install zustand

# HTTP & API
npm install axios

# Supabase client
npm install @supabase/supabase-js

# Icons
npm install lucide-react

# Dev dependencies
npm install -D @types/react-router-dom tailwindcss typescript
```

### Backend installation (separate server/ directory)

```bash
cd server
npm init -y

# Core
npm install express@5 cors dotenv

# Payments
npm install xendit-node

# Image storage
npm install cloudinary multer

# Dev dependencies
npm install -D typescript @types/express @types/cors @types/multer tsx
```

---

## Sources

- @ionic/react-router@8.8.4 peerDependencies (npm registry) -- React Router v5 requirement
- @ionic/react@8.8.4 peerDependencies (npm registry) -- React >=16.8.6 requirement
- Zustand v5.0.12 (npm registry + Context7 docs from pmndrs/zustand)
- Supabase Realtime docs (Context7 from supabase/supabase)
- Xendit PH payment channels (docs.xendit.co/available-payment-channels.html -- verified 43 PH channels)
- xendit-node v7.0.0 (GitHub + npm registry) -- Node 18+ requirement
- Capacitor 7 plugin versions (npm registry) -- camera@7.0.5, geolocation@7.1.8, toast@7.0.4, haptics@7.0.5
- Capacitor docs (Context7 from ionic-team/capacitor-docs)
- Express v5.2.1, Axios v1.15.2, Tailwind v4.2.4, Lucide React v1.11.0 (npm registry)