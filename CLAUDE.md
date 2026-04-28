# MutyaGlow — Project Guide

## What This Is

MutyaGlow is a beauty e-commerce hybrid mobile app (Ionic + React + Express + Supabase) for browsing, favoriting, wishlisting, and purchasing skincare, makeup, haircare, bodycare, fragrance, nailcare, and tool/accessory products. Filipino-first payment options (COD + Xendit sandbox).

## Stack

- **Frontend:** Ionic 8 + React 19 + TypeScript + Tailwind CSS
- **Mobile:** Capacitor 7 (Camera, Geolocation, Haptics, Toast)
- **Backend:** Express 5 (Node.js ESM) on Render
- **Database:** Supabase PostgreSQL (Auth + Realtime + RLS)
- **State:** Zustand (persist middleware for cart)
- **Routing:** React Router v5.3.4 (**NOT v6/v7** — Ionic 8 requires v5)
- **Images:** Cloudinary CDN
- **Payments:** Xendit sandbox + COD
- **Icons:** Lucide React

## CRITICAL Constraints

- **React Router v5 ONLY.** `@ionic/react-router@8` hard-depends on `react-router@^5.0.1`. Using v6/v7 causes runtime navigation failures.
- **Prices in centavos.** Integer only. Display: `₱${(cents/100).toFixed(2)}`
- **Xendit sandbox.** Payment Request API, not Invoice API. Verify webhook signatures.
- **Free-tier only.** Render free, Supabase free, Cloudinary free, Xendit sandbox.

## GSD Workflow

This project uses Get Shit Done (GSD) for phased execution.

| Command | Purpose |
|---------|---------|
| `/gsd-do` | Smart dispatch to any GSD command |
| `/gsd-plan-phase N` | Create plans for phase N |
| `/gsd-execute-phase N` | Execute phase N plans |
| `/gsd-progress` | Check current status |
| `/gsd-resume-work` | Resume from last session |

## Design System

See `DESIGN_SYSTEM.md` for Minimalist Luxe tokens:
- Primary: Rosemary Gold (#755848)
- Secondary: Deep Magenta (#a2375e)
- Background: Soft Alabaster (#fff8f5)
- Fonts: Noto Serif (headlines) + Manrope (body)
- Rounded: Soft (0.25rem default)

## Architecture

See `.planning/ROADMAP.md` for 7-phase plan and `.planning/REQUIREMENTS.md` for 45 requirements.