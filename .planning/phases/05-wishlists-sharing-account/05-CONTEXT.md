# Phase 5: Wishlists, Sharing & Account - Context

**Gathered:** 2026-04-29
**Status:** Ready for planning
**Source:** Phase 5 Roadmap & Requirements

<domain>
## Phase Boundary

This phase implements the "My Account" functionality of MutyaGlow, expanding beyond basic Auth and Checkout. It delivers:
1.  **Wishlists**: Users can create, manage, and share multiple named wishlists via public links.
2.  **Address Book**: A dedicated account section to add, edit, delete, and set default delivery addresses (expanding on the simple checkout picker).
3.  **Account Pages**: A hub for users to manage their profile (avatar upload), view their order history, and track order statuses.

These features transition MutyaGlow from a basic storefront into a personalized shopping experience.
</domain>

<decisions>
## Implementation Decisions

### Wishlists
- **Multiple Lists**: Users can have multiple wishlists, each with a unique name.
- **Sharing**: Wishlists have a `share_token` (UUID) that allows unauthenticated access to view the list.
- **Actions**:
  - Authenticated owner: Full CRUD on wishlists and items.
  - Anonymous visitor: View only (using the share token).
  - Authenticated visitor: View, and can add items to their own cart or wishlists.
- **Data Model**: The `wishlists` and `wishlist_items` tables are already created with RLS in the initial schema. We just need to implement Express routes and the frontend state/UI.

### Address Book
- **CRUD Operations**: The address book in the Account section will allow full management.
- **State Management**: The address fetching logic in `AddressPicker.tsx` should probably be moved to a Zustand store (`useAddressStore`) so the Account tab and Checkout tab share the same cached address list.
- **Data Model**: `addresses` table exists. We already have a `createAddress` in checkout services, but we need update/delete/setDefault endpoints.

### Account Pages
- **Order History**: Fetches all orders for the user, grouped by status.
- **Order Details**: Displays the full breakdown of an order, including the selected address and the payment method/status.
- **Avatar Upload**: We will use the Capacitor Camera plugin for avatar upload, but since that's Phase 7 Native Features, we'll implement a basic file picker for the web fallback first, or maybe implement the native plugin directly. Actually, PROF-02 says "via Camera or file picker", so we'll use `@capacitor/camera` which supports web and native.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Database Schema
- `supabase/migrations/00001_initial_schema.sql` — Contains the table definitions for `wishlists`, `wishlist_items`, `addresses`, `orders`, and their RLS policies.

### Design System
- `.planning/DESIGN_SYSTEM.md` — Adhere strictly to the Minimalist Luxe design tokens.
</canonical_refs>

<specifics>
## Specific Ideas

- **Wishlist Sharing UI**: The share feature should generate a link like `https://mutyaglow.vercel.app/wishlist/share/:token` and use an IonToast to say "Link copied to clipboard".
- **Avatar Upload**: Use `Camera.getPhoto({ resultType: CameraResultType.Uri, source: CameraSource.Prompt })` from `@capacitor/camera` to allow the user to choose between camera and gallery.

</specifics>

<deferred>
## Deferred Ideas

- **Push Notifications**: Order status updates via push notifications are deferred to v2.
</deferred>
