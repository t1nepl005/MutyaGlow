---
phase: 01-auth-foundation
plan: "01-03"
subsystem: database
tags: [supabase, migration, seed, rls, indexes, triggers]
dependency_graph:
  requires: []
  provides: [profiles-table, categories-table, products-table, delivery_services-table, cart_items-table, orders-table, favorites-table, wishlists-table, wishlist_items-table, addresses-table, payments-table, rls-policies, handle_new_user-trigger, seed-data]
  affects: [01-02-auth-integration]
tech_stack:
  added: [supabase-migrations, sql]
  patterns: [integer-centavos-pricing, uuid-pks, rls-data-isolation, trigger-auto-profile]
key_files:
  created:
    - supabase/migrations/00001_initial_schema.sql
    - supabase/seed.sql
  modified: []
decisions:
  - Fixed table creation order (orders before payments) to satisfy FK dependency
  - Used deterministic UUIDs for categories and delivery services, gen_random_uuid() for products
  - Products reference categories via category_slug TEXT field, not FK to categories.id
metrics:
  duration: 2m
  completed: 2026-04-29
  tasks: 2
  files: 2
---

# Phase 1 Plan 01-03: Database Schema & Seed Summary

Complete Supabase database schema with all 11 project tables, RLS policies, indexes, triggers, and idempotent seed data with 7 categories, 32 products, and 3 delivery services.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| T01 | Full Supabase Migration with All Tables + RLS + Indexes | feaf674 | supabase/migrations/00001_initial_schema.sql |
| T02 | Seed Script with Categories and Products | 5e61b7c | supabase/seed.sql |

## Key Outcomes

### T01: Initial Schema Migration

Created `supabase/migrations/00001_initial_schema.sql` containing:

- **11 tables** in correct FK dependency order: profiles, categories, products, delivery_services, addresses, orders, payments, cart_items, favorites, wishlists, wishlist_items
- **2 trigger functions**: `handle_new_user()` (SECURITY DEFINER, auto-creates profile on signup) and `update_updated_at()` (auto-updates timestamp on profile/wishlist updates)
- **Deferred FK** from `orders.payment_id` to `payments(id)` added via ALTER TABLE after both tables exist
- **11 RLS enable** statements (one per table)
- **19 RLS policies**: public read for products/categories/delivery_services, public read for shared wishlists, owner-only CRUD for cart_items/favorites/wishlists/wishlist_items/addresses, owner read/insert for orders, owner read for payments
- **Indexes**: category_slug, available, product name (unique), user_id fields, order status, payment xendit_external_id, wishlist share_token, wishlist_id

### T02: Seed Script

Created `supabase/seed.sql` containing:

- **7 categories**: skincare, makeup, haircare, bodycare, fragrances, nailcare, tools-accessories (deterministic UUIDs, ON CONFLICT slug DO NOTHING)
- **32 products** with PH-market centavos pricing and placeholder Cloudinary URLs across all 7 categories
- **3 delivery services**: Metro Manila Express (P99), Provincial Standard (P149), Express Provincial (P199)
- Transaction-wrapped (BEGIN/COMMIT) for atomicity
- All INSERTs use ON CONFLICT DO NOTHING for idempotency
- Categories seeded before products (P12 pitfall guard)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed table creation order for orders/payments FK dependency**
- **Found during:** T01 implementation
- **Issue:** The plan stated creation order as "addresses -> payments -> orders", but `payments.order_id` has a FK to `orders(id)`, so creating payments before orders would cause a migration failure.
- **Fix:** Swapped to "addresses -> orders -> payments" to satisfy the FK dependency. The deferred FK from orders.payment_id to payments(id) is added via ALTER TABLE after both tables exist, as the plan intended.
- **Files modified:** supabase/migrations/00001_initial_schema.sql
- **Commit:** feaf674

## Known Stubs

| Stub | File | Description | Resolution |
|------|------|-------------|------------|
| Placeholder images | supabase/seed.sql | All product/delivery service images use `https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-*.jpg` | Phase 6 will replace with real Cloudinary uploads |

## Threat Flags

No new threat surfaces beyond those documented in the plan's threat model. The `SECURITY DEFINER` on `handle_new_user()` is standard Supabase practice for auth triggers.

## Self-Check: PASSED

- [x] supabase/migrations/00001_initial_schema.sql exists (310 lines)
- [x] supabase/seed.sql exists (99 lines)
- [x] Commit feaf674 exists in git log
- [x] Commit 5e61b7c exists in git log
- [x] No accidental file deletions in commits