# Phase 4 Validation Strategy

## Nyquist Criteria

The 8 dimensions of validation:
- D1: Syntax & Types (TypeScript compiler passes on both server and frontend)
- D2: Unit & Logic (Server route handlers return correct responses for valid/invalid inputs)
- D3: API & Network (Express API responds correctly, Xendit integration creates payment requests)
- D4: Integration & State (Frontend interacts correctly with Backend, order status transitions)
- D5: Error Handling (Payment failure, invalid webhook tokens, Xendit API errors handled gracefully)
- D6: Data Persistence (Orders updated with correct payment details, RPC stock deduction atomic)
- D7: User Experience (Payment method selection, redirect flow, return page states)
- D8: Security & Edge Cases (Webhook signature verified, no duplicate payments, RLS respected)

## Automated Checks
- `cd server && npx tsc --noEmit` — Server TypeScript compiles
- `cd .. && npx tsc --noEmit` — Frontend TypeScript compiles
- `cd server && npm run dev` — Server starts without errors

## Manual Acceptance Testing

### E2E Checkout Flow (Xendit Sandbox)
1. Add product to cart → go to checkout
2. Select address, delivery method, and GCash as payment method
3. Verify PaymentMethodPicker shows 5 options (COD + 4 e-wallets)
4. Verify info box text changes to "You will be redirected to GCash..."
5. Click "Place Order" → verify redirect to Xendit sandbox payment page
6. Complete payment in Xendit sandbox
7. Verify redirect to `/checkout/success?order_id=xxx`
8. Verify PaymentReturnPage shows "Payment Confirmed" (after polling)
9. Check database: `orders.status = 'confirmed'`, `payments.status = 'paid'`, `payments.paid_at` set

### Webhook Verification
1. Send mock POST to `/webhooks/xendit` with invalid token → expect 401
2. Send mock POST with valid token + `status: 'SUCCEEDED'` + valid `reference_id` → expect 200
3. Verify order status updated to `confirmed` in database
4. Send duplicate webhook → expect 200 (idempotent, no duplicate updates)

### COD Flow (Regression)
1. Select Cash on Delivery → verify info box says "pay in cash"
2. Place order → verify redirect to `/order-confirmation/{orderId}`
3. Verify order status is `pending` and payment method is `cod`

### Order Confirmation Page
1. View COD order → shows "Total Amount to Pay (COD)" with green checkmark
2. View awaiting_payment e-wallet order → shows "Awaiting Payment" with amber clock
3. View confirmed e-wallet order → shows "Total Amount Paid" with green checkmark

### Payment Return Page
1. Navigate to `/checkout/success?order_id=xxx` with confirmed order → shows "Payment Confirmed"
2. Navigate to `/checkout/success?order_id=xxx` with awaiting_payment order → shows "Payment Processing" then polls
3. Navigate to `/checkout/cancel?order_id=xxx` → shows "Payment Cancelled"
4. Navigate to `/checkout/success` (no order_id) → shows "Order Not Found"

### Error Scenarios
1. Select e-wallet with empty cart → redirected to cart (existing behavior)
2. Xendit API timeout → error toast shown, order stays in `awaiting_payment`
3. Cancel payment on Xendit → redirect to `/checkout/cancel` → shows "Payment Cancelled"
4. Return from Xendit before webhook fires → polls for 30s → shows "Still Processing"