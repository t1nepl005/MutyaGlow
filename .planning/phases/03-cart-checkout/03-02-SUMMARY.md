# Plan 03-02: Cart Frontend
# Summary

## What was built
Implemented a local-first cart state using Zustand with persistence middleware to store cart items securely in local storage. Connected the `useCartStore` to the `CartPage` and the `TabsLayout` badge. Designed the `CartPage` following the Minimalist Luxe design system, supporting both empty states and full cart interactions (quantity controls and removal).

## Acceptance Criteria
- [x] `src/stores/useCartStore.ts` created with Zustand
- [x] State tracks `items` and calculates `itemCount` and `subtotal`
- [x] Actions available: `addItem`, `removeItem`, `updateQuantity`, `clearCart`
- [x] Zustand `persist` middleware used
- [x] `src/pages/TabsLayout.tsx` updated to use `useCartStore` for cart badge
- [x] `src/pages/tabs/CartPage.tsx` implemented with empty state
- [x] CartPage lists `ClientCartItem` with image, name, price, quantity controls
- [x] CartPage uses `formatPrice`
- [x] CartPage uses lucide-react icons (`Plus`, `Minus`, `Trash2`, `ShoppingBag`)
- [x] Checkout button redirects to `/checkout`

## Deviations
- Used an extended `ClientCartItem` interface instead of strictly `CartItem` to include `image` property because the DB schema does not store the product image URL in the `cart_items` table (which is currently only simulated locally anyway).
- Moved bottom sticky subtotal area outside `IonContent` to prevent it from scrolling, sticking to the bottom properly with iOS safe areas.

## Files Modified
- src/stores/useCartStore.ts
- src/pages/tabs/CartPage.tsx
- src/pages/TabsLayout.tsx
