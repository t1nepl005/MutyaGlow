# Phase 6: Admin Panel - Validation Strategy

**Phase:** 06-admin-panel
**Date:** 2026-04-29 (updated)

## Dimension 1: Build & Type Safety
- **Method:** `npm run build` and `tsc --noEmit` in both `server/` and `src/`
- **Focus:** No TypeScript errors in:
  - `server/types/express.d.ts` (Request augmentation)
  - `server/validators/products.ts` and `server/validators/orders.ts` (Zod schemas)
  - `server/middleware/adminAuth.ts` (admin middleware)
  - `server/routes/adminProducts.ts` and `server/routes/adminOrders.ts` (admin routes)
  - `src/components/AdminRoute.tsx` (route guard)
  - `src/types/admin.ts` (shared admin types)
  - `src/utils/format.ts` (price formatting utilities)
  - All admin page components

## Dimension 2: System Boundaries & State
- **Method:** Route and Store inspection
- **Focus:**
  - `AdminRoute` correctly redirects non-admins to `/tabs/home`
  - `AdminRoute` correctly redirects unauthenticated users to `/login`
  - `adminAuthMiddleware` returns 401 for missing/invalid JWT
  - `adminAuthMiddleware` returns 403 for authenticated non-admin users
  - Admin routes are mounted AFTER public routes to prevent path conflicts
  - `/admin` route is outside `/tabs` route group

## Dimension 3: Database & Schema
- **Method:** Schema inspection (Supabase)
- **Focus:**
  - RLS policies don't block admin Express routes (service_role key bypasses RLS)
  - `products.available` column correctly hides soft-deleted products from public catalog
  - `orders.status` column accepts all defined statuses
  - `payments` table JOIN returns payment details for both COD and e-wallet orders

## Dimension 4: Execution & Logic (Functional)
- **Method:** API endpoint testing (manual or scripted)
- **Focus:**
  - `POST /api/admin/products` creates a product with valid data
  - `POST /api/admin/products` returns 400 for invalid category_slug
  - `POST /api/admin/products` returns 400 for negative price
  - `PUT /api/admin/products/:id` updates product fields
  - `DELETE /api/admin/products/:id` sets `available=false` (soft delete)
  - Soft-deleted products do NOT appear in `GET /api/products` (public catalog)
  - Soft-deleted products DO appear in `GET /api/admin/products` (admin view)
  - `GET /api/admin/products?search=...` filters by name
  - `GET /api/admin/products?category=skincare` filters by category
  - `POST /api/admin/products/upload` uploads base64 to Cloudinary and returns URL
  - `POST /api/admin/products/seed` seeds products and returns 409 on repeat
  - `GET /api/admin/orders` returns paginated orders with payment JOIN
  - `GET /api/admin/orders?status=pending` filters by status
  - `GET /api/admin/orders/:id` returns order with address and profile
  - `PATCH /api/admin/orders/:id/status` with valid transition succeeds
  - `PATCH /api/admin/orders/:id/status` with invalid transition (pending→delivered) returns 400
  - `PATCH /api/admin/orders/:id/status` on terminal state (delivered) returns 400
  - COD order confirmation also updates payment status

## Dimension 5: Error & Edge Case Handling
- **Method:** Intentional failure scenarios
- **Focus:**
  - Creating product with missing required fields → Zod validation error
  - Creating product with invalid category_slug → 400 with descriptive message
  - Creating product with price of 0 → should succeed (free product)
  - Creating product with negative price → Zod validation error
  - Creating product with tags outside valid set → Zod validation error
  - Updating non-existent product ID → 404
  - Deleting already-deleted product → returns current state (idempotent)
  - Accessing admin routes with invalid JWT → 401
  - Accessing admin routes with valid JWT but non-admin → 403
  - Uploading empty base64 string → 400 error
  - Cloudinary not configured → descriptive error message
  - Order status transition from pending to shipped (skipping confirmed) → 400
  - Order status transition from delivered to any status → 400
  - Accessing order that doesn't exist → 404
  - Seeding when products already exist → 409

## Dimension 6: UI & Visual
- **Method:** Manual inspection of admin routes
- **Focus:**
  - `/admin` redirects to `/admin/dashboard`
  - Admin tabs (Dashboard, Products, Orders) follow Minimalist Luxe design system
  - Product list page: search bar, category filter, availability filter work correctly
  - Product form page: price displays in ₱ pesos, submits in centavos
  - Product form: Camera button triggers Capacitor Camera on mobile
  - Product form: File picker fallback works on web
  - Order list page: status badges are color-coded
  - Order detail page: status timeline is clear and visual
  - Status update buttons only show valid transitions
  - Loading spinners appear during data fetches
  - Empty states display when no data
  - Pull-to-refresh works on list pages

## Dimension 7: Cross-Phase Consistency
- **Method:** Verification against Catalog (Phase 2), Checkout (Phase 3), and Wishlist (Phase 5)
- **Focus:**
  - Products created via admin appear in Phase 2 catalog (public `/api/products`)
  - Soft-deleted products disappear from Phase 2 catalog
  - Order status updates reflect in Phase 5 user order history
  - Price display uses consistent `formatPrice()` utility (centavos → ₱)
  - Admin layout is separate from customer-facing tabs (no tab conflicts)
  - Admin routes use same auth token as customer routes (same Supabase session)

## Dimension 8: Nyquist Gaps
- **Product creation with tags:** Verify tags array is stored as JSONB and correctly read back
- **Category slug validation:** Verify that creating a product with a category_slug that doesn't exist in the categories table is rejected
- **Order items JSONB:** Verify order items in JSONB format display correctly (name, quantity, price)
- **Cloudinary upload on mobile:** Verify Camera plugin returns base64 and upload succeeds on actual device
- **Pagination edge cases:** Verify page 1 with limit 20, page 2, empty pages, total count accuracy