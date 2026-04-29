# Phase 3: Cart & Checkout (COD) — Execution Plans

**Phase:** 03-cart-checkout
**Created:** 2026-04-28
**Restructured:** 2026-04-29 (parallel execution optimization)

---

## Multi-Source Coverage Audit

| Source | Items | Covered By | Status |
|--------|-------|------------|--------|
| GOAL | Add to cart, manage quantities, COD order, stock deduction | 03-01, 03-02, 03-03 | Covered |
| REQ CART-01 | Add products to cart with quantity | 03-02 T01 | Covered |
| REQ CART-02 | Update item quantity in cart | 03-02 T01 | Covered |
| REQ CART-03 | Remove items from cart | 03-02 T01 | Covered |
| REQ CART-04 | Shows subtotal and item count | 03-02 T01, T02 | Covered |
| REQ CART-05 | Persists to localStorage | 03-01 T01 | Covered |
| REQ CART-07 | Server validates stock before adding | 02-03 T02 (stock endpoint), 03-02 T01 (call) | Covered |
| REQ CHK-01 | Select saved delivery address | 03-03 T02 | Covered |
| REQ CHK-02 | Select delivery service with fee + ETA | 03-03 T02 | Covered |
| REQ CHK-03 | Order summary (items, fees, total) | 03-03 T03 | Covered |
| REQ CHK-04 | Place COD order | 03-03 T03 | Covered |
| REQ CHK-05 | Atomic stock deduction | 03-01 T01 | Covered |
| REQ CHK-06 | Order confirmation page | 03-03 T03 | Covered |
| REQ ADDR-05 | Select from saved addresses during checkout | 03-03 T02 | Covered |

---

## Wave Structure

| Wave | Plans | Can Run In Parallel | Cross-Phase Notes |
|------|-------|---------------------|-------------------|
| 1 | 03-01 | Yes (parallel with P2 Wave 1) | Backend only, no frontend dependency on P2 |
| 2 | 03-02 | Yes (parallel with P2 Wave 3) | ProductCard already has Add-to-Cart from P2W2 |
| 3 | 03-03 | No (depends on 03-02) | — |

### Cross-Phase Parallel Execution Map

```
GLOBAL WAVE 1 (parallel):
  P2-01 (UI Foundation)  ─┐
  P2-02 (Backend + Stores) ─┼── P3-01 (Backend Checkout + Migrations)
  P2-03 depends on P2-01 + P2-02 │
GLOBAL WAVE 2 (parallel):
  P2-03 (Catalog Frontend)  ── (ProductCard has Add-to-Cart built in)
  After P2-03:
  P2-04 (Favorites Frontend) ─┐
  P3-02 (Cart Frontend)        ─┤ (parallel)
GLOBAL WAVE 3:
  P3-03 (Checkout Frontend) — depends on P3-02
```

---

## Plan 03-01: Backend Checkout + Migrations

**Goal:** Create the Postgres RPC for atomic order placement, delivery services seed data, and all Express routes needed for checkout. This plan has NO frontend dependencies and can run in parallel with Phase 2 Wave 1.
**Requirements:** CHK-05, CART-07 (backend validation), ADDR-05 (backend), CHK-02 (backend)
**Wave:** 1
**Depends On:** Phase 1 complete (database schema exists)
**Autonomous:** true
**Parallel with:** 02-01, 02-02

### T01: Postgres Checkout RPC + Delivery Services Migration

**Type:** config
**Context:** `supabase/migrations/00003_checkout_rpc.sql`, `supabase/migrations/00004_seed_delivery.sql`

<read_first>
- supabase/migrations/00001_initial_schema.sql
</read_first>

<action>
1. Create `supabase/migrations/00003_checkout_rpc.sql`:
   - Create a custom type: `CREATE TYPE cart_item_input AS (product_id UUID, quantity INT);`
   - Create function `place_order_cod(p_user_id UUID, p_address_id UUID, p_delivery_fee INT, p_items cart_item_input[])`:
     - Loop through `p_items`
     - Lookup real price from `products` table: `SELECT price INTO v_price FROM products WHERE id = item.product_id AND available = true;`
     - If product not found or unavailable: `RAISE EXCEPTION 'Product % not available', item.product_id;`
     - Check stock: `SELECT stock INTO v_stock FROM products WHERE id = item.product_id;` — if `v_stock < item.quantity`, `RAISE EXCEPTION 'Insufficient stock for product %', item.product_id;`
     - Accumulate subtotal using database prices (NOT client-provided prices)
     - Update `products.stock = products.stock - item.quantity` for each item
     - Insert into `orders`: `user_id, status='pending', subtotal, delivery_fee=p_delivery_fee, total_amount=subtotal+p_delivery_fee, delivery_address_id=p_address_id, payment_method='cod'`
     - Insert into `order_items`: `order_id, product_id, quantity, price` (price from DB at time of order)
     - Insert into `payments`: `order_id, method='cod', status='pending', amount=total_amount`
     - Update `orders.payment_id` with the new payment ID
     - Return the new `order_id`
   - The function runs atomically (Postgres functions are single-transaction by default)
