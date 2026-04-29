# Roadmap: MutyaGlow

## Overview

MutyaGlow ships in 7 phases: starting with auth and database foundation, building the browsable product catalog with favorites, adding the complete cart-to-COD checkout flow, integrating Xendit e-wallet payments, enabling wishlist sharing and address management, building the admin panel for product and order management, and finishing with native Capacitor features and polish. Each phase delivers a coherent, verifiable capability that compounds toward the full shop-to-checkout experience.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Auth & Foundation** - Supabase Auth, profile, DB schema, seed data
- [x] **Phase 2: Product Catalog & Favorites** - Browsable catalog, category filtering, search, favorites with counts
- [x] **Phase 3: Cart & Checkout (COD)** - Cart management, checkout with address selection, COD payment
- [ ] **Phase 4: Xendit Payments** - E-wallet payment integration, webhook confirmation, signature verification
- [ ] **Phase 5: Wishlists, Sharing & Account** - Named wishlists, shareable links, address book, order history
- [ ] **Phase 6: Admin Panel** - Product CRUD, image upload, order management, seed trigger
- [ ] **Phase 7: Haptics & Toast Feedback** - Native haptic feedback and toast notifications for all user actions

## Phase Details

### Phase 1: Auth & Foundation
**Goal**: Users can create accounts, log in, and persist sessions; the database is seeded with all product data
**Depends on**: Nothing (first phase)
**Requirements**: AUTH-01, AUTH-02, AUTH-03, AUTH-04, AUTH-05, PROF-01, SEED-01, SEED-02, SEED-03
**Success Criteria** (what must be TRUE):
  1. User can sign up with email and password and is automatically logged in
  2. User can log out from any page and is redirected to the login screen
  3. User stays logged in across browser sessions (refresh, new tab)
  4. Unauthenticated users are redirected to login when visiting protected routes
  5. All 7 categories and ~30 products are visible in the database after seed runs
**Plans**: 3 plans

Plans:
- [x] 01-01-PLAN — Project scaffolding: Ionic + React + Express + Capacitor setup, React Router v5 pinned, Tailwind CSS with Minimalist Luxe tokens, app shell with routing and services
- [x] 01-02-PLAN — Supabase Auth integration: signup, login, logout, session persistence, protected routes, admin flag, profile edit
- [x] 01-03-PLAN — Database schema & seed: all 11 tables with RLS, profiles auto-creation trigger, idempotent seed with 7 categories and ~30 products

### Phase 2: Product Catalog & Favorites
**Goal**: Users can browse, search, filter, and favorite products from a curated beauty catalog
**Depends on**: Phase 1
**Requirements**: PROD-01, PROD-02, PROD-03, PROD-04, PROD-05, PROD-06, PROD-07, FAV-01, FAV-02, FAV-03, FAV-04, UI-01, UI-02, UI-03, UI-04, UI-05
**Success Criteria** (what must be TRUE):
  1. User can browse products grouped by 7 categories and filter by category
  2. User can search products by name and see results instantly
  3. Product cards display image, name, price in pesos, category, tags (New/Best Seller/Sale), and favorite heart
  4. User can toggle favorite on any product and see aggregate count ("1.2k people love this")
  5. Favorited products persist across sessions and appear in a dedicated favorites list
  6. App follows Minimalist Luxe design system with responsive mobile/tablet layout and bottom navigation
**Plans**: TBD
**UI hint**: yes

Plans:
- [x] 02-01: UI Foundation & Utilities (design tokens, responsive layout, bottom nav, AppHeader, utility functions)
- [x] 02-02: Backend Routes & State Stores (product API, favorites API, Zustand stores, realtime hook, favorites migration)
- [x] 02-03: Product Catalog Frontend (ProductCard with Add-to-Cart, HomeTab, CategoryFilter, SearchBar, CategoriesPage, ProductDetailPage)
- [x] 02-04: Favorites Frontend + UI Polish (heart toggle, WishlistPage, UI consistency verification)

### Phase 3: Cart & Checkout (COD)
**Goal**: Users can add products to cart, manage quantities, and complete a Cash on Delivery order
**Depends on**: Phase 2
**Requirements**: CART-01, CART-02, CART-03, CART-04, CART-05, CART-07, CHK-01, CHK-02, CHK-03, CHK-04, CHK-05, CHK-06, ADDR-05
**Success Criteria** (what must be TRUE):
  1. User can add products to cart with quantity and see subtotal and item count
  2. User can update quantity or remove items in cart; cart persists across page refreshes
  3. Server validates stock before adding to cart (prevents overselling)
  4. User can select a saved delivery address and delivery service during checkout
  5. User sees order summary with items, subtotal, delivery fee, and total before placing order
  6. User can place a COD order, stock is deducted atomically, and sees order confirmation page
**Plans**: TBD
**UI hint**: yes

Plans:
- [x] 03-01: Backend Checkout + Migrations (Postgres RPC, delivery services seed, Express checkout/address/order routes)
- [x] 03-02: Cart Frontend (Zustand cart store, CartPage, quantity controls, cart badge on TabsLayout)
- [x] 03-03: Checkout Flow & COD (address selection, delivery service, order summary, Place Order button, confirmation page)

