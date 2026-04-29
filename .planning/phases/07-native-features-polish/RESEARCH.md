# Phase 7 Research: Haptics & Toast Feedback

**Date:** 2026-04-29
**Status:** Ready for planning

## Scope

Phase 7 focuses exclusively on **native haptic feedback and toast notifications** for mobile devices. This replaces the original 3-plan scope (Camera, Geolocation, Haptics+Toast) with a single deep plan.

**Requirements covered:** NAT-03, NAT-04, CART-06

---

## 1. Haptics — `@capacitor/haptics ^7.0.0`

### Current State
Installed but **completely unused**. No `Capacitor.isNativePlatform()` guard exists anywhere.

### API Reference (Capacitor 7 — verified from docs)

```ts
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
```

**Methods:**

| Method | Signature | Purpose |
|--------|-----------|---------|
| `impact` | `impact(options?: { style: ImpactStyle }) => Promise<void>` | Collision metaphor feedback |
| `notification` | `notification(options?: { type: NotificationType }) => Promise<void>` | Task result feedback |
| `vibrate` | `vibrate(options?: { duration?: number }) => Promise<void>` | Android-only simple vibration |
| `selectionStart` | `selectionStart() => Promise<void>` | Begin selection gesture |
| `selectionChanged` | `selectionChanged() => Promise<void>` | Selection tick |
| `selectionEnd` | `selectionEnd() => Promise<void>` | End selection gesture |

**ImpactStyle enum:**

| Value | Constant | Use Case |
|-------|----------|----------|
| `'HEAVY'` | `ImpactStyle.Heavy` | Large UI collisions (rare) |
| `'MEDIUM'` | `ImpactStyle.Medium` | Moderate collisions — **cart add** |
| `'LIGHT'` | `ImpactStyle.Light` | Small/light collisions — **cart remove, favorite toggle** |

**NotificationType enum:**

| Value | Constant | Use Case |
|-------|----------|----------|
| `'SUCCESS'` | `NotificationType.Success` | Task completed — **order confirmed** |
| `'WARNING'` | `NotificationType.Warning` | Task warning — **validation issues** |
| `'ERROR'` | `NotificationType.Error` | Task failed — **payment failed, stock error** |

**Platform behavior:**
- iOS: Uses Taptic Engine — full support for impact/notification/selection
- Android: Uses vibration — `impact` = vibration pattern, `notification` = vibration pattern, `vibrate` = custom duration
- Web: **Silently no-ops** — no error thrown, no vibration

### Haptic Map for MutyaGlow

| User Action | Haptic Method | Style/Type | Rationale |
|-------------|---------------|------------|-----------|
| Add to cart | `impact` | `Medium` | Moderate collision — user committed to adding item |
| Increase quantity | `impact` | `Light` | Lighter than add — incremental change |
| Decrease quantity | `impact` | `Light` | Same as increase — subtle tick |
| Remove from cart | `impact` | `Light` | Destructive but recoverable |
| Favorite toggle (on) | `impact` | `Medium` | Positive commitment — heart fills |
| Favorite toggle (off) | `impact` | `Light` | Reversal — lighter feedback |
| Wishlist add | `impact` | `Light` | Subtle — item saved |
| Wishlist remove | `impact` | `Light` | Subtle — item removed |
| Order confirmed (COD) | `notification` | `Success` | Major success event |
| Payment success (Xendit) | `notification` | `Success` | Major success event |
| Payment failed | `notification` | `Error` | Clear failure signal |
| Stock insufficient | `notification` | `Warning` | Soft rejection |
| Validation error (forms) | `notification` | `Warning` | Input problem |
| Address delete confirm | `impact` | `Heavy` | Destructive, high-stakes action |

---

## 2. Toast — `@capacitor/toast ^7.0.0`

### Current State
Installed but **completely unused**. The app uses Ionic's `useIonToast` everywhere (web-based overlay).

### API Reference (Capacitor 7 — verified from docs)

```ts
import { Toast } from '@capacitor/toast';

await Toast.show({
  text: 'Hello!',
  duration: 'short',  // 'short' (2000ms) | 'long' (3500ms)
  position: 'bottom', // 'top' | 'center' | 'bottom'
});
```

**Constraints:**
- Android 12+: Toast **always** renders at bottom regardless of `position`
- No custom styling (no colors, icons, or buttons)
- Web: Requires `@ionic/pwa-elements` — **we won't use Capacitor Toast on web**
- Single toast at a time on most platforms

