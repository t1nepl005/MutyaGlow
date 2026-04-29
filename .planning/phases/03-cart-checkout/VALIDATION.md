---
phase: 3
slug: cart-checkout
date: 2026-04-28
---

# Phase 3 Validation Strategy

## 1. Unit/Integration (The "Does it work?" check)
- [ ] Zustand cart store accurately calculates item count and subtotal.
- [ ] Postgres `place_order` RPC properly deducts stock and creates an order record.
- [ ] RPC rolls back and fails if stock is insufficient.

## 2. Real-World/End-to-End (The "Does it work in reality?" check)
- [ ] User can add multiple products to the cart and update their quantities.
- [ ] User can proceed to checkout, enter/select an address, and choose a delivery service.
- [ ] User sees accurate total amount (subtotal + delivery fee).
- [ ] User places COD order and reaches the confirmation page.

## 3. Edge Cases & Error Handling (The "What if it fails?" check)
- [ ] Adding an out-of-stock product to the cart shows an error and does not add it.
- [ ] Attempting to checkout with an empty cart redirects back to the catalog.
- [ ] Concurrent checkout: If stock changes while user is at checkout, placing the order fails safely with a stock error.

## 4. Performance & Scale (The "Will it survive?" check)
- [ ] Atomic stock deduction prevents database locking issues and overselling under load.
- [ ] Cart state is loaded instantly from `localStorage`.

## 5. Security & Access (The "Is it safe?" check)
- [ ] RLS policies prevent users from viewing or modifying other users' orders or addresses.
- [ ] Stock validation happens exclusively on the server (RPC), never trusting the client payload.

## 6. UX/UI & State (The "Is it usable?" check)
- [ ] Cart page and checkout layout look premium, matching the Minimalist Luxe design tokens.
