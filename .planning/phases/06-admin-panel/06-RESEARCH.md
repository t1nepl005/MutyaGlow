# Phase 6: Admin Panel - Research

**Objective:** What do we need to know to PLAN Phase 6?

## 1. Domain & Requirements
Phase 6 implements the admin management panel.
Admin users (`is_admin=true` in `profiles`) will manage products and track orders.
The requirements map to:
- **Products CRUD:** Create, read, update, soft-delete (ADM-01, ADM-02, ADM-03). Cloudinary upload via Capacitor Camera (ADM-04). Seed trigger (ADM-05).
- **Orders Pipeline:** View list with filters (ADM-06), update status `awaiting_payment` → `pending` → `confirmed` → `shipped` → `delivered`, with `cancelled` and `payment_failed` as alternate states (ADM-07), view payment details (ADM-08).

## 2. Technical Capabilities

**Express Type Augmentation:**
The current `server/middleware/auth.ts` sets `req.user = user` on the Express Request object, but there's no TypeScript type augmentation. This causes `req.user` to be typed as `any` or require `!` non-null assertions. We need a `server/types/express.d.ts` to augment Express's Request type with the User property from `@supabase/supabase-js`.

**Cloudinary Image Upload:**
To upload images, we send base64 data to an Express route (`POST /api/admin/products/upload`). The Express route uses the `cloudinary` Node.js SDK to upload the image and return the secure URL. We save this URL in the `products.image` field.

Configuration: `CLOUDINARY_URL` environment variable in the format `cloudinary://<api_key>:<api_secret>@<cloud_name>`. This is the standard Cloudinary config format. The `cloudinary` npm package auto-parses this URL.

Image transformations: Apply `{ width: 800, height: 800, crop: 'limit' }` and `{ quality: 'auto' }` on upload to optimize images.

**Camera Plugin:**
The frontend uses `@capacitor/camera` to take photos or select from gallery:
```typescript
const image = await Camera.getPhoto({
  quality: 90,
  allowEditing: true,
  resultType: CameraResultType.Base64
});
// Send image.base64String to backend
```
On web (desktop), the Camera plugin falls back to a file input. We need a file picker fallback that converts the selected file to base64 using FileReader.

**Admin Auth:**
All admin routes in Express are protected by two middleware layers:
1. `authMiddleware` — verifies JWT token and sets `req.user`
2. `adminAuthMiddleware` — queries `profiles.is_admin` for the authenticated user

The frontend mirrors this with `AdminRoute` component that checks `useAuthStore().isAdmin` (which is set from `profiles.is_admin` during login/session restoration).

**Admin Panel Architecture:**
Admin panel is a **separate route group** (`/admin/*`) outside the customer-facing `/tabs` route group. This is critical because:
- `IonTabs` in `TabsLayout` expects specific tab routes
- Admin navigation (Dashboard, Products, Orders) is different from customer tabs
- `AdminLayout` has its own `IonTabs` with admin-specific tabs
- `AdminRoute` guards the entire admin section

**Status Transition Validation:**
Orders follow a strict state machine:
```
awaiting_payment → pending → confirmed → shipped → delivered
                  ↘ cancelled    ↘ cancelled  ↘ cancelled
payment_failed → pending
               ↘ cancelled
```
Terminal states (delivered, cancelled) cannot transition to any other state. The backend must enforce this with `validateStatusTransition()`.

**Pagination:**
Admin listings need pagination to handle large datasets:
- Default: 20 items per page
- Maximum: 100 items per page
- `?page=1&limit=20` for first page
- Response includes `total`, `page`, `limit` for "Load More" UI

**Schema Insights:**
- `products`: Has `available` (boolean) for soft deletes. `category_slug` must match a row in `categories` table.
- `products.tags`: JSONB array of strings (must be from valid set: New, Best Seller, Sale).
- `products.price`: INTEGER centavos. Display: `₱${(cents/100).toFixed(2)}`. Input: convert from pesos to centavos.
- `orders`: Has `status` (text) with defined transitions. `items` is JSONB array. `delivery_address_id` references `addresses`.
- `payments`: JOIN via `order_id` for payment details. `xendit_invoice_id` and `xendit_external_id` for e-wallet payments.
- `profiles`: JOIN for customer display_name and phone.

**Seed Implementation:**
The seed endpoint should read the seed data from `supabase/seed.sql` or duplicate it as a TypeScript array. It must check idempotency: if products already exist, return 409 Conflict.

## 3. Data Flow
- **Product Create:** Frontend form → validate client-side → `POST /api/admin/products` → validate server-side (Zod) → verify category_slug exists → insert into `products` table → return created product.
- **Product Update:** Frontend form → `PUT /api/admin/products/:id` → validate server-side → update in `products` table → return updated product.
- **Product Soft-Delete:** Frontend → `DELETE /api/admin/products/:id` → `UPDATE products SET available = false WHERE id = :id` → return updated product (available: false).
- **Product Image:** Camera/File picker → base64 → `POST /api/admin/products/upload` → Cloudinary upload → `{ url, publicId }` → set in product form.
- **Order List:** `GET /api/admin/orders?page=1&limit=20&status=pending` → JOIN with `payments` → frontend list with pagination.
- **Order Detail:** `GET /api/admin/orders/:id` → JOIN with `payments`, `addresses`, `profiles` → frontend detail page.
- **Order Status Update:** `PATCH /api/admin/orders/:id/status` → validate transition → update `orders.status` → (if COD confirmed) update `payments.status` → return updated order.

## 4. Dependencies
- `cloudinary` npm package (installed in `server/`)
- `zod` npm package (installed in `server/`)
- `@capacitor/camera` (should already be installed from Phase 1 setup)
- `lucide-react` icons: Grid, ClipboardList, BarChart3, Camera, Plus (already installed)
- Admin views need protection on the frontend (`AdminRoute` component checking `useAuthStore().profile?.isAdmin`)
- Server-side admin routes need the `adminAuthMiddleware` (created in Plan 01)

## 5. Cross-Phase Impact Analysis
- **Phase 2 (Catalog):** Soft-deleted products (`available=false`) must NOT appear in public `GET /api/products`. The existing catalog route already filters by `.eq('available', true)`.
- **Phase 3 (Checkout):** New products created via admin panel must be purchasable in checkout. Products must have `available=true` and `stock > 0` to be addable to cart.
- **Phase 5 (Wishlists & Account):** Order status updates made by admin must be visible in user's order history. The user order detail page (from Phase 5) reads from the same `orders` table, so this is automatically consistent.
- **Phase 7 (Native Features):** Camera plugin for product image upload is defined in Phase 6 but Phase 7 handles additional native integrations. The Camera usage in Phase 6 should work on both web (file input fallback) and mobile (Capacitor Camera).

## Validation Architecture
- **Products:** Verify soft-delete hides it from catalog but keeps it in admin. Verify Cloudinary returns a valid URL. Verify category_slug validation rejects invalid slugs.
- **Orders:** Verify status transitions are enforced (can't skip states). Verify payment info shows accurately. Verify pagination works correctly.
- **Auth:** Verify AdminRoute blocks non-admins. Verify adminAuthMiddleware blocks non-admin API calls.
- **Cross-Phase:** Verify admin-created products appear in catalog. Verify admin status updates appear in user order history.