2. Create `supabase/migrations/00004_seed_delivery.sql`:
   - Seed the `delivery_services` table with Philippine delivery options:
     - Standard Delivery: name='Standard Delivery', description='3-5 business days', pricing=8000 (₱80.00 in centavos), estimated_time='3-5 days', coverage_areas='{`Metro Manila`, `Ilocos Region`, `All Regions`}', rating=4.5, image='', available=true
     - Express Delivery: name='Express Delivery', description='1-2 business days', pricing=15000 (₱150.00), estimated_time='1-2 days', coverage_areas='{`Metro Manila`, `Ilocos Region`}', rating=4.8, image='', available=true
   - Use `INSERT ... ON CONFLICT DO NOTHING` for idempotent seeding
3. **Schema Push**: Apply these migrations to the Supabase database (via dashboard or `supabase db push`).
</action>

<acceptance_criteria>
- `00003_checkout_rpc.sql` contains `CREATE TYPE cart_item_input` and `CREATE FUNCTION place_order_cod`
- Function validates stock and raises exception if insufficient
- Function calculates subtotal from DB prices (NOT client input)
- Function updates `products.stock`, inserts into `orders`, `order_items`, and `payments`
- Function returns the new `order_id`
- `00004_seed_delivery.sql` seeds 2 delivery services with centavo pricing
- Both migrations are idempotent (`ON CONFLICT DO NOTHING` for seed data)
</acceptance_criteria>

### T02: Express Checkout & Address Routes

**Type:** code
**Context:** `server/routes/checkout.ts`, `server/index.ts`

<read_first>
- server/middleware/auth.ts
- server/index.ts
- src/models/index.ts
</read_first>

<action>
1. Create `server/routes/checkout.ts` with Express Router (ALL routes use `authMiddleware`):
   - `GET /addresses` — Fetch the current user's addresses from `addresses` table. Return `{ data: Address[] }`.
   - `POST /addresses` — Create a new address for the current user. Body: `{ label, recipient_name, phone, street, barangay, city_municipality, province, postal_code }`. Insert with `user_id = req.user.id`. If `is_default` is true or this is the user's first address, set `is_default = true`. Return `{ data: Address }`.
   - `GET /delivery-services` — Fetch all available delivery services. No auth needed (public), but keep under `/checkout` for grouping. Return `{ data: DeliveryService[] }`.
   - `POST /orders/cod` — Place a Cash on Delivery order:
     - Body: `{ addressId: string, deliveryFee: number, items: [{ productId: string, quantity: number }] }`
     - Validate `addressId` belongs to `req.user.id`
     - Call Supabase RPC: `supabase.rpc('place_order_cod', { p_user_id: req.user.id, p_address_id: addressId, p_delivery_fee: deliveryFee, p_items: items })`
     - Return `{ data: { orderId: string } }` on success
     - Catch RPC errors (stock, product unavailable) and return `400 { error: message }`
2. Register in `server/index.ts`: `app.use('/checkout', checkoutRoutes)`
</action>

<acceptance_criteria>
- `server/routes/checkout.ts` has 4 endpoints: GET /addresses, POST /addresses, GET /delivery-services, POST /orders/cod
- All checkout routes use `authMiddleware`
- `GET /delivery-services` is under `/checkout` path but returns public data
- `POST /addresses` sets `user_id = req.user.id` (IDOR protection)
- `POST /orders/cod` calls `supabase.rpc('place_order_cod')` and handles RPC errors
- `POST /orders/cod` validates `addressId` belongs to the user
- `server/index.ts` contains `app.use('/checkout', checkoutRoutes)`
</acceptance_criteria>

---

## Plan 03-02: Cart Frontend

