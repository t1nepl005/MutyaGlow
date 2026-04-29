# Phase 6: Admin Panel - Validation Strategy

**Phase:** 06-admin-panel
**Date:** 2026-04-29

## Dimension 1: Build & Type Safety
- **Method:** `npm run build` and `tsc --noEmit`
- **Focus:** No TypeScript errors in the new admin components, router hooks, or Express admin routes.

## Dimension 2: System Boundaries & State
- **Method:** Route and Store inspection.
- **Focus:** Verify `AdminRoute` correctly blocks non-admins. Verify `AdminProductsPage` and `AdminOrdersPage` are inaccessible to normal users.

## Dimension 3: Database & Schema
- **Method:** Schema inspection (Supabase).
- **Focus:** Ensure RLS policies are not accidentally bypassed for normal users, but admin actions via Express (service_role) succeed.

## Dimension 4: Execution & Logic (Functional)
- **Method:** Manual or script-based verification of API endpoints.
- **Focus:** 
  - `POST /api/admin/products` creates a product.
  - `PUT /api/admin/products/:id` updates it.
  - `DELETE /api/admin/products/:id` toggles `available` to false (soft delete).
  - `PATCH /api/admin/orders/:id/status` correctly transitions statuses.
  - Cloudinary upload succeeds.

## Dimension 5: Error & Edge Case Handling
- **Method:** Intentional failure scenarios.
- **Focus:** Sending invalid statuses to orders (should fail). Sending invalid base64 images (should fail gracefully). Accessing admin routes with invalid JWT.

## Dimension 6: UI & Visual (Optional)
- **Method:** Manual inspection of `/tabs/admin` or `/admin` routes.
- **Focus:** The admin UI follows "Minimalist Luxe" styling, displaying orders and products clearly with responsive data tables or lists.

## Dimension 7: Cross-Phase Consistency
- **Method:** Verification against Catalog and Checkout.
- **Focus:** Newly created products MUST appear in the Catalog page (Phase 2). Soft-deleted products MUST NOT appear in the Catalog page. Order status updates MUST reflect in the user's Order History (Phase 5).

## Dimension 8: Nyquist Gaps
- (To be verified by `gsd-plan-checker` and `gsd-validate-phase`)
