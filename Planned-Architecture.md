# MutyaGlow — Planned Architecture

> Lab Exam: Prof Elective 4 — Advanced Mobile Development: Hybrid
> Based on: TagudinLocals-HybridActivity reference architecture
> Rubric: 60 points (Existing App 10 | Backend API 10 | Dynamic Fetch 10 | Add to Cart 10 | Native Feature 10 | UI/Responsiveness 10)

---

## Stack Overview

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Frontend** | Ionic 8 + React 19 + TypeScript | React over Angular (per preference); Ionic for hybrid mobile |
| **Mobile Shell** | Capacitor 7 | Native bridge for camera, geolocation, haptics |
| **Backend** | Express 5 (Node.js ESM) | Same pattern as reference; deployed on Render |
| **Database** | Supabase PostgreSQL | Managed Postgres with built-in Auth + Realtime |
| **Auth** | Supabase Auth (email/password) | Account-based auth, not PIN; handles sessions, JWTs, RLS automatically |
| **Image Storage** | Cloudinary | CDN delivery, auto-quality, transforms (same as reference) |
| **Icons** | Lucide React | Lightweight, tree-shakeable icon set |
| **State Mgmt** | Zustand | Minimal boilerplate; replaces Angular BehaviorSubject pattern |
| **HTTP Client** | Axios | Simpler interceptors vs fetch; auth header injection |
| **Routing** | React Router v5.3.4 (Ionic wrapper) | Pinned to v5 to ensure Ionic navigation stack stability |
| **Styling** | Ionic CSS + Tailwind CSS | Ionic components for native feel, Tailwind for custom layout |

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────┐
│                   Ionic + React App                  │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │
│  │ Products │ │   Cart   │ │ Checkout │ │ Admin  │ │
│  │   Page   │ │   Page   │ │   Page   │ │  Page  │ │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └───┬────┘ │
│       │             │           │            │      │
│  ┌────┴─────────────┴───────────┴────────────┴────┐ │
│  │              Zustand Stores                     │ │
│  │  (products, cart, auth, orders, delivery)      │ │
│  └────┬─────────────┬───────────┬─────────────────┘ │
│       │             │           │                    │
│  ┌────┴─────┐ ┌─────┴────┐ ┌───┴──────────┐         │
│  │ Supabase │ │  Axios   │ │ Capacitor    │         │
│  │  Client  │ │  HTTP    │ │ Plugins      │         │
│  │ (Auth +  │ │ (REST)   │ │ (Camera,     │         │
│  │  Realtime│ │          │ │  Geolocation)│         │
│  └────┬─────┘ └─────┬────┘ └──────────────┘         │
└───────┼──────────────┼──────────────────────────────┘
        │              │
   ┌────┴────┐    ┌───┴──────────┐
   │ Supabase│    │ Express API   │
   │ ┌──────┐│    │  (Render)     │
   │ │ Auth ││    │ ┌──────────┐  │
   │ ├──────┤│    │ │ Routes   │  │
   │ │  DB  ││    │ │ + Admin  │  │
   │ ├──────┤│    │ │ Auth MW  │  │
   │ │Real- ││    │ └──────────┘  │
   │ │time  ││    │ ┌──────────┐  │
   │ └──────┘│    │ │Cloudinary│  │
   └─────────┘    │ │  Upload  │  │
                  └──────────────┘
                         │
                  ┌──────┴──────┐
                  │  Cloudinary  │
                  │  CDN (images)│
                  └─────────────┘
```

---

## Database Schema (Supabase)

### `products`

| Column | Type | Default | Notes |
|--------|------|---------|-------|
| id | UUID (PK) | `gen_random_uuid()` | Auto-generated |
| name | TEXT NOT NULL | — | Product name |
| price | INTEGER NOT NULL | — | In centavos (₱1 = 100) |
| description | TEXT | `''` | Product description |
| image | TEXT | `''` | Cloudinary URL |
| category | TEXT | `''` | Product category |
| available | BOOLEAN | `true` | Availability toggle |
| rating | NUMERIC(2,1) | `0` | 0.0 – 5.0 |
| stock | INTEGER | `0` | Inventory count |
| created_at | TIMESTAMPTZ | `now()` | Creation timestamp |

### `cart_items`

| Column | Type | Default | Notes |
|--------|------|---------|-------|
| id | UUID (PK) | `gen_random_uuid()` | Auto-generated |
| user_id | UUID (FK → auth.users) | — | Links to Supabase Auth |
| product_id | UUID (FK → products) | — | Links to product |
| name | TEXT NOT NULL | — | Snapshot of product name |
| price | INTEGER NOT NULL | — | Snapshot of price at add time |
| quantity | INTEGER NOT NULL | `1` | Item count |
| created_at | TIMESTAMPTZ | `now()` | When added |

**Index:** `idx_cart_items_user` on `user_id`

### `orders`

| Column | Type | Default | Notes |
|--------|------|---------|-------|
| id | UUID (PK) | `gen_random_uuid()` | Auto-generated |
| user_id | UUID (FK → auth.users) | — | Who placed the order |
| customer_info | JSONB NOT NULL | — | Name, phone, address |
| items | JSONB NOT NULL | — | Order line items snapshot |
| subtotal | INTEGER NOT NULL | — | Pre-delivery total |
| delivery_fee | INTEGER | `0` | Delivery cost |
| total_amount | INTEGER NOT NULL | — | Final total |
| status | TEXT | `'pending'` | pending → confirmed → shipped → delivered |
| created_at | TIMESTAMPTZ | `now()` | Order timestamp |

### `delivery_services`

| Column | Type | Default | Notes |
|--------|------|---------|-------|
| id | UUID (PK) | `gen_random_uuid()` | Auto-generated |
| name | TEXT NOT NULL | — | Service name |
| description | TEXT | `''` | Service details |
| coverage_areas | JSONB | `'[]'` | Areas served |
| pricing | INTEGER | `0` | Fee in centavos |
| estimated_time | TEXT | `''` | "1-2 days" etc. |
| rating | NUMERIC(2,1) | `0` | Service rating |
| image | TEXT | `''` | Cloudinary URL |
| available | BOOLEAN | `true` | Active toggle |
| created_at | TIMESTAMPTZ | `now()` | — |

### RLS Policies

- **Public**: Anyone can SELECT on products, delivery_services
- **Authenticated users**: Full CRUD on their own cart_items (WHERE user_id = auth.uid())
- **Authenticated users**: INSERT orders; SELECT own orders
- **Admin role**: Full access to all tables (via Supabase admin dashboard or service key)

---

## Auth Flow (Supabase Auth)

```
[Register Page]                [Login Page]
       │                            │
       v                            v
 supabase.auth              supabase.auth
  .signUp({ email,            .signInWithPassword({
    password })                 email, password })
       │                            │
       v                            v
  Email verification           JWT session token
  (optional: auto-confirm      stored in Zustand +
  for demo purposes)           Supabase manages cookies
       │                            │
       └────────┬───────────────────┘
                v
         AuthState store (Zustand)
         { user, session, role }
                │
                v
      Protected routes + API calls
      (Authorization: Bearer <jwt>)
```

**Why Supabase Auth over PIN-based:**
- No custom session management (Supabase handles JWTs, refresh, expiry)
- Row Level Security works natively with `auth.uid()`
- Email/password is standard and rubric-friendly
- Can add Google/GitHub OAuth later with zero backend changes
- Admin role via `app_meta` or a simple `is_admin` column in a `profiles` table

---

## API Routes (Express Backend)

### Public Routes

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/products` | List all available products |
| GET | `/delivery-services` | List active delivery services |
| GET | `/orders?user=<user_id>` | Get user's orders |

### Authenticated Routes (JWT middleware)

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/cart` | Get current user's cart |
| POST | `/cart` | Add item to cart (stock check) |
| PATCH | `/cart/:itemId` | Update quantity |
| DELETE | `/cart/:itemId` | Remove cart item |
| POST | `/orders` | Place order (stock deduction) |
| GET | `/orders/:id` | Get single order |

### Admin Routes (admin JWT + middleware)

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/admin/orders` | All orders |
| PATCH | `/admin/orders/:id` | Update order status |
| POST | `/admin/products` | Create product |
| PUT | `/admin/products/:id` | Update product |
| DELETE | `/admin/products/:id` | Delete product |
| POST | `/upload` | Upload image to Cloudinary |
| POST | `/admin/delivery-services` | Create delivery service |
| PUT | `/admin/delivery-services/:id` | Update delivery service |
| DELETE | `/admin/delivery-services/:id` | Delete delivery service |

### Auth Middleware

```
Express Middleware Chain:
  cors → express.json() → routes → error handler

  authMiddleware:
    Extract Bearer token from Authorization header
    Verify with Supabase Auth (supabase.auth.getUser(token))
    Attach user to req.user

  adminMiddleware:
    Check req.user.app_meta.role === 'admin'
    OR check profiles table is_admin column
```

---

## Supabase Realtime Usage

Where the reference app used polling, we use Realtime:

| Feature | Reference (Polling) | MutyaGlow (Realtime) |
|---------|---------------------|----------------------|
| Product list | 30s interval | `supabase.channel().on('postgres_changes', ...)` |
| Admin orders | 15s interval | Realtime subscription on `orders` table |
| Cart sync | API call per action | Realtime sync for multi-device |
| Order status | Manual refresh | Realtime status updates |

Implementation:

```typescript
// Example: Products realtime
const channel = supabase
  .channel('products-changes')
  .on('postgres_changes',
    { event: '*', schema: 'public', table: 'products' },
    (payload) => {
      if (payload.eventType === 'INSERT') addProduct(payload.new);
      if (payload.eventType === 'UPDATE') updateProduct(payload.new);
      if (payload.eventType === 'DELETE') removeProduct(payload.old.id);
    }
  )
  .subscribe();
```

---

## Frontend Structure

```
src/
├── app/
│   ├── App.tsx                    # Root with IonApp + IonRouterOutlet
│   ├── main.tsx                   # Entry point
│   └── routes.tsx                 # Route definitions
├── pages/
│   ├── ProductsPage.tsx           # Task 1+3: Product listing
│   ├── CartPage.tsx               # Task 4: Cart management
│   ├── CheckoutPage.tsx           # Order placement
│   ├── OrderSuccessPage.tsx       # Order confirmation
│   ├── AdminPage.tsx              # Admin CRUD panel
│   ├── LoginPage.tsx              # Supabase Auth login
│   ├── RegisterPage.tsx           # Supabase Auth register
│   └── AccountPage.tsx            # User profile / order history
├── stores/
│   ├── useAuthStore.ts            # Zustand: user, session, role
│   ├── useProductStore.ts         # Zustand: products + realtime
│   ├── useCartStore.ts            # Zustand: cart items + sync
│   ├── useOrderStore.ts           # Zustand: orders
│   └── useDeliveryStore.ts        # Zustand: delivery services
├── services/
│   ├── api.ts                     # Axios instance + interceptors
│   ├── supabase.ts                # Supabase client init
│   ├── productService.ts          # API calls for products
│   ├── cartService.ts              # API calls for cart
│   ├── orderService.ts            # API calls for orders
│   └── deliveryService.ts         # API calls for delivery
├── components/
│   ├── ProductCard.tsx            # Product display card
│   ├── CartItem.tsx               # Cart line item
│   ├── Header.tsx                 # App header with nav
│   └── ProtectedRoute.tsx         # Auth guard component
├── hooks/
│   ├── useAuth.ts                 # Auth state hook
│   ├── useCart.ts                 # Cart operations hook
│   └── useRealtime.ts             # Generic realtime subscription hook
├── models/
│   ├── Product.ts                 # Product interface
│   ├── CartItem.ts                # CartItem interface
│   ├── Order.ts                   # Order interface
│   └── DeliveryService.ts        # DeliveryService interface
├── theme/
│   └── variables.css              # Ionic theme overrides
└── environments/
    ├── environment.ts             # Dev config
    └── environment.prod.ts        # Prod config
```

---

## Rubric Coverage Map

| Rubric Item (pts) | Architecture Coverage |
|-------------------|----------------------|
| **Existing App Integration (10)** | Ionic-React app with Capacitor; builds to mobile; maintains UI throughout |
| **Backend API (10)** | Express 5 server on Render; REST endpoints for products, cart, orders, admin |
| **Dynamic Product Fetching (10)** | GET `/products` from Supabase via Express; Zustand store + Realtime subscription |
| **Add to Cart (10)** | POST `/cart` with stock validation; Zustand cart store; API-first with offline fallback |
| **Native Feature (10)** | Capacitor Camera (product images) + Geolocation (delivery area) + Toast (cart feedback) |
| **UI/Responsiveness (10)** | Ionic components + Tailwind; responsive grid; Lucide icons; consistent theme |

---

## Key Decisions & Rationale

### Why Express backend instead of direct Supabase client?

The reference app used Express as an API layer over Supabase. We keep this pattern because:
- **Rubric requires Node.js backend** — direct Supabase calls from frontend skip this requirement
- **Business logic lives server-side** — stock validation, price calculation, delivery fee lookup
- **Cloudinary uploads** go through the server (admin auth check before upload)
- **Admin authorization** is enforced server-side, not just client-side

### Why Supabase Auth instead of PIN?

- No custom session management needed
- JWT tokens work with RLS policies natively
- Standard email/password is rubric-appropriate
- Extensible to OAuth without backend changes
- The reference PIN system had issues (in-memory sessions, no persistence across server restarts)

### Why Zustand over React Context?

- Reference used Angular BehaviorSubject — Zustand is the React equivalent
- No provider nesting hell
- Built-in devtools for debugging
- Subscriptions for fine-grained re-renders
- Works with Supabase Realtime subscriptions naturally

### Why UUID over TEXT IDs?

The reference used `TEXT` primary keys with manual ID generation. UUIDs are:
- Auto-generated by Postgres (`gen_random_uuid()`)
- Unpredictable (security benefit)
- Standard in Supabase workflows
- No need for manual ID generation like `ORD-${timestamp}-${random}`

### Why centavos for prices?

Integer centavos avoid floating-point rounding errors. Display: `₱${(price/100).toFixed(2)}`. Same pattern as reference.

---

## Environment Variables

### Backend (`server/.env`)

```env
PORT=3000
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_KEY=eyJ...           # Server-side operations (bypasses RLS)
CLOUDINARY_CLOUD_NAME=xxx
CLOUDINARY_API_KEY=xxx
CLOUDINARY_API_SECRET=xxx
CORS_ORIGIN=http://localhost:8100
```

### Frontend (`src/environments/environment.ts`)

```env
VITE_API_URL=http://localhost:3000
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

---

## Deployment

| Component | Platform | Notes |
|-----------|----------|-------|
| Backend API | Render (Free tier) | Same as reference |
| Frontend (web) | Render static site or Vercel | Build `dist/` for web |
| Frontend (mobile) | Android APK via Capacitor | `npx cap sync android` |
| Database | Supabase (Free tier) | 500MB, 2 projects free |
| Images | Cloudinary (Free tier) | 25GB storage, 25K transforms/month |