**Goal:** Build the cart page with quantity controls, cart badge, and wire up the Add-to-Cart flow. ProductCard already has the Add-to-Cart button from P2-03, so this plan only needs the cart UI and Zustand store integration.
**Requirements:** CART-01, CART-02, CART-03, CART-04, CART-05, CART-07 (frontend)
**Wave:** 2
**Depends On:** 03-01, 02-03 (ProductCard with Add-to-Cart)
**Autonomous:** true
**Parallel with:** 02-04

### T01: Zustand Cart Store

**Type:** code
**Context:** `src/stores/useCartStore.ts`, `src/models/index.ts`

<read_first>
- src/stores/useAuthStore.ts
- src/models/index.ts
- src/utils/formatPrice.ts
</read_first>

<action>
1. Create `src/stores/useCartStore.ts`:
   - Define `LocalCartItem` type: `{ productId: string; name: string; price: number; image: string; quantity: number }`
   - Define store state and actions:
     - `items: LocalCartItem[]`
     - `addItem(product: Omit<Product, 'tags' | 'category' | 'categorySlug' | 'available' | 'rating' | 'stock' | 'favoriteCount' | 'createdAt'>, quantity: number)` — If item exists in cart, increment quantity. If not, push new item. Price comes from product, not from client (server validates at checkout).
     - `removeItem(productId: string)` — Remove item from cart
     - `updateQuantity(productId: string, quantity: number)` — If quantity <= 0, call `removeItem`. Otherwise update the item's quantity.
     - `clearCart()` — Set `items` to `[]`
   - Computed getters (using Zustand selectors, not stored state):
     - `subtotal: number` — `items.reduce((sum, i) => sum + i.price * i.quantity, 0)`
     - `itemCount: number` — `items.reduce((sum, i) => sum + i.quantity, 0)`
   - Use Zustand `persist` middleware with `name: 'mutyaglow-cart'`
   - Use Zustand `devtools` middleware (matching `useAuthStore` pattern)
2. Ensure `addItem` uses immutable patterns:
   ```typescript
   addItem: (product, quantity) => set((state) => {
     const existing = state.items.find(i => i.productId === product.id);
     if (existing) {
       return { items: state.items.map(i =>
         i.productId === product.id
           ? { ...i, quantity: i.quantity + quantity }
           : i
       )};
     }
     return { items: [...state.items, { productId: product.id, name: product.name, price: product.price, image: product.image, quantity }] };
   })
   ```
</action>

<acceptance_criteria>
- `src/stores/useCartStore.ts` exports `useCartStore`
- Uses `persist` middleware with `localStorage` key `'mutyaglow-cart'`
- Uses `devtools` middleware
- `addItem` checks for existing item and increments quantity (no duplicates)
- `updateQuantity` removes item when quantity reaches 0
- `clearCart` sets `items` to `[]`
- State uses immutable update patterns (spread/map, not mutation)
- `subtotal` and `itemCount` are computed via selectors
</acceptance_criteria>

### T02: Cart Page & Tab Badge

**Type:** code
**Context:** `src/pages/tabs/CartPage.tsx`, `src/pages/TabsLayout.tsx`

<read_first>
- src/pages/TabsLayout.tsx
- src/stores/useCartStore.ts
- src/theme/tailwind.css
</read_first>

<action>
1. Build `src/pages/tabs/CartPage.tsx`:
   - Use `<IonPage>` + `<AppHeader title="Cart" />`
   - Read `items` from `useCartStore`
   - **Empty state**: If `items.length === 0`, render centered: `<IonIcon icon={ShoppingCart} className="text-outline w-16 h-16" />` + "Your cart is empty" + `<IonButton routerLink="/tabs/home">Shop Now</IonButton>`
   - **Cart items list**: For each item, render a row with:
     - Product image (64px × 64px, `rounded-soft object-cover`)
     - Product name (`font-body text-on-surface`)
     - Price per unit (`text-sm text-outline`)
     - Quantity selector: `<IonButton fill="clear" size="small" onClick={() => updateQuantity(item.productId, item.quantity - 1)}>-</IonButton>` + quantity number + `<IonButton fill="clear" size="small" onClick={() => updateQuantity(item.productId, item.quantity + 1)}>+</IonButton>`
     - Line total (`font-semibold text-on-surface`)
     - Remove button (`<IonIcon icon={Trash2} className="text-outline" />` from Lucide)
   - **Cart footer** (fixed bottom): `<IonFooter>` containing:
     - Subtotal: `formatPrice(subtotal)`
     - "Proceed to Checkout" button: `<IonButton expand="full" className="bg-primary text-on-primary" routerLink="/checkout">Proceed to Checkout</IonButton>`
   - Cart items area should have `pb-32` to account for fixed footer