### Ionic `useIonToast` vs Capacitor `Toast.show`

| Feature | Ionic `useIonToast` | Capacitor `Toast.show` |
|---------|---------------------|------------------------|
| Custom styling | Yes (color, icon, cssClass) | No (native look) |
| Action buttons | Yes (undo, dismiss) | No |
| Position control | Full | Limited (Android 12+ = bottom) |
| Web support | Always works | Needs PWA Elements |
| Native feel | Web overlay | True native toast |
| Duration | Custom ms | 'short' (2s) or 'long' (3.5s) |
| Queue behavior | Overwrites previous | May queue on some platforms |

### Hybrid Strategy

**Capacitor Toast on native** for simple notifications (no color, no buttons needed):
- "Added to cart"
- "Removed from cart"
- "Added to wishlist"
- Simple status messages

**Ionic Toast on all platforms** for styled/interactive notifications:
- Success/danger/warning colored toasts
- Toasts with undo buttons
- Form validation errors
- Admin feedback (needs color coding)

---

## 3. Existing Toast Usage Audit

All files currently using `useIonToast`:

| File | Toast Messages | Has Color? | Has Buttons? |
|------|---------------|------------|--------------|
| `ProductCard.tsx` | "Added to {wishlist}" | Yes (success) | No |
| `ProductDetailPage.tsx` | "Product not found", "Insufficient stock", "Added {qty} to cart" | Yes (danger, success) | No |
| `HomePage.tsx` | "Failed to load products", "{name} added to cart", "Insufficient stock", "Failed to add to cart" | Yes (danger, success) | No |
| `CartPage.tsx` | **None** — no toast at all! | — | — |
| `CheckoutPage.tsx` | (order placement) | (unknown) | (unknown) |
| `AccountPage.tsx` | "Avatar updated!", "Failed to update avatar" | Yes (success, danger) | No |
| `WishlistPage.tsx` | Wishlist CRUD messages | Yes | No |
| `WishlistDetailsPage.tsx` | Item action messages | Yes | No |
| `SharedWishlistPage.tsx` | "Added to cart", "Added to {wishlist}" | Yes (success) | No |
| `AdminProductsPage.tsx` | "Product hidden", "{count} seeded" | Yes | No |
| `AdminProductFormPage.tsx` | Validation + CRUD messages | Yes (danger, success) | No |
| `AdminOrderDetailsPage.tsx` | Status update messages | Yes | No |

**Key finding:** `CartPage.tsx` has **zero toast feedback** — users add/remove items silently. This is a UX gap.

---

## 4. Architecture: `useFeedback` Hook

### Design Principle
**Side effects in UI layer, not in stores.** The Zustand cart store manages state. Components that trigger actions call haptics/toast. This keeps stores testable and side-effect-free.

### Hook API

```ts
// src/hooks/useFeedback.ts
interface FeedbackOptions {
  message: string;
  duration?: 'short' | 'long';   // 'short' (2s) | 'long' (3.5s)
  color?: 'success' | 'danger' | 'warning' | 'primary';
  haptic?: HapticType;
  position?: 'top' | 'bottom';
}

type HapticType =
  | 'cartAdd'          // Medium impact
  | 'cartRemove'       // Light impact
  | 'quantityUp'       // Light impact
  | 'quantityDown'     // Light impact
  | 'favoriteOn'       // Medium impact
  | 'favoriteOff'      // Light impact
  | 'wishlistAdd'      // Light impact
  | 'wishlistRemove'  // Light impact
  | 'success'          // Notification success
  | 'error'            // Notification error
  | 'warning'          // Notification warning
  | 'heavy';           // Heavy impact (destructive confirms)

function useFeedback(): {
  showFeedback: (options: FeedbackOptions) => Promise<void>;
}
```

### Internal Decision Logic

```
showFeedback(options):
  1. Fire haptic (if native platform) — always immediate, no await needed
  2. Show toast:
     - If native AND no color → Capacitor Toast (native look)
     - If native AND has color → Ionic Toast (supports colors on native too)
     - If web → Ionic Toast (always, PWA Elements not needed for Ionic Toast)
```

### Supporting Hook: `useHaptics`

```ts
// src/hooks/useHaptics.ts — thin native-safe wrapper
function useHaptics(): {
  impact: (style: ImpactStyle) => void;
  notification: (type: NotificationType) => void;
  // Named shortcuts:
  cartAdd: () => void;
  cartRemove: () => void;
  favoriteOn: () => void;
  favoriteOff: () => void;
  success: () => void;
  error: () => void;
  warning: () => void;
  heavy: () => void;
}
```

