# Phase 2: Product Catalog & Favorites — Execution Plans

**Phase:** 02-product-catalog
**Created:** 2026-04-28
**Restructured:** 2026-04-29 (parallel execution optimization)

---

## Multi-Source Coverage Audit

| Source | Items | Covered By | Status |
|--------|-------|------------|--------|
| GOAL | Browse, search, filter, and favorite products | 02-01, 02-02, 02-03, 02-04 | Covered |
| REQ PROD-01 | Browse products grouped by 7 categories | 02-03 T01, T02 | Covered |
| REQ PROD-02 | Filter products by category | 02-03 T02 | Covered |
| REQ PROD-03 | Search products by name | 02-03 T02 | Covered |
| REQ PROD-04 | Display name, price, image, category, tags | 02-03 T01 | Covered |
| REQ PROD-05 | Tags show "New", "Best Seller", "Sale" | 02-03 T01 | Covered |
| REQ PROD-06 | Dynamic fetch from Express API | 02-02 T01 | Covered |
| REQ PROD-07 | Realtime list updates | 02-02 T03 | Covered |
| REQ FAV-01 | Toggle favorite on product | 02-04 T02 | Covered |
| REQ FAV-02 | Aggregate favorite count | 02-04 T01, T02 | Covered |
| REQ FAV-03 | Favorites list view | 02-04 T03 | Covered |
| REQ FAV-04 | State persists across sessions | 02-02 T02, 02-04 T02 | Covered |
| REQ UI-01 | Minimalist Luxe design system | 02-01 T01 | Covered |
| REQ UI-02 | Responsive layout (375px / 768px+) | 02-01 T02 | Covered |
| REQ UI-03 | Product cards design matching UI-kit | 02-03 T01 | Covered |
| REQ UI-04 | Bottom navigation | 02-01 T02 | Covered |
| REQ UI-05 | Ionic components using theme variables | 02-01 T01 | Covered |

---

## Wave Structure

| Wave | Plans | Can Run In Parallel | Cross-Phase Notes |
|------|-------|---------------------|-------------------|
| 1 | 02-01, 02-02 | Yes (within wave) | P3-01 can also run in parallel with this wave |
| 2 | 02-03 | No (depends on 02-01 + 02-02) | — |
| 3 | 02-04 | No (depends on 02-03) | P3-02 can run in parallel with this wave |

---

## Plan 02-01: UI Foundation & Utilities

**Goal:** Set up the Minimalist Luxe design system, responsive layout, bottom navigation, and shared utility functions that all other plans depend on.
**Requirements:** UI-01, UI-02, UI-04, UI-05
**Wave:** 1
**Depends On:** Phase 1 complete
**Autonomous:** true
**Parallel with:** 02-02, 03-01

### T01: Design Token Integration & Global Styles

**Type:** code
**Context:** `src/theme/variables.css`, `src/theme/tailwind.css`, `DESIGN_SYSTEM.md`

<read_first>
- src/theme/variables.css
- DESIGN_SYSTEM.md
- ui-kit.html
</read_first>

<action>
1. Create `src/theme/tailwind.css` that extends Tailwind with Minimalist Luxe design tokens:
   - Colors: Map all DESIGN_SYSTEM.md colors to Tailwind utilities (`bg-primary`, `text-on-primary`, `bg-surface`, `text-on-surface`, `bg-surface-dim`, `text-outline`, `text-outline-variant`, `bg-secondary`, `text-on-secondary`, etc.)
   - Typography: Add `font-serif` (Noto Serif) and `font-body` (Manrope) font-family utilities
   - Border radius: Add `rounded-soft` (0.25rem), `rounded-md` (0.375rem), `rounded-lg` (0.5rem) utilities
   - Spacing: Ensure 8px base unit grid in Tailwind config
   - Shadows: Add `shadow-luxe` (soft multi-layer with Rosemary Gold tint) and `shadow-card` (hover elevation)