2. Update `src/pages/TabsLayout.tsx`:
   - Remove the TODO comment from 02-01
   - Import `useCartStore` and render `<IonBadge color="danger">{itemCount}</IonBadge>` next to the Cart tab icon when `itemCount > 0`
   - The badge should use `className="absolute -top-1 -right-1 text-[10px]"` for positioning
</action>

<acceptance_criteria>
- `CartPage.tsx` uses `useCartStore` for items, subtotal, itemCount
- Empty state renders "Your cart is empty" with "Shop Now" link to `/tabs/home`
- Quantity selector has +/- buttons calling `updateQuantity`
- Remove button calls `removeItem`
- Footer shows subtotal formatted with `formatPrice`
- "Proceed to Checkout" button links to `/checkout`
- `TabsLayout.tsx` renders `<IonBadge>` on Cart tab when `itemCount > 0`
- Cart items area has bottom padding for fixed footer
</acceptance_criteria>

---

## Plan 03-03: Checkout Flow & COD

**Goal:** Build the complete checkout page with address selection/creation, delivery service picker, order summary, and confirmation page.
**Requirements:** CHK-01, CHK-02, CHK-03, CHK-04, CHK-05, CHK-06, ADDR-05
**Wave:** 3
**Depends On:** 03-02
**Autonomous:** true

### T01: Address Selection & Delivery Service UI

**Type:** code
**Context:** `src/pages/CheckoutPage.tsx`, `src/components/AddressForm.tsx`

<read_first>
- src/services/api.ts
- src/models/index.ts
- src/stores/useCartStore.ts
- src/theme/tailwind.css
</read_first>

<action>
1. Create `src/components/AddressForm.tsx`:
   - Props: `{ onSubmit: (address: CreateAddressInput) => void; loading?: boolean }`
   - Render a form with fields: Label (e.g., "Home", "Office"), Recipient Name, Phone, Street, Barangay, City/Municipality, Province, Postal Code
   - Use `<IonInput>` for each field with Minimalist Luxe styling
   - Include validation: required fields are recipient_name, phone, street, city_municipality, province, postal_code
   - Submit button: "Save Address" with `bg-primary text-on-primary`
2. In `CheckoutPage.tsx`, address selection step:
   - Fetch user's addresses via `api.get('/checkout/addresses')`
   - If addresses exist: render `<IonRadioGroup>` for selection, with each address showing recipient_name, phone, street, city, province
   - Selected address gets `border-primary bg-surface-container` styling
   - If no addresses: render `<AddressForm>` inline for creating a new address
   - "Add New Address" button that shows `<AddressForm>` inline
   - On new address creation: call `api.post('/checkout/addresses', formData)`, add to local list, auto-select
   - PH-specific: Province dropdown with common Philippine provinces, City/Municipality text field
</action>

<acceptance_criteria>
- `AddressForm.tsx` renders all address fields with `<IonInput>`
- Required fields are validated before submission
- `CheckoutPage.tsx` fetches and displays saved addresses
- Radio group allows selecting one address
- New address can be created inline when no addresses exist
- Created address is auto-selected after creation
- Province field supports Philippine provinces
</acceptance_criteria>

### T02: Delivery Service & Order Summary

**Type:** code
**Context:** `src/pages/CheckoutPage.tsx`

<read_first>
- src/services/api.ts
- src/models/index.ts
- src/stores/useCartStore.ts
</read_first>

<action>
1. In `CheckoutPage.tsx`, delivery service step:
   - Fetch delivery services via `api.get('/checkout/delivery-services')`
   - Render `<IonRadioGroup>` with each service showing: name, description, estimated_time, price (`formatPrice(pricing)`)
   - Selected service gets `border-primary` highlight
   - Default to "Standard Delivery" if available
2. Order summary section:
   - List all cart items (read-only): product name, quantity, line total
   - Subtotal: `formatPrice(subtotal)`
   - Delivery fee: `formatPrice(selectedService.pricing)`
   - **Total**: `formatPrice(subtotal + selectedService.pricing)` in bold, larger text (`font-serif text-xl`)
3. Layout the checkout as a step-by-step flow:
   - Step 1: Delivery Address (with AddressForm or selection)
   - Step 2: Delivery Service (radio group)
   - Step 3: Order Summary (items + totals)
   - All steps visible on one scrollable page (not a wizard/multi-step)
</action>

