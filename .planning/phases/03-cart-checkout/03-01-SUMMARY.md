# Plan 03-01: Backend Checkout + Migrations
# Summary

## What was built
Implemented Postgres RPC for Cash on Delivery (COD) order placement with atomic stock deduction, seeded delivery services, and created Express routes for addresses, delivery services, and checkout. The `place_order_cod` function validates stock, calculates subtotal from DB prices, and atomically updates the `products`, `orders`, and `payments` tables.

## Acceptance Criteria
- [x] `00003_checkout_rpc.sql` contains `CREATE TYPE cart_item_input` and `CREATE FUNCTION place_order_cod`
- [x] Function validates stock and raises exception if insufficient
- [x] Function calculates subtotal from DB prices
- [x] Function updates `products.stock`, inserts into `orders` and `payments`
- [x] Function returns the new `order_id`
- [x] `00004_seed_delivery.sql` seeds 2 delivery services
- [x] Migrations are idempotent
- [x] `server/routes/checkout.ts` has 5 endpoints: GET /addresses, POST /addresses, GET /delivery-services, POST /orders/cod, GET /orders/:id
- [x] Checkout routes use `authMiddleware`
- [x] `GET /delivery-services` returns public data
- [x] `POST /addresses` sets `user_id = req.user.id`
- [x] `POST /orders/cod` calls `supabase.rpc('place_order_cod')`
- [x] `POST /orders/cod` validates `addressId` belongs to user
- [x] `server/index.ts` contains `app.use('/checkout', checkoutRoutes)`

## Deviations
- `payments` table schema lacks `amount`, so `amount` was omitted in the RPC insert statement for payments.

## Files Modified
- supabase/migrations/00003_checkout_rpc.sql
- supabase/migrations/00004_seed_delivery.sql
- server/routes/checkout.ts
- server/index.ts