### Phase 4: Xendit Payments
**Goal**: Users can pay with Filipino e-wallets (GCash, Maya, GrabPay, ShopeePay) via Xendit
**Depends on**: Phase 3
**Requirements**: XND-01, XND-02, XND-03, XND-04, XND-05
**Success Criteria** (what must be TRUE):
  1. User can select Xendit e-wallet payment (GCash, Maya, GrabPay, ShopeePay) at checkout
  2. Checkout creates a Xendit Payment Request and redirects user to the Xendit payment page
  3. After payment, Xendit webhook confirms payment and updates the order status to paid
  4. Webhook verifies Xendit callback signature to reject unauthenticated payment confirmations
**Plans**: 2 plans

Plans:
- [ ] 04-01-PLAN: Xendit service, checkout integration & redirect flow (xendit-node SDK, PaymentMethodPicker, PaymentReturnPage, place_order_ewallet RPC)
- [ ] 04-02-PLAN: Webhook handler, order status updates & confirmation page (x-callback-token verification, order status transitions, OrderConfirmationPage e-wallet states)

### Phase 5: Wishlists, Sharing & Account
**Goal**: Users can create and share wishlists, manage delivery addresses, and view order history
**Depends on**: Phase 3
**Requirements**: WISH-01, WISH-02, WISH-03, WISH-04, WISH-05, WISH-06, PROF-01, PROF-02, PROF-03, PROF-04, ADDR-01, ADDR-02, ADDR-03, ADDR-04
**Success Criteria** (what must be TRUE):
  1. User can create named wishlists, add/remove products, rename, and delete them
  2. User can share a wishlist via public link and anyone with the link can view it without logging in
  3. Recipient of a shared wishlist can add items to their cart or save to their own wishlist
  4. User can add, edit, delete, and set default delivery addresses
  5. User can view order history with status tracking and see order details (items, totals, address, payment)
  6. User can upload an avatar image via camera or file picker
**Plans**: 3 plans in 1 wave
**UI hint**: yes

Plans:
- [ ] 05-01: Wishlists (CRUD wishlists, items, public share_token, BOLA protection, action sheet, Zustand store, 8 API routes)
- [ ] 05-02: Address book (extract from checkout, full CRUD, PH validation, default logic, shared Zustand store, AddressBookPage)
- [ ] 05-03: Account pages (avatar upload via Capacitor Camera + Supabase Storage, order history/details, status timeline, account hub restructure)

### Phase 6: Admin Panel
**Goal**: Admin users can manage products and orders through a dedicated admin interface
**Depends on**: Phase 2
**Requirements**: ADM-01, ADM-02, ADM-03, ADM-04, ADM-05, ADM-06, ADM-07, ADM-08
**Success Criteria** (what must be TRUE):
  1. Admin can create new products with name, price, description, category, tags, and image
  2. Admin can edit existing products and soft-delete (hide) them
  3. Admin can upload product images via Cloudinary with Camera plugin support
  4. Admin can view all orders with status filter and update order status through the pipeline
  5. Admin can view payment details (method, Xendit invoice ID, status) per order
  6. Admin can trigger product seed to populate all 30 products
**Plans**: 3 plans in 2 waves
**UI hint**: yes

Plans:
- [ ] 06-01: Admin infrastructure & dashboard (Express type augmentation, adminAuth middleware, AdminRoute, AdminLayout, Cloudinary service, price utilities, shared admin types and API client)
- [ ] 06-02: Admin product management (Zod validation, product CRUD, image upload, seed trigger, AdminProductsPage, AdminProductFormPage with Camera)
- [ ] 06-03: Admin order management (status transition validation, order listing with pagination, order details with timeline, payment display, AdminOrdersPage, AdminOrderDetailsPage)

### Phase 7: Haptics & Toast Feedback
**Goal**: All meaningful user actions produce tactile haptic feedback on native devices and consistent toast notifications via a unified `useFeedback` hook
**Depends on**: Phase 3
**Requirements**: NAT-03, NAT-04, CART-06
**Success Criteria** (what must be TRUE):
  1. Cart actions (add, remove) trigger haptic feedback on native devices
  2. Status notifications appear as native Toast on mobile, Ionic Toast on web
  3. All `useIonToast` calls are replaced by the unified `useFeedback` hook
  4. CartPage has toast + haptic feedback for remove and quantity changes
**Plans**: 1 plan

Plans:
- [ ] 07-01: Unified haptic + toast feedback system (useHaptics, useFeedback, wire into all pages) — [PLAN](phases/07-native-features-polish/07-01-PLAN.md)

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6 → 7

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Auth & Foundation | 3/3 | Complete | 2026-04-29 |
| 2. Product Catalog & Favorites | 4/4 | Complete | 2026-04-29 |
| 3. Cart & Checkout (COD) | 3/3 | Complete | 2026-04-29 |
| 4. Xendit Payments | 0/2 | Not started | - |
| 5. Wishlists, Sharing & Account | 0/3 | Not started | - |
| 6. Admin Panel | 0/3 | Not started | - |
| 7. Haptics & Toast Feedback | 0/1 | Not started | - |