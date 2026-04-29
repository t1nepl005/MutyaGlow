# Plan 03-03: Checkout Flow & COD
# Summary

## What was built
Implemented the checkout flow allowing users to select an address and delivery method, review their order summary, and place a Cash on Delivery (COD) order. Integrated the `CheckoutPage` with the backend Supabase RPC `place_order_cod` via the Express `/checkout/orders/cod` endpoint. Added an `OrderConfirmationPage` to display the successfully placed order.

## Acceptance Criteria
- [x] `src/app/routes.tsx` updated with `/checkout` and `/order-confirmation/:id` routes
- [x] `AddressPicker` component created to fetch and select/create addresses
- [x] `DeliveryPicker` component created to fetch and select delivery services
- [x] `CheckoutPage` implemented with address, delivery, and order summary
- [x] `CheckoutPage` calculates total amount correctly
- [x] `CheckoutPage` calls `placeOrderCod` API service
- [x] Cart is cleared after successful order placement
- [x] User is redirected to `/order-confirmation/:id` upon success
- [x] `OrderConfirmationPage` displays order details and total amount
- [x] Service API `src/services/checkout.ts` handles Express backend calls

## Deviations
- None

## Files Modified
- src/app/routes.tsx
- src/services/checkout.ts
- src/components/checkout/AddressPicker.tsx
- src/components/checkout/DeliveryPicker.tsx
- src/pages/CheckoutPage.tsx
- src/pages/OrderConfirmationPage.tsx
