# Phase 2: Product Catalog & Favorites - Research

## Technical Approach

### 1. Supabase Realtime (PROD-07)
To automatically update the product list when the admin changes stock or availability, we will subscribe to the `products` table using Supabase Realtime. 
```typescript
const channel = supabase.channel('products-channel')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, (payload) => {
    // trigger refetch or optimistic update
  })
  .subscribe()
```
Since we are using Zustand for state management or React Query for fetching, we should integrate the realtime listener to invalidate the query or update the Zustand store directly.

### 2. Search & Filtering (PROD-02, PROD-03)
We should use URL search parameters (`?category=skincare&search=serum`) to persist the filter state so that it is shareable and survives navigation. 
Using React Router v5 `useLocation` and `useHistory` hooks:
```typescript
const location = useLocation();
const query = new URLSearchParams(location.search);
const category = query.get('category');
```
We need to debounce the search input to avoid hitting the Supabase API on every keystroke. We can use a custom `useDebounce` hook.

### 3. Favorites State Management (FAV-01, FAV-02, FAV-04)
- **Database Schema**: A `favorites` junction table linking `user_id` and `product_id`.
- **Toggle Favorite**: An API call or direct Supabase client call to insert/delete from the `favorites` table.
- **Optimistic UI**: When the user clicks the heart, immediately update the local state to solid heart and increment `favorite_count` locally, then make the API call. Revert on failure.
- **Aggregate Count**: The `products` table has a `favorite_count` column. A PostgreSQL trigger should handle incrementing/decrementing this column automatically when a row in the `favorites` table is inserted or deleted. (Needs to be verified if Phase 1 created this trigger; if not, we must create a migration in Phase 2).

### 4. Layout and Components
- **Product Card**: We need a reusable `<ProductCard />` component that accepts a `Product` interface. It will use `@ionic/react` elements like `<IonCard>` combined with Tailwind utility classes for styling.
- **Categories**: An `<IonSegment>` or a custom horizontal scrollable list of category chips to quickly filter products.
- **Loading State**: Create a `<ProductSkeleton />` using `<IonSkeletonText>` for the initial load to provide a perceived performance boost.

## Verification Checkpoints
- Ensure `react-router-dom` v5 hooks (`useLocation`, `useHistory`) are used for routing/params, NOT v6.
- Ensure the realtime subscription is properly cleaned up in a `useEffect` return function to prevent memory leaks.
- Verify that favorite toggles trigger the backend and update the UI optimistically.

## Validation Architecture
- **Check**: Test filtering and searching together.
- **Check**: Test realtime updates by manually altering a product in the Supabase dashboard and verifying it changes in the UI.
- **Check**: Verify unauthenticated users can view products but not toggle favorites.

## Conclusion
The architectural dependencies are well understood. Phase 2 can proceed to planning.