2. Import Google Fonts (Noto Serif + Manrope) in `src/theme/tailwind.css` or `index.html` via `<link>` tags.
3. Update `src/main.tsx` to import both `tailwind.css` and `variables.css`.
4. Verify `DESIGN_SYSTEM.md` colors match `variables.css` — ensure `--ion-color-primary` (#755848) maps to Tailwind `bg-primary`.
</action>

<acceptance_criteria>
- `src/theme/tailwind.css` contains Tailwind `@theme` or `extend` block with all DESIGN_SYSTEM.md color tokens
- `font-serif` utility maps to `Noto Serif` and `font-body` maps to `Manrope`
- `rounded-soft` class produces `border-radius: 0.25rem`
- Google Fonts are loaded via `<link>` in `index.html` or `@import` in CSS
- `src/main.tsx` imports both theme CSS files
</acceptance_criteria>

### T02: Responsive Layout & Bottom Navigation

**Type:** code
**Context:** `src/pages/TabsLayout.tsx`, `src/app/routes.tsx`

<read_first>
- src/pages/TabsLayout.tsx
- src/app/routes.tsx
</read_first>

<action>
1. Update `src/pages/TabsLayout.tsx`:
   - Apply Minimalist Luxe styling to `IonTabBar`: background `var(--ion-background-color)`, border-top `border-outline-variant`, height `64px`.
   - Style `IonTabButton`: active state uses `color-primary` text and icon, inactive uses `text-outline`.
   - Add a cart badge: import `useCartStore` and render `<IonBadge color="danger">{count}</IonBadge>` next to the Cart icon when `count > 0`. Use `useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0))` for the count.
   - Note: `useCartStore` will be created in 02-02. For now, add a TODO comment `// TODO: 02-02 — replace with useCartStore` and use a hardcoded `0` to avoid import errors.
2. Create `src/components/AppHeader.tsx` — a reusable `<IonHeader>` component with:
   - `<IonToolbar>` with `--background: var(--ion-toolbar-background)` (frosted glass effect via backdrop-filter).
   - Optional `title` prop displayed in `<IonTitle>` with `font-serif` class.
   - Optional `backButton` prop that renders `<IonBackButton defaultHref="/tabs/home" />`.
3. Add responsive container utility class: `max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop` (container-max: 1280px, margins from DESIGN_SYSTEM.md).
</action>

<acceptance_criteria>
- `TabsLayout.tsx` applies `bg-[var(--ion-background-color)]` styling to tab bar
- `AppHeader.tsx` exports a component with `title` and `backButton` props
- `AppHeader.tsx` uses `font-serif` for the title
- Cart badge TODO comment is present in TabsLayout
- Responsive container utility class is defined
</acceptance_criteria>

---

## Plan 02-02: Backend Routes & State Stores

**Goal:** Create all backend Express routes for products, favorites, and stock validation, plus Zustand stores for cart and favorites state management.
**Requirements:** PROD-06, PROD-07, FAV-04, CART-05
**Wave:** 1
**Depends On:** Phase 1 complete
**Autonomous:** true
**Parallel with:** 02-01, 03-01

### T01: Express Product Routes

**Type:** code
**Context:** `server/routes/products.ts`, `server/index.ts`

<read_first>
- server/index.ts
- server/middleware/auth.ts
- src/services/api.ts
- src/models/index.ts
</read_first>

<action>
1. Create `server/routes/products.ts` with Express Router:
   - `GET /` — List all available products. Accept optional query params:
     - `?category=slug` — filter by category slug
     - `?search=query` — search by name (case-insensitive, `ilike` with `%query%`)
     - `?tag=New` — filter by tag (Postgres array contains `@>`)
     - Return `{ data: Product[] }`
   - `GET /:id` — Get single product by UUID. Return `{ data: Product }` or 404.
   - `GET /:id/stock` — Return `{ data: { stock: number } }` for pre-cart validation.
   - Do NOT use `authMiddleware` — product browsing is public.
   - Use `supabase.from('products').select('*')` with `.eq('available', true)` for the list endpoint.
   - Join with `categories` table to include `category_slug` in response.
2. Register in `server/index.ts`: `app.use('/products', productsRoutes)`
</action>

<acceptance_criteria>
- `server/routes/products.ts` exports an Express router with `GET /`, `GET /:id`, `GET /:id/stock`
- `server/index.ts` contains `app.use('/products', productsRoutes)`
- Product list supports `?category=`, `?search=`, `?tag=` query params
- `GET /:id/stock` returns `{ data: { stock: number } }`
- No `authMiddleware` on any product route
</acceptance_criteria>

### T02: Express Favorites Routes + Zustand Favorites Store

**Type:** code
**Context:** `server/routes/favorites.ts`, `src/stores/useFavoritesStore.ts`

<read_first>
- server/middleware/auth.ts
- src/stores/useAuthStore.ts
- src/models/index.ts
</read_first>

<action>
1. Create `server/routes/favorites.ts` with Express Router (ALL routes use `authMiddleware`):
   - `GET /` — Return array of product IDs favorited by the current user: `supabase.from('favorites').select('product_id').eq('user_id', req.user.id)`
   - `POST /` — Add favorite. Body: `{ productId: string }`. Use `req.user.id` for user_id (never from body — prevents IDOR). Insert into `favorites`. On success, return `{ data: { productId } }`.
   - `DELETE /:productId` — Remove favorite. Delete where `user_id = req.user.id AND product_id = req.params.productId`. Return 204.
   - `GET /products` — Get full product objects for the user's favorites. Join `favorites` with `products` where `favorites.user_id = req.user.id` and `products.available = true`. Return `{ data: Product[] }`.
2. Register in `server/index.ts`: `app.use('/favorites', favoritesRoutes)`
3. Create `src/stores/useFavoritesStore.ts`:
   - State: `favoriteIds: string[]`, `loading: boolean`
   - Actions: `fetchFavorites()` — call `GET /favorites` and set `favoriteIds`; `toggleFavorite(productId)` — optimistic update (add/remove from array), then call POST or DELETE, revert on error
   - Use Zustand `devtools` middleware (matching `useAuthStore` pattern)
4. Create the favorites trigger migration `supabase/migrations/00002_favorites_trigger.sql`:
   - Create a trigger on `favorites` that increments `products.favorite_count` on INSERT and decrements on DELETE
   - Use `CREATE OR REPLACE FUNCTION update_favorite_count()` with `AFTER INSERT OR DELETE ON favorites`
</action>

<acceptance_criteria>
- `server/routes/favorites.ts` has 4 endpoints: GET /, POST /, DELETE /:productId, GET /products
- All favorites routes use `authMiddleware`
- `POST /` uses `req.user.id` (never body `user_id`) — IDOR protection
- `src/stores/useFavoritesStore.ts` exports `useFavoritesStore` with `fetchFavorites` and `toggleFavorite`
- `toggleFavorite` uses optimistic update pattern (revert on error)
- `00002_favorites_trigger.sql` creates trigger for `favorite_count` auto-update
- `server/index.ts` contains `app.use('/favorites', favoritesRoutes)`
</acceptance_criteria>

### T03: Supabase Realtime Hook

**Type:** code
**Context:** `src/hooks/useRealtimeProducts.ts`

<read_first>
- src/services/supabase.ts
</read_first>

<action>
1. Create `src/hooks/useRealtimeProducts.ts`:
   - Accept a callback `onUpdate: () => void` and optional `enabled: boolean` (default true)
   - Subscribe to `supabase.channel('products-realtime')` on `postgres_changes` for the `products` table
   - On any change event (INSERT, UPDATE, DELETE), call the callback to trigger a refetch
   - Use `useEffect` with cleanup that calls `supabase.removeChannel(channel)` to prevent memory leaks
   - If `enabled` is false, do not subscribe (allows disabling realtime when component unmounts)
2. Create `src/hooks/useDebounce.ts`:
   - Generic hook: `useDebounce<T>(value: T, delay: number): T`
   - Returns the debounced value after `delay` ms
   - Default delay: 300ms
</action>

<acceptance_criteria>
- `src/hooks/useRealtimeProducts.ts` exports `useRealtimeProducts`
- Subscribes to `postgres_changes` on the `products` table
- `useEffect` cleanup calls `supabase.removeChannel(channel)`
- `src/hooks/useDebounce.ts` exports `useDebounce` with generic type parameter
- Both hooks follow React hooks conventions (start with `use`)
</acceptance_criteria>

---

## Plan 02-03: Product Catalog Frontend

**Goal:** Build the browsable product catalog with category filtering, search, and the ProductCard component (including Add-to-Cart button for Phase 3 dependency resolution).
**Requirements:** PROD-01, PROD-02, PROD-03, PROD-04, PROD-05, UI-03
**Wave:** 2
**Depends On:** 02-01, 02-02
**Autonomous:** true
**Cross-Phase Note:** ProductCard includes Add-to-Cart button so Phase 3 doesn't need to modify it

### T01: ProductCard Component with Add-to-Cart

**Type:** code
**Context:** `src/components/ProductCard.tsx`

<read_first>
- src/models/index.ts
- src/theme/tailwind.css (from 02-01)
- src/utils/formatPrice.ts
- DESIGN_SYSTEM.md (Cards section)
</read_first>

<action>
1. Create `src/utils/formatCount.ts` — exports `formatCount(n: number): string`:
   - `n >= 1000` → `(n / 1000).toFixed(1).replace(/\.0$/, '') + 'k'` (e.g., 1200 → "1.2k", 1000 → "1k")
   - Otherwise return `String(n)`
2. Create `src/components/ProductCard.tsx`:
   - Props interface:
     ```typescript
     interface ProductCardProps {
       product: Product;
       isFavorite: boolean;
       onToggleFavorite: (productId: string) => void;
       onAddToCart: (product: Product) => void;
       isLoading?: boolean;
     }
     ```
   - **Card layout**: `<IonCard>` with `className="rounded-soft shadow-card hover:shadow-luxe transition-shadow duration-200"`
   - **Image section**: `<img>` with `aspect-square object-cover w-full bg-surface-dim` placeholder. On click, navigate to `/product/${product.id}`.
   - **Tags overlay**: Absolute positioned badges. If `product.tags` includes "New", "Best Seller", or "Sale", render pill badges: `bg-secondary text-on-secondary text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full`.
   - **Favorite heart**: Absolute positioned top-right. `<Heart>` icon from Lucide. If `isFavorite`, render filled with `fill-primary text-primary`. If not, render outlined `text-outline`. On click, call `onToggleFavorite(product.id)`.
   - **Favorite count**: Below product name, render `<span className="text-xs text-outline">{formatCount(product.favorite_count)} people love this</span>`.
   - **Details section**: `<IonCardContent>`:
     - Category: `<span className="label-sm text-outline uppercase">{product.category}</span>`
     - Name: `<h3 className="font-serif font-medium text-on-surface line-clamp-2">{product.name}</h3>`
     - Price: `<span className="text-lg font-semibold text-on-surface">{formatPrice(product.price)}</span>`
   - **Add to Cart button**: At the bottom, render `<IonButton fill="clear" className="text-primary text-sm font-body">Add to Cart</IonButton>`. On click, call `onAddToCart(product)`. Show a brief loading state via `isLoading` prop.
3. The `onAddToCart` prop will be wired up by the parent page. This resolves the cross-phase dependency — Phase 3 won't need to modify ProductCard.
</action>

<acceptance_criteria>
- `src/components/ProductCard.tsx` exports `ProductCard` component
- Accepts `isFavorite`, `onToggleFavorite`, `onAddToCart`, `isLoading` props
- Renders tags as pill badges with `bg-secondary` styling when present in `product.tags`
- Displays `formatCount(product.favorite_count)` with "people love this" text
- Heart icon toggles between filled and outlined based on `isFavorite`
- Price displays using `formatPrice(product.price)` from `src/utils/formatPrice.ts`
- "Add to Cart" button is present with `onAddToCart` callback
- Card uses `rounded-soft shadow-card hover:shadow-luxe` Tailwind classes
</acceptance_criteria>

### T02: HomeTab (Product Catalog with Search & Filter)

**Type:** code
**Context:** `src/pages/tabs/HomePage.tsx`

<read_first>
- src/pages/TabsLayout.tsx
- src/services/api.ts
- src/hooks/useRealtimeProducts.ts
- src/hooks/useDebounce.ts
- src/stores/useFavoritesStore.ts
</read_first>

<action>
1. Replace `src/pages/tabs/HomePage.tsx` with a full catalog layout:
2. **State management**:
   - `products: Product[]` — fetched from `GET /products`
   - `searchQuery: string` — bound to `IonSearchbar`
   - `activeCategory: string` — 'all' or category slug
   - `loading: boolean` — for skeleton state
   - Use `useDebounce(searchQuery, 300)` to create `debouncedSearch`
   - Use `useFavoritesStore` for favorite toggling
3. **Data fetching**:
   - `useEffect` to fetch products via `api.get('/products', { params: { search: debouncedSearch || undefined, category: activeCategory !== 'all' ? activeCategory : undefined } })`
   - `useRealtimeProducts({ onUpdate: refetchProducts })` to auto-refresh on changes
4. **Layout** (inside `<IonPage>` + `<IonContent>`):
   - `<AppHeader title="MutyaGlow" />` at the top (from 02-01)
   - `<IonSearchbar placeholder="Search products..." value={searchQuery} onIonInput={...} className="font-body" />`
   - `<CategoryFilter activeCategory={activeCategory} onSelect={setActiveCategory} />` (see below)
   - If `loading`: render `<ProductSkeleton />` grid (3 rows × 2 cols)
   - If no products: render empty state `<div className="text-center py-12 text-outline">No products found</div>`
   - Product grid: `<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 px-margin-mobile md:px-margin-desktop pb-24">`
   - Each product: `<ProductCard key={p.id} product={p} isFavorite={favoriteIds.includes(p.id)} onToggleFavorite={toggleFavorite} onAddToCart={handleAddToCart} />`
5. **`handleAddToCart`**: Call `api.get('/products/${product.id}/stock')`, check if stock > 0, then call `useCartStore.getState().addItem(product, 1)` and show success toast. If stock = 0, show error toast "Insufficient stock". If error, show error toast.
6. Create `src/components/CategoryFilter.tsx`:
   - Props: `{ activeCategory: string; onSelect: (slug: string) => void }`
   - Render a horizontal scrollable row: `flex overflow-x-auto gap-2 px-margin-mobile md:px-margin-desktop py-2`
   - Hardcoded categories: `['all', 'skincare', 'makeup', 'haircare', 'bodycare', 'fragrances', 'nailcare', 'tools']`
   - Each category is an `<IonChip>`: active = `bg-primary text-on-primary`, inactive = `bg-surface-container text-on-surface-variant`
   - Display names: All, Skincare, Makeup, Haircare, Bodycare, Fragrances, Nailcare, Tools
7. Create `src/components/ProductSkeleton.tsx`:
   - Render 6 skeleton cards matching the ProductCard layout
   - Use `<IonSkeletonText animated />` for image, title, and price areas
</action>

<acceptance_criteria>
- `HomePage.tsx` uses `grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4` for product grid
- `IonSearchbar` is present with debounce (300ms)
- `CategoryFilter` renders 8 category chips in a horizontal scroll
- Products are fetched via `api.get('/products', { params })` with search and category filters
- `useRealtimeProducts` hook is called for auto-refresh
- `handleAddToCart` checks stock before adding to cart
- Empty state and loading skeleton states are rendered
- Uses `AppHeader` component from 02-01
</acceptance_criteria>

### T03: Categories Tab + Product Detail Page

**Type:** code
**Context:** `src/pages/tabs/CategoriesPage.tsx`, `src/pages/ProductDetailPage.tsx`

<read_first>
- src/pages/TabsLayout.tsx
- src/app/routes.tsx
</read_first>

<action>
1. Build `src/pages/tabs/CategoriesPage.tsx`:
   - Display the 7 product categories as a grid of cards
   - Each category card has an icon or emoji, display name, and product count
   - On tap, navigate to `/tabs/home?category={slug}` with the category pre-selected
   - Use `<IonGrid>` with 2 columns on mobile, 3 on tablet for the layout
   - Style category cards with `bg-surface-container rounded-lg p-6 text-center hover:shadow-luxe transition-shadow cursor-pointer`
2. Build `src/pages/ProductDetailPage.tsx`:
   - Route: `/product/:id` (outside tabs, wrapped in `<ProtectedRoute>`)
   - Fetch single product via `api.get('/products/${id}')`
   - Show full product details: large image, name, category, price, description, tags, favorite count
   - Add-to-Cart button with quantity selector (+/- controls, min 1)
   - Favorite toggle button
   - Back button using `<IonBackButton>`
   - Uses `AppHeader` with `backButton` prop
3. Add the product detail route to `src/app/routes.tsx`:
   - `<ProtectedRoute path="/product/:id" component={ProductDetailPage} />`
   - Place AFTER the tabs route, as a top-level route
4. Make `ProductCard` navigate to `/product/${product.id}` on image/name click.
</action>

<acceptance_criteria>
- `CategoriesPage.tsx` renders 7 category cards in a grid
- Category cards navigate to `/tabs/home?category={slug}` on tap
- `ProductDetailPage.tsx` fetches product by ID from URL params
- Product detail shows large image, name, category, price, description, tags, favorite count
- Add-to-Cart button with quantity selector is present
- Route `/product/:id` is registered in `routes.tsx` wrapped in `<ProtectedRoute>`
- `ProductCard` image/name click navigates to `/product/${product.id}`
</acceptance_criteria>

---

## Plan 02-04: Favorites Frontend + UI Polish

**Goal:** Complete the favorites feature with heart toggle, aggregate count, favorites list, and ensure the Minimalist Luxe design system is consistently applied across all Phase 2 views.
**Requirements:** FAV-01, FAV-02, FAV-03, FAV-04, UI-01, UI-02, UI-05
**Wave:** 3
**Depends On:** 02-03
**Autonomous:** true
**Cross-Phase Note:** P3-02 (Cart Frontend) can run in parallel with this plan

### T01: Favorites Integration on HomeTab + ProductDetail

**Type:** code
**Context:** `src/pages/tabs/HomePage.tsx`, `src/pages/ProductDetailPage.tsx`, `src/stores/useFavoritesStore.ts`

<read_first>
- src/pages/tabs/HomePage.tsx
- src/pages/ProductDetailPage.tsx
- src/stores/useFavoritesStore.ts
- src/components/ProductCard.tsx
</read_first>

<action>
1. In `HomePage.tsx`:
   - On mount, call `useFavoritesStore.getState().fetchFavorites()`
   - Pass `isFavorite={favoriteIds.includes(p.id)}` and `onToggleFavorite={handleToggleFavorite}` to each `ProductCard`
   - Implement `handleToggleFavorite`: call `useFavoritesStore.getState().toggleFavorite(p.id)` (optimistic update)
2. In `ProductDetailPage.tsx`:
   - Display favorite state from `useFavoritesStore`
   - Show a "heart" button with count: `<Heart /> {formatCount(product.favorite_count)}` — filled if favorited, outlined if not
   - On click, call `toggleFavorite(product.id)`
</action>

<acceptance_criteria>
- `HomePage.tsx` calls `fetchFavorites()` on mount
- `ProductCard` receives `isFavorite` and `onToggleFavorite` from parent
- Favorite toggle is optimistic (UI updates before API call completes)
- `ProductDetailPage` shows favorite count and toggle button
- Failed toggle reverts the optimistic state (error handling in `toggleFavorite`)
</acceptance_criteria>

### T02: Favorites Tab (Wishlist Page)

**Type:** code
**Context:** `src/pages/tabs/WishlistPage.tsx`

<read_first>
- src/pages/tabs/HomePage.tsx
- src/stores/useFavoritesStore.ts
- src/components/ProductCard.tsx
</read_first>

<action>
1. Replace `src/pages/tabs/WishlistPage.tsx` with a favorites list view:
   - Fetch favorited products via `api.get('/favorites/products')`
   - If no favorites: render empty state centered: `IonIcon icon={Heart}` (outlined, large) + "You haven't favorited any products yet" + "Browse Products" button linking to `/tabs/home`
   - If favorites exist: render in the same grid layout as HomeTab (`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 px-margin-mobile md:px-margin-desktop`)
   - Each product uses `<ProductCard>` with `isFavorite={true}` and `onToggleFavorite={handleToggle}`
   - When unfavoriting, remove the product from the list immediately (optimistic)
2. Use `<AppHeader title="Wishlist" />` at the top.
</action>

<acceptance_criteria>
- `WishlistPage.tsx` fetches favorited products from `GET /favorites/products`
- Renders products using `<ProductCard>` in the same grid layout as HomeTab
- Empty state shows "You haven't favorited any products yet" with browse button
- Unfavoriting a product removes it from the list immediately (optimistic)
- Uses `AppHeader` component
</acceptance_criteria>

### T03: UI Consistency Verification

**Type:** code
**Context:** All Phase 2 components

<read_first>
- DESIGN_SYSTEM.md
- ui-kit.html
- src/theme/tailwind.css
- src/theme/variables.css
</read_first>

<action>
1. Verify all Phase 2 components use CSS variables from `variables.css` and Tailwind classes from `tailwind.css` — no hardcoded colors or font stacks.
2. Check responsive breakpoints: HomeTab, CategoriesPage, ProductDetailPage, WishlistPage all render correctly at 375px (mobile) and 768px+ (tablet).
3. Verify bottom navigation matches DESIGN_SYSTEM.md: active tab uses `color-primary`, inactive uses `text-outline`, frosted glass toolbar background.
4. Ensure all `<IonButton>` variants use Minimalist Luxe styling: primary = `bg-primary text-on-primary rounded-soft`, secondary = ghost with `border-primary text-primary`.
5. Verify product cards match ui-kit.html visual reference: soft shadow, no visible border, Rosemary Gold accents.
6. Fix any deviations found in steps 1-5.
</action>

<acceptance_criteria>
- No hardcoded hex colors in Phase 2 component files (only CSS variables or Tailwind classes)
- No hardcoded font-family strings in Phase 2 component files
- All `<IonButton>` uses theme variables (no inline style overrides)
- HomeTab, CategoriesPage, WishlistPage render at 375px and 768px+ without overflow
- Bottom nav matches design system (verified visually)
</acceptance_criteria>

---

<threat_model>
- **Insecure Direct Object Reference (IDOR)**: `favorites` API uses `req.user.id` from `authMiddleware` for all operations, never from request body. RLS enforces this at DB level.
- **Race conditions**: The `favorite_count` trigger uses atomic increment (`favorite_count = favorite_count + 1`) preventing race conditions during concurrent toggles.
- **Unauthenticated access**: Favorites routes are protected by `authMiddleware`. Product routes are public (read-only).
- **XSS in search**: Search parameter is passed through Supabase parameterized query (ilike), not string concatenation.
</threat_model>