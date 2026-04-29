# Phase 3: Cart & Checkout (COD) - Context

**Gathered:** 2026-04-28
**Status:** Ready for planning
**Source:** PRD Express Path (ROADMAP.md and REQUIREMENTS.md)

<domain>
## Phase Boundary

Users can manage a shopping cart, review their order, input/select a delivery address, and complete a purchase using Cash on Delivery (COD). Stock is validated and deducted atomically upon order placement.

</domain>

<decisions>
## Implementation Decisions

### Cart Management
- [CART-01] Add products to cart with quantity
- [CART-02] Update item quantity in cart
- [CART-03] Remove items from cart
- [CART-04] Cart displays subtotal and item count
- [CART-05] Cart state persists to localStorage
- [CART-07] Server validates stock before adding to cart

### Checkout Flow
- [CHK-01] Select a delivery address during checkout
- [CHK-02] Select a delivery service with fee and ETA
- [CHK-03] Order summary displays items, subtotal, delivery fee, and total
- [CHK-04] Place order with COD payment
- [CHK-05] Order stock is deducted atomically when placed
- [CHK-06] Order confirmation page after successful checkout
- [ADDR-05] Select from saved addresses during checkout (Note: full address management ADDR-01-04 is Phase 5; Phase 3 will use a minimal inline address creation or mock for checkout)

### the agent's Discretion
- Local state management for Cart (Zustand with persist middleware)
- Atomic stock deduction mechanism (Postgres function/RPC vs application-level transaction)
- Delivery service hardcoded options for v1 (e.g., Standard, Express)
- Cart UX (slide-out drawer vs dedicated page) - suggest dedicated page for Mobile UX

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Design & Architecture
- `DESIGN_SYSTEM.md` — Design tokens, typography, and component styling rules
- `Planned-Architecture.md` — Full stack architecture, state management, routing strategy
- `ui-kit.html` — Component visual reference
</canonical_refs>

<specifics>
## Specific Ideas

- Atomic stock deduction: Recommend a Postgres RPC to validate stock and insert the order in a single transaction to prevent race conditions.
- Cart persistence: Zustand's `persist` middleware with localStorage is the perfect fit.
- Since Address Book (Phase 5) is not built yet, the checkout should include a simple inline form to enter an address, which saves to the `addresses` table and auto-selects it.
</specifics>

<deferred>
## Deferred Ideas

- Full Address Book management (add/edit/delete/default) (Phase 5)
- Xendit Payments (Phase 4)
- Order History view (Phase 5)
</deferred>

---

*Phase: 03-cart-checkout*
*Context gathered: 2026-04-28 via PRD Express Path*
