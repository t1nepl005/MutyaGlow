# Phase 4: Xendit Payments - Research

## Research Question
What do I need to know to PLAN the Xendit Payment Integration phase well?

## Findings

### 1. Xendit Payment Request API Integration
- Xendit uses API keys (Secret Key) for backend requests. In our Express app, we'll need to use `xendit-node` SDK or standard `fetch` to create a `PaymentRequest`.
- E-Wallets supported: GCash, Maya, GrabPay, ShopeePay.
- The `PaymentRequest` API requires passing an `amount`, `currency` (PHP), `payment_method` details (type `EWALLET`, channel code like `GCASH`), and `reference_id` (which maps to our internal order UUID).
- The response contains a `checkout_url` under the `actions` array (or `channel_properties.desktop_web_checkout_url`), which the frontend will use to redirect the user.

### 2. Database Schema (Orders and Payments)
- The `orders` table needs fields to track the Xendit payment. Usually, adding `payment_request_id` (text), `payment_status` (text), and `payment_method` (text) to the `orders` table (or having a separate `payments` table) is required.
- We need a migration script to add these columns to the `orders` table.

### 3. Webhook Handling
- Xendit will hit a configured webhook URL (e.g., `/api/webhooks/xendit`) on successful or failed payments.
- Xendit passes a `x-callback-token` in the headers. We need to verify this token against the one provided in the Xendit Dashboard to ensure the request is authentically from Xendit.
- When the webhook is received and verified, we update the `orders` table's `status` and `payment_status`.

### 4. Frontend Integration
- During checkout, the user selects "Xendit (E-Wallet)" and chooses the specific provider.
- Submitting the checkout form calls our backend, which returns the Xendit URL.
- The frontend redirects to `window.location.href = checkout_url`.
- Xendit allows specifying a `success_redirect_url` and `failure_redirect_url` in the Payment Request, which should point back to our frontend (e.g., `/checkout/success` or `/checkout/cancel`).

## Validation Architecture
- **API Tests**: Postman or automated test for creating the checkout session.
- **Webhook Tests**: Simulate a webhook call from Xendit using a test script that includes the correct callback token.
- **Manual Flow Tests**: Proceed through checkout, select e-wallet, get redirected to Xendit sandbox, simulate payment success, and verify order status updates in the database.
