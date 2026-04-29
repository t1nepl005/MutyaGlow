# Phase 2: Product Catalog & Favorites - Context

**Gathered:** 2026-04-28
**Status:** Ready for planning
**Source:** PRD Express Path (ROADMAP.md and REQUIREMENTS.md)

<domain>
## Phase Boundary

Users can browse, search, filter, and favorite products from a curated beauty catalog. Product cards display image, name, price, category, tags, and favorite heart.

</domain>

<decisions>
## Implementation Decisions

### Product Catalog
- [PROD-01] Browse products grouped by 7 categories
- [PROD-02] Filter products by category
- [PROD-03] Search products by name, instant results
- [PROD-04] Products display name, price (₱), image, category, and tags
- [PROD-05] Product tags show "New", "Best Seller", "Sale" labels
- [PROD-06] Product data is fetched dynamically from Express API
- [PROD-07] Product list updates in realtime when admin changes stock/price/availability

### Favorites
- [FAV-01] Toggle favorite (heart) on any product
- [FAV-02] Aggregate favorite count shown on product card
- [FAV-03] Dedicated favorites list view
- [FAV-04] Favorite state persists across sessions (server-side)

### UI & Styling
- [UI-01] Minimalist Luxe design system (Noto Serif + Manrope, Rosemary Gold + Deep Magenta)
- [UI-02] Responsive layout (mobile 375px, tablet 768px+)
- [UI-03] Product cards design matching UI-kit
- [UI-04] Bottom navigation: Home, Categories, Cart, Wishlist, Account
- [UI-05] Ionic components using variables from DESIGN_SYSTEM.md

### the agent's Discretion
- Component architecture for product cards and lists
- Infinite scroll vs pagination (suggest infinite scroll for modern mobile feel)
- State management for search and filter (Zustand or URL params)
- Loading skeletons for product lists
- Debounce timing for search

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

- Realtime updates: use Supabase Realtime for PROD-07
- Favorite state persistence: store in Supabase table `favorites`
- Product cards must show aggregate count: e.g., "1.2k people love this"
</specifics>

<deferred>
## Deferred Ideas

- Anonymous users seeing favorite counts but requiring login (FAV-05) is deferred to v2
- Product sorting (price, popularity, newest) (PROD-08) is deferred to v2
</deferred>

---

*Phase: 02-product-catalog*
*Context gathered: 2026-04-28 via PRD Express Path*
