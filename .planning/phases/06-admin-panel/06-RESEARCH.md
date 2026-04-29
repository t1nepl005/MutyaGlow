# Phase 6: Admin Panel - Research

**Objective:** What do we need to know to PLAN Phase 6?

## 1. Domain & Requirements
Phase 6 implements the admin management panel.
Admin users (`is_admin=true` in `profiles`) will manage products and track orders.
The requirements map to:
- **Products CRUD:** Create, read, update, soft-delete (ADM-01, ADM-02, ADM-03). Cloudinary upload via Capacitor Camera (ADM-04). Seed trigger (ADM-05).
- **Orders Pipeline:** View list with filters (ADM-06), update status `pending` -> `confirmed` -> `shipped` -> `delivered` (ADM-07), view payment details (ADM-08).

## 2. Technical Capabilities
**Cloudinary Image Upload:**
To upload images, we should send base64 data or multipart form data to an Express route (`POST /api/admin/upload`). The Express route will use the `cloudinary` Node.js SDK to upload the image and return the secure URL. We then save this URL in the `products.image` field.

**Camera Plugin:**
The frontend will use `@capacitor/camera` to take photos or select from gallery:
```typescript
const image = await Camera.getPhoto({
  quality: 90,
  allowEditing: true,
  resultType: CameraResultType.Base64
});
// Send image.base64String to backend
```

**Admin Auth:**
All admin routes in Express must verify the Supabase JWT AND check if `is_admin = true` from the `profiles` table. A new middleware `requireAdmin` should be added.

**Schema Insights:**
- `products`: Has `available` (boolean) for soft deletes.
- `orders`: Has `status` (text). Payment details are in the `payments` table. We need a JOIN (or Supabase `select="*, payments(*)"`) to get the payment info.

## 3. Data Flow
- **Product Create/Update:** Frontend form -> `POST/PUT /api/admin/products` -> `products` table.
- **Product Image:** Camera plugin -> Base64 -> `POST /api/admin/upload` -> Cloudinary URL -> included in Product Create/Update.
- **Orders List:** `GET /api/admin/orders?status=pending` -> Join with `payments` and `profiles` -> Frontend table/list.
- **Order Status Update:** `PATCH /api/admin/orders/:id/status` -> Updates `status` -> Realtime or refetch.

## 4. Dependencies
- `@capacitor/camera` needs to be installed if not already.
- `cloudinary` (node SDK) and `multer` (if multipart) or just express json limit increase for base64.
- Admin views need protection on the frontend (e.g. `AdminRoute` wrapper checking `useAuthStore().profile?.is_admin`).

## Validation Architecture
- **Products:** Verify soft-delete hides it from catalog but keeps it in admin. Verify Cloudinary returns a valid URL.
- **Orders:** Verify status transitions are saved. Verify payment info shows accurately.