<acceptance_criteria>
- `CheckoutPage.tsx` fetches and displays delivery services from API
- Radio group allows selecting a delivery service
- Order summary shows all cart items with quantity and line total
- Subtotal, delivery fee, and total are displayed with `formatPrice`
- Total uses `font-serif text-xl font-bold` styling
- All steps are visible on one page (not wizard/multi-step)
- Default delivery service is pre-selected
</acceptance_criteria>

### T03: Place Order & Confirmation Page

**Type:** code
**Context:** `src/pages/CheckoutPage.tsx`, `src/pages/OrderConfirmationPage.tsx`, `src/app/routes.tsx`

<read_first>
- src/app/routes.tsx
- src/stores/useCartStore.ts
</read_first>

<action>
1. In `CheckoutPage.tsx`, add the "Place Order (COD)" button:
   - Render a fixed bottom bar: `<IonFooter>` with "Place Order" button
   - Button is disabled if no address selected or no delivery service selected or cart is empty
   - On click:
     - Construct the payload: `{ addressId: selectedAddress.id, deliveryFee: selectedService.pricing, items: cartItems.map(i => ({ productId: i.productId, quantity: i.quantity })) }`
     - Call `api.post('/checkout/orders/cod', payload)`
     - On success: `useCartStore.getState().clearCart()`, navigate to `/order-confirmation/${orderId}`
     - On error (stock, product unavailable): show `<IonToast message={error} duration={3000} color="danger" />`
     - Show loading spinner on button during API call
2. Create `src/pages/OrderConfirmationPage.tsx`:
   - Use `<IonPage>` + `<AppHeader title="Order Confirmed" backButton={false} />`
   - Fetch order details via `api.get('/checkout/orders/${orderId}`) — add a `GET /orders/:id` endpoint in `server/routes/checkout.ts` if not present
   - Display:
     - Success icon: `<IonIcon icon={CheckCircle} className="text-success w-16 h-16" />` (from Lucide)
     - "Order Placed Successfully!" in `font-serif text-2xl`
     - Order ID from URL params
     - Order summary (items, subtotal, delivery fee, total)
     - Payment method: "Cash on Delivery"
     - "Back to Home" button: `<IonButton routerLink="/tabs/home" expand="full" className="bg-primary text-on-primary">Back to Home</IonButton>`
   - If order not found: show error state with "Order not found" message
3. Add `GET /orders/:id` to `server/routes/checkout.ts`:
   - Fetch order with items and payment info using Supabase joins
   - Verify `user_id === req.user.id` (IDOR protection)
   - Return `{ data: { order, items, payment } }`
4. Register routes in `src/app/routes.tsx`:
   - `<ProtectedRoute path="/checkout" component={CheckoutPage} />`
   - `<ProtectedRoute path="/order-confirmation/:id" component={OrderConfirmationPage} />`
   - Place both AFTER the tabs route, as top-level routes
5. Update `CheckoutPage.tsx` to redirect unauthenticated users (ProtectedRoute handles this, but add a guard: if `useCartStore().items.length === 0`, redirect to `/tabs/home`)
</action>

<acceptance_criteria>
- "Place Order" button is disabled when address/delivery/cart is missing
- `POST /checkout/orders/cod` is called with correct payload
- Cart is cleared on successful order via `clearCart()`
- Stock errors display as `<IonToast color="danger">`
- Loading spinner shown on button during API call
- `OrderConfirmationPage.tsx` fetches order details and displays them
- Success icon, order ID, and summary are shown
- "Back to Home" button navigates to `/tabs/home`
- `GET /orders/:id` endpoint returns order with items and payment
- Order endpoint verifies `user_id` matches authenticated user
- Routes registered in `routes.tsx` wrapped in `<ProtectedRoute>`
- Empty cart redirects to home page
</acceptance_criteria>

---

<threat_model>
- **Overselling / Stock Race Conditions**: Addressed by Postgres RPC `place_order_cod` — atomic transaction checks stock and deducts in one operation. No client-side stock deduction.
- **Client-Side Pricing Trust**: Addressed. The RPC calculates subtotal from `products.price` in the database, not from client-provided prices. Client prices are display-only.
- **Insecure Direct Object Reference**: `place_order_cod` verifies `p_address_id` belongs to `p_user_id`. `GET /orders/:id` verifies `user_id` matches authenticated user. Address endpoints use `req.user.id` for all operations.
- **Cart tampering**: Zustand cart uses client-provided prices for display only. Final price is calculated server-side in the RPC. Stock validation happens at order placement time.
</threat_model>