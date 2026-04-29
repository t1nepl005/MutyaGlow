# Phase 4: Xendit Payments - Context

**Gathered:** 2026-04-29
**Status:** Ready for execution

<domain>
## Phase Boundary

This phase integrates Xendit to support Filipino e-wallet payments (GCash, Maya, GrabPay, ShopeePay) in the checkout flow. It covers frontend payment method selection, backend payment request generation, user redirection to Xendit's hosted payment page, and asynchronous webhook processing for payment confirmation with signature verification.
</domain>

<decisions>
## Implementation Decisions

### Checkout Flow
- **E-Wallet Selection (XND-01)**: The checkout page adds a PaymentMethodPicker component with radio options for COD and 4 e-wallets. Follows the same visual pattern as DeliveryPicker.tsx.
- **Payment Request Generation (XND-02)**: The Express server calls the Xendit Payment Request API via `xendit-node` SDK. The order is created first via `place_order_ewallet` RPC, then Xendit is called with the order ID as `referenceId`, then the payment record is updated with the Xendit payment request ID.
- **Redirection (XND-03)**: The frontend uses `window.location.href` to redirect the user to Xendit's checkout URL. After payment, Xendit redirects back to `/checkout/success?order_id=xxx` or `/checkout/cancel?order_id=xxx`.

### Webhook & Security
- **Asynchronous Confirmation (XND-04)**: The Express server exposes `POST /webhooks/xendit` (no auth middleware). When a payment succeeds, the order status is updated to `confirmed` and payment status to `paid`. When a payment fails, order status becomes `payment_failed`.
- **Signature Verification (XND-05)**: The webhook endpoint verifies the `x-callback-token` header against `XENDIT_WEBHOOK_TOKEN` from config. Invalid tokens receive a 401 response.
- **Idempotency**: If the webhook fires multiple times for the same order, the handler checks if the order is already in a terminal state (`confirmed`, `shipped`, `delivered`) and skips processing.
- **Error Handling**: The webhook always returns 200 (even on internal errors) to prevent Xendit retry loops.

### Database & RPC
- **No new columns needed**: The `payments` table already has `xendit_invoice_id` and `xendit_external_id`. The `orders` table already has `payment_method` and `payment_id`.
- **New RPC `place_order_ewallet`**: Mirrors `place_order_cod` with key differences: `orders.status = 'awaiting_payment'`, `orders.payment_method = 'ewallet'`, `payments.method = p_channel_code`, `payments.xendit_external_id = p_payment_request_id` (nullable).
- **Order status flow**: COD: `pending → confirmed → shipped → delivered`. E-wallet: `awaiting_payment → confirmed → shipped → delivered` (or `awaiting_payment → payment_failed`).

### Amount Conversion
- **Centavos to Pesos**: All DB prices are stored as integer centavos. Xendit expects the amount in PHP pesos (major unit). Conversion: `xenditAmount = totalAmount / 100`.

### Frontend Payment Return
- **PaymentReturnPage**: Handles both `/checkout/success` and `/checkout/cancel`. Polls order status every 3 seconds (max 10 attempts) to bridge the race condition between user returning and webhook arriving.
- **OrderConfirmationPage**: Updated to show different states for COD vs e-wallet orders, including an "Awaiting Payment" state with an amber clock icon.
</decisions>

<canonical_refs>
## Canonical References

### Server
- `server/index.ts` — Express app entry point, route registration
- `server/config.ts` — Environment config (port, Supabase, Xendit keys)
- `server/routes/checkout.ts` — Checkout routes (addresses, COD orders, e-wallet orders)
- `server/services/xenditService.ts` — Xendit SDK wrapper (new)
- `server/routes/webhook.ts` — Xendit webhook handler (new)
- `server/middleware/auth.ts` — Bearer token auth middleware

### Frontend
- `src/services/checkout.ts` — API calls (placeOrderCod, placeOrderEwallet, fetchOrder)
- `src/services/api.ts` — Axios client with auth interceptor
- `src/pages/CheckoutPage.tsx` — Checkout page with PaymentMethodPicker
- `src/pages/PaymentReturnPage.tsx` — Xendit redirect return page (new)
- `src/pages/OrderConfirmationPage.tsx` — Order confirmation (updated for e-wallet)
- `src/components/checkout/PaymentMethodPicker.tsx` — Payment method selector (new)
- `src/components/checkout/DeliveryPicker.tsx` — Visual pattern reference
- `src/stores/useCartStore.ts` — Cart store with clearCart()
- `src/models/index.ts` — Type definitions (Order, Payment, etc.)
- `src/app/routes.tsx` — Route configuration

### Database
- `supabase/migrations/00003_checkout_rpc.sql` — Existing place_order_cod RPC (template)
- `supabase/migrations/00005_ewallet_rpc.sql` — New place_order_ewallet RPC (new)
- `supabase/migrations/00001_initial_schema.sql` — Schema with orders, payments tables
</canonical_refs>