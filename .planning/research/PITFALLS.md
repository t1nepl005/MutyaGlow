# Pitfalls Research — MutyaGlow

**Researched:** 2026-04-28
**Confidence:** HIGH (stack pitfalls verified), MEDIUM (PH-specific patterns)

---

## P1: React Router Version Mismatch (CRITICAL)

**Warning sign:** `@ionic/react-router@8` requires `react-router@^5.0.1`. Using v6/v7 causes runtime navigation failures.

**Prevention:** Pin `react-router@5.3.4` and `react-router-dom@5.3.4` in package.json. Do NOT install v6/v7.

**Phase:** Phase 1 (project scaffolding)

---

## P2: Supabase Realtime Subscription Leaks

**Warning sign:** Memory leaks, stale data, "channel already exists" errors. Happens when components mount/unmount without cleanup.

**Prevention:** Always return cleanup function from `useEffect`:
```typescript
useEffect(() => {
  const channel = supabase.channel('products').on(...).subscribe();
  return () => { supabase.removeChannel(channel); };
}, []);
```

**Phase:** Phase 2 (product catalog)

---

## P3: Cart Race Conditions

**Warning sign:** Two rapid "add to cart" clicks create duplicate entries or wrong quantities. Optimistic updates without server sync.

**Prevention:**
- Server-side: UPSERT on `(user_id, product_id)` with quantity increment
- Client-side: Debounce add-to-cart (300ms), disable button during request
- Use `useCartStore` persist with server reconciliation on app load

**Phase:** Phase 3 (cart)

---

## P4: Xendit Webhook Signature Not Verified

**Warning sign:** Anyone can POST to `/webhooks/xendit` and mark orders as paid.

**Prevention:**
- Always verify `X-CALLBACK-VERIFICATION-TOKEN` header against dashboard config
- Make webhook handler idempotent (check if payment already processed)
- Rate limit webhook endpoint
- Never trust the payload alone — always verify signature

**Phase:** Phase 4 (Xendit integration)

---

## P5: Wishlist Share Token Guessability

**Warning sign:** UUID v4 share tokens are hard to guess but not impossible. Brute-force could expose private wishlists.

**Prevention:**
- Use `gen_random_uuid()` (128-bit entropy, practically unguessable)
- Rate-limit `/wishlists/shared/:token` endpoint (max 100 req/min)
- Add `is_public` flag — private wishlists return 404 even with valid token
- Consider adding CAPTCHA for anonymous wishlist viewers

**Phase:** Phase 5 (wishlists)

---

## P6: Favorite Count Denormalization Drift

**Warning sign:** `favorite_count` column on products table drifts from actual `COUNT(*)` in favorites table.

**Prevention:**
- Option A: Database trigger on INSERT/DELETE of favorites to update count
- Option B: Compute count at query time with subquery (simpler but slower)
- Option C: Periodic reconciliation job (cron)
- For v1: Option B is fine (product list is small, <50 items)

**Phase:** Phase 2 (favorites)

---

## P7: Ionic Page Lifecycle vs React Hooks

**Warning sign:** Ionic's `IonPage` lifecycle (mount/unmount on nav) differs from React. Stores may reset unexpectedly when navigating back.

**Prevention:**
- Use Zustand stores (persist outside component lifecycle)
- Do NOT put fetch logic in component mount — put in store initialization
- Use `ionViewWillEnter` / `ionViewDidEnter` for page-specific refresh, not `useEffect`

**Phase:** Phase 1 (scaffolding) + Phase 2 (product page)

---

## P8: Capacitor Plugin Permissions on Android

**Warning sign:** Camera and Geolocation require runtime permissions on Android. App crashes or silently fails if not requested.

**Prevention:**
- Declare permissions in `android/app/src/main/AndroidManifest.xml`
- Use Capacitor's `@capacitor/geolocation` `checkPermissions()` / `requestPermissions()`
- Handle denial gracefully (show explanation, offer manual input)
- Test on physical device, not just browser

**Phase:** Phase 7 (native features)

---

## P9: PH Address Format Complexity

**Warning sign:** PH addresses use Barangay + City/Municipality + Province (3-level admin). "City" vs "Municipality" depends on population. Zip codes are not always unique per barangay.

**Prevention:**
- Use separate fields: `street`, `barangay`, `city_municipality`, `province`, `postal_code`
- Don't try to validate against a master PH address database (it's huge)
- Allow free-text for all fields with optional autocomplete
- Pre-populate province list from PH regions dataset

**Phase:** Phase 5 (addresses)

---

## P10: Cloudinary Upload Without Auth Check

**Warning sign:** If `/upload` endpoint lacks admin middleware, any user can upload images and fill Cloudinary quota.

**Prevention:**
- Admin-only upload route (verify `is_admin` in JWT)
- Server-side upload only (don't expose Cloudinary API key to frontend)
- Limit file size (5MB max)
- Validate file type (jpg, png, webp only)

**Phase:** Phase 6 (admin panel)

---

## P11: Centavos Display Errors

**Warning sign:** `price/100` produces `199.999999999` due to floating-point. Display shows "₱199.99" instead of "₱200.00".

**Prevention:**
- Always use `Math.round()` or `Intl.NumberFormat` for display
- Helper function: `formatPrice(cents: number) => ₱${(cents / 100).toFixed(2)}`
- Never do price math in centavos-then-divide in UI; do all math in cents

**Phase:** Phase 2 (product display)

---

## P12: Seed Data Foreign Key Ordering

**Warning sign:** `seed.sql` fails because products reference categories that don't exist yet, or orders reference users not yet created.

**Prevention:**
- Seed in order: categories → products → delivery_services → test user → test orders
- Use `BEGIN` / `COMMIT` transaction wrapping
- Test `seed.sql` with `supabase db reset` before deploying
- Keep seed script idempotent (INSERT ... ON CONFLICT DO NOTHING)

**Phase:** Phase 1 (database setup)