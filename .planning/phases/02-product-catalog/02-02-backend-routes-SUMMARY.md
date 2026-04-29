# 02-02: Backend Routes & State Stores — Summary

## What was built
- Created `server/routes/products.ts` with public GET endpoints for products and stock.
- Created `server/routes/favorites.ts` with authenticated endpoints for toggling and fetching favorites.
- Integrated new routes into `server/index.ts`.
- Created Zustand store `src/stores/useFavoritesStore.ts` with optimistic UI updates.
- Created Supabase migration `00002_favorites_trigger.sql` for auto-updating `favorite_count`.
- Created custom React hooks `useRealtimeProducts.ts` for Supabase realtime subscriptions and `useDebounce.ts` for search query debouncing.

## Key Files Created/Modified
- `server/routes/products.ts`
- `server/routes/favorites.ts`
- `server/index.ts`
- `src/stores/useFavoritesStore.ts`
- `supabase/migrations/00002_favorites_trigger.sql`
- `src/hooks/useDebounce.ts`
- `src/hooks/useRealtimeProducts.ts`

## Notes
The `authMiddleware` ensures favorites endpoints are protected, while product catalog endpoints remain public. The `useRealtimeProducts` hook sets up Postgres changes listeners for immediate UI updates without polling.