---

## 5. Integration Points — Complete Map

### Cart Actions (Primary — CART-06)

| Component | Action | Current | Target |
|-----------|--------|---------|--------|
| `HomePage.tsx:handleAddToCart` | Add to cart | Ionic Toast + no haptic | `useFeedback({ haptic: 'cartAdd', color: 'success' })` |
| `ProductDetailPage.tsx` | Add to cart | Ionic Toast + no haptic | `useFeedback({ haptic: 'cartAdd', color: 'success' })` |
| `CartPage.tsx:removeItem` | Remove item | Nothing | `useFeedback({ haptic: 'cartRemove', color: 'danger' })` |
| `CartPage.tsx:updateQuantity(+1)` | Quantity up | Nothing | `useFeedback({ haptic: 'quantityUp' })` |
| `CartPage.tsx:updateQuantity(-1)` | Quantity down | Nothing | `useFeedback({ haptic: 'quantityDown' })` |

### Favorite Actions

| Component | Action | Current | Target |
|-----------|--------|---------|--------|
| `HomePage.tsx:toggleFavorite` | Toggle heart | No haptic, no toast | `useFeedback({ haptic: isFav ? 'favoriteOff' : 'favoriteOn' })` |
| `ProductCard.tsx` (via parent) | Toggle heart | No haptic, no toast | Inherited from parent via `onToggleFavorite` |

### Wishlist Actions

| Component | Action | Current | Target |
|-----------|--------|---------|--------|
| `ProductCard.tsx` | Add to wishlist | Ionic Toast (success) | `useFeedback({ haptic: 'wishlistAdd', color: 'success' })` |
| `WishlistPage.tsx` | Create/delete wishlist | Ionic Toast | `useFeedback({ haptic, color })` |
| `WishlistDetailsPage.tsx` | Remove item | Ionic Toast | `useFeedback({ haptic: 'wishlistRemove' })` |

### Order/Payment Actions

| Component | Action | Current | Target |
|-----------|--------|---------|--------|
| `CheckoutPage.tsx` | Order placed (COD) | Ionic Toast | `useFeedback({ haptic: 'success', color: 'success' })` |
| `CheckoutPage.tsx` | Payment failed | Ionic Toast (danger) | `useFeedback({ haptic: 'error', color: 'danger' })` |

### Error/Warning Actions

| Component | Action | Current | Target |
|-----------|--------|---------|--------|
| `ProductDetailPage.tsx` | Stock insufficient | Ionic Toast (danger) | `useFeedback({ haptic: 'warning', color: 'warning' })` |
| `AdminProductFormPage.tsx` | Validation error | Ionic Toast (danger) | `useFeedback({ haptic: 'warning', color: 'danger' })` |

---

## 6. Files to Create/Modify

### New Files

| File | Purpose |
|------|---------|
| `src/hooks/useHaptics.ts` | Native-safe haptic wrapper |
| `src/hooks/useFeedback.ts` | Combined haptic + toast feedback hook |

### Files to Modify

| File | Changes |
|------|---------|
| `src/pages/tabs/CartPage.tsx` | Add haptics + toast for all cart actions (currently has NONE) |
| `src/pages/tabs/HomePage.tsx` | Replace `useIonToast` with `useFeedback` |
| `src/pages/ProductDetailPage.tsx` | Replace `useIonToast` with `useFeedback` |
| `src/components/ProductCard.tsx` | Replace `useIonToast` with `useFeedback` |
| `src/pages/CheckoutPage.tsx` | Replace `useIonToast` with `useFeedback` |
| `src/pages/tabs/AccountPage.tsx` | Replace `useIonToast` with `useFeedback` |
| `src/pages/tabs/WishlistPage.tsx` | Replace `useIonToast` with `useFeedback` |
| `src/pages/WishlistDetailsPage.tsx` | Replace `useIonToast` with `useFeedback` |
| `src/pages/SharedWishlistPage.tsx` | Replace `useIonToast` with `useFeedback` |
| `src/pages/admin/AdminProductsPage.tsx` | Replace `useIonToast` with `useFeedback` |
| `src/pages/admin/AdminProductFormPage.tsx` | Replace `useIonToast` with `useFeedback` |
| `src/pages/admin/AdminOrderDetailsPage.tsx` | Replace `useIonToast` with `useFeedback` |