# Phase 5: Wishlists, Sharing & Account - Technical Research

<objective>
Research how to implement Phase 5: Wishlists, Sharing & Account
Answer: "What do I need to know to PLAN this phase well?"
</objective>

## Existing Architecture & Patterns

1. **Database Schema:**
   The `wishlists`, `wishlist_items`, and `addresses` tables are already created and have Row Level Security (RLS) enabled.
   - `wishlists` has `id`, `user_id`, `name`, `share_token` (UUID, unique), `is_public` (boolean).
   - `wishlist_items` has `wishlist_id`, `product_id`.
   - `addresses` has `id`, `user_id`, `label`, `recipient_name`, `phone`, `street`, `barangay`, `city_municipality`, `province`, `postal_code`, `is_default`.

2. **Backend API Structure (`server/routes/`):**
   - We have an Express backend that uses the Supabase Admin client (`supabaseAdmin`) to bypass RLS for some operations, or passes the user's JWT down to the Supabase client.
   - For wishlists, we should implement a new route `server/routes/wishlists.js`.
   - For addresses, we already have some routes in `checkout.js` or `orders.js` maybe? Let's check: Wait, in `src/services/checkout.ts`, `fetchAddresses` calls `/api/checkout/addresses` or something. Wait, in `03-01-PLAN`, we created address routes. We should review `server/routes/checkout.js` to see what address routes already exist, and likely move or expand them in a dedicated `server/routes/addresses.js` or keep them where they are.
   - Actually, we'll create `server/routes/wishlists.js`, `server/routes/addresses.js`, and `server/routes/orders.js` for fetching order history.

3. **Frontend State Management (`src/stores/`):**
   - We use Zustand for state management (`useCartStore`, `useAuthStore`).
   - We need a `useWishlistStore` to manage multiple wishlists and their items.
   - We need a `useAddressStore` to share addresses between Checkout and Account.

## Validation Architecture
- **API Tests:** Verify that `/api/wishlists` and `/api/addresses` correctly enforce authentication and return the expected data shapes. Verify that the public `/api/wishlists/shared/:token` route works without a token.
- **Frontend Tests:** Verify that `useWishlistStore` fetches and caches wishlists.
- **Integration Tests:** Verify that adding a product to a wishlist updates the UI and persists.

## Dependencies & External Services
- `@capacitor/camera`: For avatar upload. We need to install and configure it if not already done.
- `supabase-js`: For uploading the avatar to Supabase Storage (we need to ensure a `avatars` bucket exists, or we use Cloudinary? ADM-04 says Cloudinary for product images, but PROF-02 doesn't specify. We should use Cloudinary for consistency or Supabase Storage). We'll use Cloudinary as it's easier and probably already set up for product images in Phase 6. Actually, let's use Supabase Storage as we have a `profiles` table. Wait, we can just use Cloudinary or base64 if small. Let's stick to Supabase Storage for avatars if possible, or Cloudinary. Actually, Phase 6 mentions Cloudinary. For now, we'll design the API to accept the file and upload it.

## Landmines & Constraints
- **Wishlist Sharing:** The shared wishlist route must NOT require an `Authorization` header on the backend, or it must use the service role key to fetch the wishlist by `share_token` and `is_public = true`.
- **Address Default Logic:** When setting an address as default, all other addresses for that user must be set to `is_default = false`. This requires a transaction or sequential updates.
