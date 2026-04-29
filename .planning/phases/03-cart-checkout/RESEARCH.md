# Phase 3: Cart & Checkout (COD) - Research

## Technical Approach

### 1. Local State Management for Cart (CART-05)
Zustand is the chosen state management library. We will use the `persist` middleware to save the cart state to `localStorage`.
```typescript
import { persist } from 'zustand/middleware'

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => { /* logic */ },
      removeItem: (id) => { /* logic */ },
      updateQuantity: (id, qty) => { /* logic */ },
      clearCart: () => set({ items: [] }),
    }),
    { name: 'mutyaglow-cart' }
  )
)
```

### 2. Stock Validation (CART-07)
When adding to the cart, we must validate stock on the server before updating local state.
We'll create an endpoint `GET /products/:id/stock` or validate during `POST /cart/validate` to ensure the user cannot add more than the available `stock`. If stock is insufficient, a Toast error will be shown (Toast UI).

### 3. Atomic Order Placement & Stock Deduction (CHK-04, CHK-05)
Placing an order and deducting stock must happen atomically to prevent overselling. Supabase provides PostgreSQL RPC (Remote Procedure Call) functions for this.
We will write an RPC function `place_order` that:
1. Begins a transaction.
2. Checks stock for all items in the cart. If any are insufficient, it rolls back and returns an error.
3. Deducts the stock from `products` for each item.
4. Inserts the order record into `orders`.
5. Commits the transaction and returns the order ID.

### 4. Checkout Address Handling (CHK-01, ADDR-05)
Since full Address Book CRUD is scheduled for Phase 5, Phase 3 needs a mechanism to select an address.
We will build a simple "Checkout Address" step:
- If the user has addresses in the `addresses` table, display them for selection.
- If not, provide a minimal form (Street, City, Province, Zip, Phone) that saves the address to the `addresses` table and proceeds.

### 5. Delivery Services (CHK-02)
Since we don't have a dynamic delivery service backend requirement, we can mock or hardcode standard PH delivery options in the database or frontend for now:
- Standard Delivery (₱80.00, 3-5 Days)
- Express Delivery (₱150.00, 1-2 Days)

## Verification Checkpoints
- Ensure Zustand `persist` correctly hydrates the cart state on page reload.
- Test the Postgres RPC by trying to order more items than currently in stock; it should fail cleanly.
- Verify that COD orders successfully update stock.

## Validation Architecture
- **Check**: Add items to cart, refresh the browser, verify items remain.
- **Check**: Go to checkout, enter an address, select standard delivery, place COD order.
- **Check**: Verify the product stock decreased by the exact ordered amount in the database.

## Conclusion
The use of Zustand persist and Postgres RPCs provides a robust cart and checkout flow. Phase 3 is ready for planning.
