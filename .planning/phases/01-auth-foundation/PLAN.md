# Phase 1: Auth & Foundation — Execution Plans

**Phase:** 01-auth-foundation
**Created:** 2026-04-28

---

## Multi-Source Coverage Audit

| Source | Items | Covered By | Status |
|--------|-------|------------|--------|
| GOAL | Users can create accounts, log in, persist sessions; DB seeded | 01-02 (auth), 01-03 (seed) | Covered |
| REQ AUTH-01 | Sign up with email/password via Supabase Auth | 01-02 T02 | Covered |
| REQ AUTH-02 | Login and stay logged in across sessions | 01-02 T01 | Covered |
| REQ AUTH-03 | Log out from any page | 01-02 T02 | Covered |
| REQ AUTH-04 | Admin identified via is_admin flag | 01-02 T01 + 01-03 T01 | Covered |
| REQ AUTH-05 | Protected routes redirect to login | 01-02 T02 | Covered |
| REQ PROF-01 | View/edit display name, phone number | 01-02 T03 | Covered |
| REQ SEED-01 | DB seeded with 7 categories + ~30 products | 01-03 T02 | Covered |
| REQ SEED-02 | Seed script is idempotent (ON CONFLICT DO NOTHING) | 01-03 T02 | Covered |
| REQ SEED-03 | Products use placeholder images | 01-03 T02 | Covered |
| RESEARCH P1 | React Router v5.3.4 ONLY | 01-01 T01 | Covered |
| RESEARCH P7 | Zustand stores, not component state | 01-02 T01 | Covered |
| RESEARCH P12 | Seed categories before products | 01-03 T02 | Covered |
| CONTEXT D-01 | React Router v5.3.4 pinned | 01-01 T01 | Covered |
| CONTEXT D-02 | Supabase Auth email/password | 01-02 T01 | Covered |
| CONTEXT D-03 | Zustand for state | 01-02 T01 | Covered |
| CONTEXT D-04 | UUID PKs | 01-03 T01 | Covered |
| CONTEXT D-05 | Integer centavos | 01-01 T03, 01-03 T02 | Covered |
| CONTEXT D-06 | Express 5 backend | 01-01 T01 | Covered |
| CONTEXT D-07 | seed.sql for catalog data | 01-03 T02 | Covered |

No unplanned items found.

---

## Wave Structure

| Wave | Plans | Can Run In Parallel |
|------|-------|---------------------|
| 1 | 01-01, 01-03 | Yes (no file overlap) |
| 2 | 01-02 | No (depends on 01-01 + 01-03) |

---

## Plan 01-01: Project Scaffolding

**Goal:** Ionic React + Express + Capacitor project fully initialized with pinned React Router v5, Tailwind configured with Minimalist Luxe design tokens, app shell with routing and service layer ready for auth integration.

**Requirements:** (infrastructure — enables AUTH-01 through AUTH-05, PROF-01, SEED-01 through SEED-03)

**Wave:** 1
**Depends On:** Nothing
**Autonomous:** true

### T01: Initialize Ionic React + Express + Capacitor Project

**Type:** config
**Context:** `package.json`, `capacitor.config.ts`, `server/package.json`, `server/index.ts`, `server/config.ts`, `vite.config.ts`, `tsconfig.json`, `environments/environment.ts`, `environments/environment.prod.ts`, `.env`

**Action:**

1. Create the Ionic React project using the blank starter. Then **immediately** pin React Router versions — this is the P1 pitfall guard:
   ```
   npm install react-router@5.3.4 react-router-dom@5.3.4
   ```
   Do NOT allow any other version of react-router or react-router-dom. Add an `overrides` field in package.json to force v5.3.4:
   ```json
   "overrides": {
     "react-router": "5.3.4",
     "react-router-dom": "5.3.4"
   }
   ```
   Verify after install that `npm ls react-router` shows exactly 5.3.4 and no v6/v7 anywhere.

2. Install all frontend dependencies:
   - `@ionic/react@8 @ionic/react-router@8`
   - `zustand`
   - `@supabase/supabase-js`
   - `axios`
   - `lucide-react`
   - `tailwindcss @tailwindcss/vite` (Tailwind CSS v4 uses Vite plugin, not PostCSS)

3. Initialize Capacitor 7:
   ```
   npm install @capacitor/core@7 @capacitor/cli@7
   npx cap init MutyaGlow com.mutyaglow.app --web-dir dist
   npm install @capacitor/android@7
   npm install @capacitor/camera@7 @capacitor/geolocation@7 @capacitor/toast@7 @capacitor/haptics@7
   ```
   Add `"type": "module"` to package.json if not present (Capacitor 7 expects ESM-compatible config).

4. Create Express 5 backend scaffold in `server/`:
   - `server/package.json` with `"type": "module"` and scripts: `"dev": "tsx watch index.ts"`, `"build": "tsc"`, `"start": "node dist/index.js"`
   - `server/index.ts`: Express 5 app with CORS, JSON body parser, health check endpoint (`GET /health`), placeholder routes import
   - `server/config.ts`: Export `PORT`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_KEY`, `NODE_ENV` from `process.env` with defaults
   - Install: `express@5 cors dotenv`, dev: `typescript @types/express @types/cors @types/node tsx`

5. Create environment config files:
   - `src/environments/environment.ts`: `{ supabaseUrl: '', supabaseAnonKey: '', apiUrl: 'http://localhost:3000' }`
   - `src/environments/environment.prod.ts`: Same shape with production values
   - `.env` at project root: `SUPABASE_URL=`, `SUPABASE_ANON_KEY=`, `SUPABASE_SERVICE_KEY=`
   - `server/.env`: Same Supabase vars + `PORT=3000`

6. Configure `vite.config.ts` with:
   - React plugin
   - Tailwind CSS v4 Vite plugin (`@tailwindcss/vite`)
   - Server proxy for `/api` to `http://localhost:3000` (avoid CORS in dev)

**Pitfall Guard (P1):** After all installs, run `npm ls react-router react-router-dom` and confirm ONLY 5.3.4 appears. If v6/v7 appears as a transitive dep, add it to overrides. This is the single most critical version constraint in the project.

**Verify:**
- `npm run dev` starts the Vite dev server without errors
- `cd server && npm run dev` starts Express on port 3000 without errors
- `curl http://localhost:3000/health` returns 200
- `npm ls react-router` shows 5.3.4 with no other versions
- `npx cap ls` shows Capacitor 7 and android platform

**Done:** Vite dev server starts, Express health endpoint responds, React Router is exactly v5.3.4, Capacitor 7 initialized with Android platform and all 4 plugins.

---

### T02: Configure Tailwind CSS 4 + Ionic Theme + Minimalist Luxe Design Tokens

**Type:** config
**Context:** `src/app.css` (Tailwind entry), `src/theme/variables.css`, `index.html`

**Action:**

1. Set up Tailwind CSS v4. Import Tailwind in the main CSS file:
   ```css
   @import "tailwindcss";
   ```
   Tailwind v4 uses CSS-first configuration. Define all custom tokens using `@theme` directive in the same file:

   ```css
   @import "tailwindcss";

   @theme {
     /* Colors — Minimalist Luxe */
     --color-primary: #755848;
     --color-primary-container: #d4af9c;
     --color-on-primary: #ffffff;
     --color-on-primary-container: #5c4233;
     --color-secondary: #a2375e;
     --color-secondary-container: #ff80a7;
     --color-on-secondary: #ffffff;
     --color-on-secondary-container: #77133d;
     --color-surface: #fff8f5;
     --color-surface-dim: #e1d8d4;
     --color-surface-container: #f5ece7;
     --color-surface-container-low: #fbf2ed;
     --color-surface-container-high: #efe6e2;
     --color-surface-container-highest: #e9e1dc;
     --color-on-surface: #1e1b18;
     --color-on-surface-variant: #4f443f;
     --color-outline: #82746e;
     --color-outline-variant: #d3c3bc;
     --color-error: #ba1a1a;
     --color-on-error: #ffffff;
     --color-error-container: #ffdad6;
     --color-inverse-surface: #34302c;
     --color-inverse-on-surface: #f8efea;
     --color-inverse-primary: #e5bfab;

     /* Typography */
     --font-serif: 'Noto Serif', Georgia, serif;
     --font-sans: 'Manrope', system-ui, sans-serif;

     /* Radii */
     --radius-sm: 0.125rem;
     --radius-DEFAULT: 0.25rem;
     --radius-md: 0.375rem;
     --radius-lg: 0.5rem;
     --radius-xl: 0.75rem;
     --radius-full: 9999px;

     /* Spacing — 8px base */
     --spacing-container-max: 1280px;
     --spacing-margin-desktop: 80px;
     --spacing-margin-mobile: 20px;
   }
   ```

2. Override Ionic CSS variables in `src/theme/variables.css` to match the Minimalist Luxe palette. Key overrides:
   ```css
   :root {
     --ion-color-primary: #755848;
     --ion-color-primary-rgb: 117,88,72;
     --ion-color-primary-contrast: #ffffff;
     --ion-color-primary-shade: #654c3e;
     --ion-color-primary-tint: #836959;

     --ion-color-secondary: #a2375e;
     --ion-color-secondary-rgb: 162,55,94;
     --ion-color-secondary-contrast: #ffffff;
     --ion-color-secondary-shade: #8e2f53;
     --ion-color-secondary-tint: #ab4b6e;

     --ion-background-color: #fff8f5;
     --ion-background-color-rgb: 255,248,245;

     --ion-text-color: #1e1b18;
     --ion-text-color-rgb: 30,27,24;

     --ion-toolbar-background: rgba(255, 248, 245, 0.85);
     --ion-toolbar-border-color: #d3c3bc;

     --ion-font-family: 'Manrope', system-ui, sans-serif;
   }
   ```

3. Add Google Fonts to `index.html` head:
   ```html
   <link rel="preconnect" href="https://fonts.googleapis.com">
   <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
   <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700&family=Noto+Serif:wght@300;400;500;600&display=swap" rel="stylesheet">
   ```

4. Create a price formatting utility in `src/utils/formatPrice.ts`:
   ```typescript
   export function formatPrice(cents: number): string {
     return `₱${(cents / 100).toFixed(2)}`;
   }
   ```
   This ensures all price display uses the integer-centavos convention (per D-05, P11).

**Pitfall Guard:** Tailwind v4 uses CSS-first config via `@theme`, NOT the old `tailwind.config.js` approach. Do NOT create a `tailwind.config.js` file. The `@tailwindcss/vite` plugin handles everything.

**Verify:**
- App renders with Soft Alabaster (#fff8f5) background
- Ionic buttons use Rosemary Gold (#755848) as primary color
- `formatPrice(19900)` returns "₱199.00"
- Tailwind utility classes like `text-primary`, `bg-surface`, `font-serif` work in components
- Noto Serif and Manrope fonts load correctly

**Done:** Tailwind v4 configured with all Minimalist Luxe tokens as CSS theme variables, Ionic CSS variables overridden to match brand palette, fonts loaded, price formatter created.

---

### T03: Create App Shell with Routing and Service Layer

**Type:** code
**Context:** `src/app/App.tsx`, `src/app/main.tsx`, `src/app/routes.tsx`, `src/services/supabase.ts`, `src/services/api.ts`, `src/stores/useAuthStore.ts`, `src/models/index.ts`, `src/pages/LoginPage.tsx`, `src/pages/RegisterPage.tsx`, `src/pages/TabsLayout.tsx`

**Action:**

1. Create `src/services/supabase.ts` — Supabase client initialization:
   ```typescript
   import { createClient } from '@supabase/supabase-js';
   import { environment } from '../environments/environment';

   export const supabase = createClient(
     environment.supabaseUrl,
     environment.supabaseAnonKey
   );
   ```
   Export as named export. All auth and data operations go through this single client instance.

2. Create `src/services/api.ts` — Axios instance with auth token interceptor:
   ```typescript
   import axios from 'axios';
   import { supabase } from './supabase';

   export const api = axios.create({
     baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
   });

   api.interceptors.request.use(async (config) => {
     const { data: { session } } = await supabase.auth.getSession();
     if (session?.access_token) {
       config.headers.Authorization = `Bearer ${session.access_token}`;
     }
     return config;
   });
   ```

3. Create TypeScript interfaces in `src/models/index.ts`:
   - `User` (id, email, display_name, phone, avatar_url, is_admin)
   - `Product` (id, name, price, description, image, category, category_slug, available, rating, stock, tags, favorite_count, created_at)
   - `Category` (id, slug, name, display_order, created_at)
   - `CartItem` (id, user_id, product_id, name, price, quantity, created_at)
   - `Order` (id, user_id, customer_info, items, subtotal, delivery_fee, total_amount, status, delivery_address_id, payment_method, payment_id, created_at)
   - `Address` (id, user_id, label, recipient_name, phone, street, barangay, city_municipality, province, postal_code, is_default, created_at)
   - `Wishlist` / `WishlistItem` / `Favorite` / `Payment` / `DeliveryService`
   - All price fields typed as `number` (integer centavos)

4. Create `src/stores/useAuthStore.ts` — Zustand auth store **skeleton** (full implementation in Plan 01-02):
   ```typescript
   import { create } from 'zustand';
   import type { User, Session } from '@supabase/supabase-js';

   interface AuthState {
     user: User | null;
     session: Session | null;
     isAdmin: boolean;
     loading: boolean;
     // Actions implemented in Plan 01-02
     setUser: (user: User | null) => void;
     setSession: (session: Session | null) => void;
     setAdmin: (isAdmin: boolean) => void;
     setLoading: (loading: boolean) => void;
   }

   export const useAuthStore = create<AuthState>()((set) => ({
     user: null,
     session: null,
     isAdmin: false,
     loading: true,
     setUser: (user) => set({ user }),
     setSession: (session) => set({ session }),
     setAdmin: (isAdmin) => set({ isAdmin }),
     setLoading: (loading) => set({ loading }),
   }));
   ```

5. Create `src/app/routes.tsx` with React Router **v5 syntax** (P1 guard — no v6/v7 APIs):
   ```tsx
   import React from 'react';
   import { Redirect, Route, Switch } from 'react-router-dom';
   import { IonReactRouter, IonRouterOutlet } from '@ionic/react-router';
   import LoginPage from '../pages/LoginPage';
   import RegisterPage from '../pages/RegisterPage';
   import TabsLayout from '../pages/TabsLayout';

   const Routes: React.FC = () => (
     <IonReactRouter>
       <IonRouterOutlet>
         <Route exact path="/login" component={LoginPage} />
         <Route exact path="/register" component={RegisterPage} />
         <Route path="/tabs" component={TabsLayout} />
         <Redirect exact from="/" to="/login" />
       </IonRouterOutlet>
     </IonReactRouter>
   );

   export default Routes;
   ```
   CRITICAL: Use `<Switch>`, `<Route component={}>`, `<Redirect>`, `useHistory()` — these are v5 APIs. Do NOT use `<Routes>`, `element={}`, `useNavigate()`, or data routers.

6. Create `src/app/App.tsx`:
   ```tsx
   import { IonApp } from '@ionic/react';
   import Routes from './routes';
   import '../app.css';

   const App: React.FC = () => (
     <IonApp>
       <Routes />
     </IonApp>
   );

   export default App;
   ```

7. Create placeholder pages:
   - `src/pages/LoginPage.tsx` — Minimal IonPage with "Login" heading (styled later in 01-02)
   - `src/pages/RegisterPage.tsx` — Minimal IonPage with "Register" heading
   - `src/pages/TabsLayout.tsx` — IonTabs with bottom nav (Home, Categories, Cart, Wishlist, Account) using IonTabBar + IonTabButton with Lucide icons (Home, Grid, ShoppingCart, Heart, User). Tab content pages can be minimal placeholder IonPages for now.

**Pitfall Guard (P1):** Every route component MUST use v5 syntax. Review all imports: `react-router-dom` imports must be `Switch`, `Route`, `Redirect`, `useHistory`, `useLocation`, `useParams` — never `Routes`, `useNavigate`, `createBrowserRouter`, `Outlet` (v6/v7 APIs).

**Pitfall Guard (P7):** Auth state lives in Zustand store, NOT in React component state or context. Pages read from `useAuthStore`, not from local useState or useRef. This prevents Ionic page lifecycle from resetting auth state on navigation.

**Verify:**
- `npm run dev` starts without errors
- App renders at localhost and shows the login placeholder
- Clicking "Register" link navigates to /register
- Bottom tab navigation renders with 5 tabs and Lucide icons
- Supabase client initializes (check console for no initialization errors)
- `api.interceptors.request` contains auth token injection logic

**Done:** App renders with v5 routing, Supabase client and Axios with auth interceptors are initialized, Zustand auth store skeleton exists, all TypeScript interfaces defined, placeholder pages with bottom tab navigation functional.

---

## Plan 01-02: Supabase Auth Integration

**Goal:** Users can sign up, log in, log out, stay logged in across sessions, are redirected from protected routes when unauthenticated, admin users are identified via `is_admin` flag, and users can view/edit their display name and phone number.

**Requirements:** AUTH-01, AUTH-02, AUTH-03, AUTH-04, AUTH-05, PROF-01

**Wave:** 2
**Depends On:** 01-01 (project structure, services, store skeleton), 01-03 (profiles table must exist in Supabase)
**Autonomous:** false (checkpoint after auth flow verification)

### T01: Auth Store + Session Management + Admin Flag

**Type:** code
**Context:** `src/stores/useAuthStore.ts`, `src/services/supabase.ts`, `src/hooks/useAuthListener.ts`

**Action:**

1. Implement the full `useAuthStore` in `src/stores/useAuthStore.ts` (replacing the skeleton from 01-01 T03):
   ```typescript
   import { create } from 'zustand';
   import { devtools } from 'zustand/middleware';
   import type { User, Session } from '@supabase/supabase-js';
   import { supabase } from '../services/supabase';

   interface AuthState {
     user: User | null;
     session: Session | null;
     isAdmin: boolean;
     loading: boolean;
     initialized: boolean;

     initialize: () => Promise<void>;
     signUp: (email: string, password: string) => Promise<void>;
     signIn: (email: string, password: string) => Promise<void>;
     signOut: () => Promise<void>;
   }

   export const useAuthStore = create<AuthState>()(
     devtools(
       (set, get) => ({
         user: null,
         session: null,
         isAdmin: false,
         loading: true,
         initialized: false,

         initialize: async () => {
           if (get().initialized) return;
           // Get current session
           const { data: { session } } = await supabase.auth.getSession();
           if (session) {
             // Check admin flag from profiles table
             const { data: profile } = await supabase
               .from('profiles')
               .select('is_admin')
               .eq('id', session.user.id)
               .single();
             set({
               user: session.user,
               session,
               isAdmin: profile?.is_admin ?? false,
               loading: false,
               initialized: true,
             });
           } else {
             set({ user: null, session: null, isAdmin: false, loading: false, initialized: true });
           }
         },

         signUp: async (email, password) => {
           set({ loading: true });
           const { data, error } = await supabase.auth.signUp({ email, password });
           if (error) { set({ loading: false }); throw error; }
           // Supabase auto-confirms in dev; onAuthStateChange handles state update
         },

         signIn: async (email, password) => {
           set({ loading: true });
           const { data, error } = await supabase.auth.signInWithPassword({ email, password });
           if (error) { set({ loading: false }); throw error; }
           // onAuthStateChange handles state update
         },

         signOut: async () => {
           await supabase.auth.signOut();
           // onAuthStateChange handles state update
         },
       }),
       { name: 'AuthStore' }
     )
   );
   ```

2. Create `src/hooks/useAuthListener.ts` — Supabase auth state listener. This is the single source of truth for auth state changes. Per P7, it feeds Zustand, not component state:
   ```typescript
   import { useEffect } from 'react';
   import { supabase } from '../services/supabase';
   import { useAuthStore } from '../stores/useAuthStore';

   export function useAuthListener() {
     const initialize = useAuthStore((s) => s.initialize);

     useEffect(() => {
       // Initialize on mount
       initialize();

       // Listen for auth state changes (login, logout, token refresh)
       const { data: { subscription } } = supabase.auth.onAuthStateChange(
         async (event, session) => {
           if (event === 'SIGNED_IN' && session) {
             const { data: profile } = await supabase
               .from('profiles')
               .select('is_admin')
               .eq('id', session.user.id)
               .single();
             useAuthStore.setState({
               user: session.user,
               session,
               isAdmin: profile?.is_admin ?? false,
               loading: false,
               initialized: true,
             });
           } else if (event === 'SIGNED_OUT') {
             useAuthStore.setState({
               user: null,
               session: null,
               isAdmin: false,
               loading: false,
             });
           }
         }
       );

       return () => {
         subscription.unsubscribe();
       };
     }, [initialize]);
   }
   ```

3. Wire `useAuthListener` into `src/app/App.tsx`:
   ```tsx
   import { useAuthListener } from '../hooks/useAuthListener';

   const App: React.FC = () => {
     useAuthListener();
     return (
       <IonApp>
         <Routes />
       </IonApp>
     );
   };
   ```

**Pitfall Guard (P7):** Auth state lives in Zustand. Components read from `useAuthStore`, NOT from local state. Supabase `onAuthStateChange` updates the store, which triggers re-renders. This prevents Ionic page lifecycle from losing auth state on back-navigation.

**Pitfall Guard (AUTH-02):** Supabase Auth handles JWT persistence automatically. The session is stored in localStorage by default. `getSession()` reads from localStorage, so refresh/new tab picks up the existing session. Do NOT implement custom session storage.

**Pitfall Guard (AUTH-04):** The `is_admin` flag comes from the `profiles` table, NOT from Supabase Auth user metadata. Fetch it after every auth state change. The profiles table is created in Plan 01-03 T01 with a trigger to auto-create a profile row on signup.

**Verify:**
- After `supabase.auth.signUp()`, store has `user` and `session` populated
- After `supabase.auth.signOut()`, store has `user: null, session: null`
- Refreshing the page: `initialize()` reads session from localStorage, user stays logged in (AUTH-02)
- Opening a new tab: same session persists
- Admin user: `profiles.is_admin = true` sets `isAdmin: true` in store

**Done:** Auth store fully functional with login, signup, logout, session persistence across browser refresh/tabs, and admin flag from profiles table.

---

### T02: Login Page, Register Page, Protected Route, Logout

**Type:** code
**Context:** `src/pages/LoginPage.tsx`, `src/pages/RegisterPage.tsx`, `src/components/ProtectedRoute.tsx`, `src/app/routes.tsx`

**Action:**

1. Build `src/components/ProtectedRoute.tsx` — Auth guard (AUTH-05):
   ```tsx
   import React from 'react';
   import { Route, Redirect } from 'react-router-dom';
   import { useAuthStore } from '../stores/useAuthStore';

   interface ProtectedRouteProps {
     path: string;
     component: React.ComponentType<any>;
     exact?: boolean;
   }

   const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ component: Component, ...rest }) => {
     const { user, loading } = useAuthStore();

     return (
       <Route
         {...rest}
         render={(props) => {
           if (loading) return <div className="flex h-full items-center justify-center"><IonSpinner name="crescent" /></div>;
           if (!user) return <Redirect to="/login" />;
           return <Component {...props} />;
         }}
       />
     );
   };

   export default ProtectedRoute;
   ```
   Uses v5 `render` prop pattern with `<Redirect>`. NOT v6 `element` prop or `Navigate` component.

2. Rebuild `src/pages/LoginPage.tsx` with Minimalist Luxe styling (AUTH-01):
   - Use IonPage + IonContent
   - Noto Serif heading "Welcome Back"
   - Underline-style input fields (IonInput with `--border-color: var(--color-primary)`, bottom border only)
   - Email and password fields with Manrope font
   - "Sign In" button: Rosemary Gold background (#755848), white text, rounded-DEFAULT
   - "Don't have an account? Sign Up" link to /register
   - Error message display: error-container color (#ffdad6) background
   - Call `useAuthStore.signIn(email, password)` on submit
   - On success: `useHistory().push('/tabs/home')`
   - Loading state: disable button, show spinner

3. Rebuild `src/pages/RegisterPage.tsx` (AUTH-01):
   - Same visual style as LoginPage
   - Noto Serif heading "Create Account"
   - Email, password, confirm password fields
   - Validate: passwords match, minimum 6 characters (Supabase Auth minimum)
   - Call `useAuthStore.signUp(email, password)` on submit
   - On success: auto-redirect to /tabs/home (Supabase auto-signs in after signup)
   - "Already have an account? Sign In" link to /login

4. Update `src/app/routes.tsx` to use ProtectedRoute:
   ```tsx
   <IonReactRouter>
     <IonRouterOutlet>
       <Route exact path="/login" component={LoginPage} />
       <Route exact path="/register" component={RegisterPage} />
       <ProtectedRoute path="/tabs" component={TabsLayout} />
       <Redirect exact from="/" to="/login" />
     </IonRouterOutlet>
   </IonReactRouter>
   ```

5. Add logout to TabsLayout (AUTH-03):
   - In the Account tab page, add a "Sign Out" button
   - On press: call `useAuthStore.signOut()`
   - After signout, the auth listener clears the store, and ProtectedRoute redirects to /login
   - This means logout from the Account tab page works from any nested route under /tabs

**Pitfall Guard (P1):** All routing uses v5 APIs. `<ProtectedRoute>` wraps `<Route render={}>`. `useHistory().push()` for navigation. No `useNavigate()` or `Navigate` component.

**Pitfall Guard (AUTH-03):** Logout clears the Zustand store via `supabase.auth.signOut()`. The `onAuthStateChange` listener in useAuthListener fires `SIGNED_OUT`, which clears user/session/isAdmin. ProtectedRoute then redirects to /login. No manual redirect needed in the logout handler.

**Verify:**
- Navigate to /tabs without being logged in → redirected to /login (AUTH-05)
- Sign up with email/password → auto-logged in, redirected to /tabs/home (AUTH-01)
- Log out from Account tab → redirected to /login (AUTH-03)
- Log in with existing credentials → redirected to /tabs/home (AUTH-01)
- Refresh page while logged in → stay logged in (AUTH-02)
- Open new tab → stay logged in if other tab has session (AUTH-02)
- Protected routes always redirect to /login when no session exists (AUTH-05)

**Done:** Login and register pages functional with Supabase Auth, protected routes redirect unauthenticated users, logout clears session and redirects, session persists across browser refresh and new tabs.

---

### T03: Account Page with Profile Edit (PROF-01)

**Type:** code
**Context:** `src/pages/AccountPage.tsx`, `server/routes/profile.ts`, `server/middleware/auth.ts`

**Action:**

1. Create `server/middleware/auth.ts` — JWT verification middleware for Express:
   ```typescript
   import { Request, Response, NextFunction } from 'express';
   import { createClient } from '@supabase/supabase-js';
   import { config } from '../config';

   const supabase = createClient(config.supabaseUrl, config.supabaseServiceKey);

   export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
     const authHeader = req.headers.authorization;
     if (!authHeader?.startsWith('Bearer ')) {
       return res.status(401).json({ error: 'Missing authorization header' });
     }

     const token = authHeader.split(' ')[1];
     const { data: { user }, error } = await supabase.auth.getUser(token);

     if (error || !user) {
       return res.status(401).json({ error: 'Invalid or expired token' });
     }

     req.user = user;
     next();
   }
   ```
   Augment Express Request type in `server/types/express.d.ts` to include `user` property.

2. Create `server/routes/profile.ts`:
   ```typescript
   import { Router } from 'express';
   import { createClient } from '@supabase/supabase-js';
   import { config } from '../config';
   import { authMiddleware } from '../middleware/auth';

   const router = Router();
   const supabase = createClient(config.supabaseUrl, config.supabaseServiceKey);

   router.use(authMiddleware);

   // GET /profile — fetch current user's profile
   router.get('/', async (req, res) => {
     const { data, error } = await supabase
       .from('profiles')
       .select('id, display_name, phone, avatar_url, is_admin')
       .eq('id', req.user.id)
       .single();

     if (error) return res.status(500).json({ error: error.message });
     res.json({ data });
   });

   // PATCH /profile — update display_name and/or phone
   router.patch('/', async (req, res) => {
     const { display_name, phone } = req.body;

     const updates: Record<string, string> = {};
     if (display_name !== undefined) updates.display_name = display_name;
     if (phone !== undefined) updates.phone = phone;
     updates.updated_at = new Date().toISOString();

     const { data, error } = await supabase
       .from('profiles')
       .update(updates)
       .eq('id', req.user.id)
       .select('id, display_name, phone, avatar_url, is_admin')
       .single();

     if (error) return res.status(500).json({ error: error.message });
     res.json({ data });
   });

   export default router;
   ```

3. Wire profile route into `server/index.ts`:
   ```typescript
   import profileRoutes from './routes/profile';
   // ...
   app.use('/profile', profileRoutes);
   ```

4. Build `src/pages/AccountPage.tsx` (PROF-01):
   - Display section: show display_name, phone, email (from auth.user.email)
   - Edit mode: tap "Edit" → fields become editable (IonInput underline style)
   - Save: PATCH /profile via `api.patch('/profile', { display_name, phone })`
   - Sign Out button at bottom: Rosemary Gold outline, calls `useAuthStore.signOut()`
   - Styling: Minimalist Luxe — Noto Serif heading "My Account", Manrope labels, surface-container background

**Verify:**
- GET /profile with valid JWT returns user's display_name and phone
- PATCH /profile with { display_name: "New Name" } updates the profiles table
- AccountPage shows current display_name and phone
- Editing display_name and saving persists to database
- GET /profile without JWT returns 401
- Sign Out button logs out and redirects to /login

**Done:** Users can view and edit their display name and phone number from the Account page, profile API endpoints are protected by JWT middleware, changes persist to Supabase profiles table.

---

## Plan 01-03: Database Schema & Seed

**Goal:** Complete Supabase database schema with all project tables, RLS policies, indexes, and triggers. Idempotent seed script with 7 categories and ~30 products using PH-market centavos pricing and placeholder Cloudinary URLs.

**Requirements:** SEED-01, SEED-02, SEED-03, AUTH-04 (profiles table with is_admin)

**Wave:** 1
**Depends On:** Nothing (Supabase SQL is independent of frontend scaffold)
**Autonomous:** true

### T01: Full Supabase Migration with All Tables + RLS + Indexes

**Type:** code
**Context:** `supabase/migrations/00001_initial_schema.sql`

**Action:**

1. Create the initial migration file. All tables use UUID PKs via `gen_random_uuid()` (D-04). All timestamps use `TIMESTAMPTZ`. All prices use `INTEGER` for centavos (D-05).

2. **Profiles table** (AUTH-04 — critical for auth flow):
   ```sql
   CREATE TABLE profiles (
     id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
     display_name TEXT DEFAULT '',
     phone TEXT DEFAULT '',
     avatar_url TEXT DEFAULT '',
     is_admin BOOLEAN DEFAULT false NOT NULL,
     created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
     updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
   );

   -- Auto-create profile on signup
   CREATE OR REPLACE FUNCTION public.handle_new_user()
   RETURNS TRIGGER AS $$
   BEGIN
     INSERT INTO public.profiles (id, display_name)
     VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', ''));
     RETURN NEW;
   END;
   $$ LANGUAGE plpgsql SECURITY DEFINER;

   CREATE TRIGGER on_auth_user_created
     AFTER INSERT ON auth.users
     FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

   -- Auto-update updated_at
   CREATE OR REPLACE FUNCTION public.update_updated_at()
   RETURNS TRIGGER AS $$
   BEGIN
     NEW.updated_at = now();
     RETURN NEW;
   END;
   $$ LANGUAGE plpgsql;

   CREATE TRIGGER profiles_updated_at
     BEFORE UPDATE ON profiles
     FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
   ```

3. **Categories table**:
   ```sql
   CREATE TABLE categories (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     slug TEXT UNIQUE NOT NULL,
     name TEXT NOT NULL,
     display_order INTEGER NOT NULL DEFAULT 0,
     created_at TIMESTAMPTZ DEFAULT now() NOT NULL
   );
   ```

4. **Products table** (D-05 — integer centavos):
   ```sql
   CREATE TABLE products (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     name TEXT NOT NULL,
     price INTEGER NOT NULL,
     description TEXT DEFAULT '',
     image TEXT DEFAULT '',
     category TEXT NOT NULL,
     category_slug TEXT NOT NULL,
     available BOOLEAN DEFAULT true NOT NULL,
     rating NUMERIC(2,1) DEFAULT 0 NOT NULL,
     stock INTEGER DEFAULT 0 NOT NULL,
     tags JSONB DEFAULT '[]' NOT NULL,
     favorite_count INTEGER DEFAULT 0 NOT NULL,
     created_at TIMESTAMPTZ DEFAULT now() NOT NULL
   );

   CREATE INDEX idx_products_category_slug ON products(category_slug);
   CREATE INDEX idx_products_available ON products(available);
   CREATE UNIQUE INDEX idx_products_name ON products(name);
   ```

5. **Delivery services table**:
   ```sql
   CREATE TABLE delivery_services (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     name TEXT NOT NULL,
     description TEXT DEFAULT '',
     coverage_areas JSONB DEFAULT '[]' NOT NULL,
     pricing INTEGER NOT NULL,
     estimated_time TEXT DEFAULT '',
     rating NUMERIC(2,1) DEFAULT 0 NOT NULL,
     image TEXT DEFAULT '',
     available BOOLEAN DEFAULT true NOT NULL,
     created_at TIMESTAMPTZ DEFAULT now() NOT NULL
   );
   ```

6. **Cart items table**:
   ```sql
   CREATE TABLE cart_items (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
     product_id UUID REFERENCES products(id) ON DELETE CASCADE NOT NULL,
     name TEXT NOT NULL,
     price INTEGER NOT NULL,
     quantity INTEGER DEFAULT 1 NOT NULL,
     created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
     UNIQUE(user_id, product_id)
   );

   CREATE INDEX idx_cart_items_user ON cart_items(user_id);
   ```

7. **Orders table**:
   ```sql
   CREATE TABLE orders (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
     customer_info JSONB DEFAULT '{}' NOT NULL,
     items JSONB DEFAULT '[]' NOT NULL,
     subtotal INTEGER NOT NULL DEFAULT 0,
     delivery_fee INTEGER NOT NULL DEFAULT 0,
     total_amount INTEGER NOT NULL DEFAULT 0,
     status TEXT DEFAULT 'pending' NOT NULL,
     delivery_address_id UUID REFERENCES addresses(id),  -- NULLABLE: address may be added later
     payment_method TEXT DEFAULT 'cod' NOT NULL,
     payment_id UUID,  -- Set after payment confirmed; FK added via ALTER TABLE after both tables exist
     created_at TIMESTAMPTZ DEFAULT now() NOT NULL
   );

   CREATE INDEX idx_orders_user ON orders(user_id);
   CREATE INDEX idx_orders_status ON orders(status);
   ```

8. **Favorites table**:
   ```sql
   CREATE TABLE favorites (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
     product_id UUID REFERENCES products(id) ON DELETE CASCADE NOT NULL,
     created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
     UNIQUE(user_id, product_id)
   );

   CREATE INDEX idx_favorites_product ON favorites(product_id);
   CREATE INDEX idx_favorites_user ON favorites(user_id);
   ```

9. **Wishlists table**:
   ```sql
   CREATE TABLE wishlists (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
     name TEXT NOT NULL,
     share_token UUID DEFAULT gen_random_uuid() UNIQUE NOT NULL,
     is_public BOOLEAN DEFAULT false NOT NULL,
     created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
     updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
   );

   CREATE INDEX idx_wishlists_share_token ON wishlists(share_token);
   CREATE INDEX idx_wishlists_user ON wishlists(user_id);

   CREATE TRIGGER wishlists_updated_at
     BEFORE UPDATE ON wishlists
     FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
   ```

10. **Wishlist items table**:
    ```sql
    CREATE TABLE wishlist_items (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      wishlist_id UUID REFERENCES wishlists(id) ON DELETE CASCADE NOT NULL,
      product_id UUID REFERENCES products(id) ON DELETE CASCADE NOT NULL,
      added_at TIMESTAMPTZ DEFAULT now() NOT NULL,
      UNIQUE(wishlist_id, product_id)
    );

    CREATE INDEX idx_wishlist_items_wishlist ON wishlist_items(wishlist_id);
    ```

11. **Addresses table**:
    ```sql
    CREATE TABLE addresses (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
      label TEXT DEFAULT 'Home',
      recipient_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      street TEXT NOT NULL,
      barangay TEXT NOT NULL,
      city_municipality TEXT NOT NULL,
      province TEXT NOT NULL,
      postal_code TEXT NOT NULL,
      is_default BOOLEAN DEFAULT false NOT NULL,
      created_at TIMESTAMPTZ DEFAULT now() NOT NULL
    );

    CREATE INDEX idx_addresses_user ON addresses(user_id);
    ```

12. **Payments table**:
    ```sql
    CREATE TABLE payments (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
      method TEXT NOT NULL,
      xendit_invoice_id TEXT,
      xendit_external_id TEXT,
      status TEXT DEFAULT 'pending' NOT NULL,
      paid_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ DEFAULT now() NOT NULL
    );

    CREATE INDEX idx_payments_order ON payments(order_id);
    CREATE INDEX idx_payments_xendit ON payments(xendit_external_id);
    ```

13. **Add deferred FK from orders to payments** (resolves circular dependency — both tables must exist first):
    ```sql
    ALTER TABLE orders ADD CONSTRAINT fk_orders_payment
      FOREIGN KEY (payment_id) REFERENCES payments(id);
    ```

14. **RLS policies**:
    ```sql
    -- Enable RLS on all tables
    ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
    ALTER TABLE products ENABLE ROW LEVEL SECURITY;
    ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
    ALTER TABLE delivery_services ENABLE ROW LEVEL SECURITY;
    ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
    ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
    ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
    ALTER TABLE wishlists ENABLE ROW LEVEL SECURITY;
    ALTER TABLE wishlist_items ENABLE ROW LEVEL SECURITY;
    ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
    ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

    -- Public read: products, categories, delivery_services
    CREATE POLICY "Public read products" ON products FOR SELECT USING (true);
    CREATE POLICY "Public read categories" ON categories FOR SELECT USING (true);
    CREATE POLICY "Public read delivery_services" ON delivery_services FOR SELECT USING (true);

    -- Public read: wishlists by share_token (for shared wishlist viewing)
    CREATE POLICY "Public read shared wishlists" ON wishlists FOR SELECT USING (is_public = true);
    CREATE POLICY "Public read shared wishlist items" ON wishlist_items FOR SELECT USING (
      wishlist_id IN (SELECT id FROM wishlists WHERE is_public = true)
    );

    -- Authenticated: own profile
    CREATE POLICY "Users read own profile" ON profiles FOR SELECT USING (auth.uid() = id);
    CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

    -- Authenticated: own cart items (full CRUD)
    CREATE POLICY "Users read own cart" ON cart_items FOR SELECT USING (auth.uid() = user_id);
    CREATE POLICY "Users insert own cart" ON cart_items FOR INSERT WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "Users update own cart" ON cart_items FOR UPDATE USING (auth.uid() = user_id);
    CREATE POLICY "Users delete own cart" ON cart_items FOR DELETE USING (auth.uid() = user_id);

    -- Authenticated: own favorites
    CREATE POLICY "Users read own favorites" ON favorites FOR SELECT USING (auth.uid() = user_id);
    CREATE POLICY "Users insert own favorites" ON favorites FOR INSERT WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "Users delete own favorites" ON favorites FOR DELETE USING (auth.uid() = user_id);

    -- Authenticated: own wishlists
    CREATE POLICY "Users CRUD own wishlists" ON wishlists FOR ALL USING (auth.uid() = user_id);
    CREATE POLICY "Users CRUD own wishlist items" ON wishlist_items FOR ALL USING (
      wishlist_id IN (SELECT id FROM wishlists WHERE user_id = auth.uid())
    );

    -- Authenticated: own addresses
    CREATE POLICY "Users CRUD own addresses" ON addresses FOR ALL USING (auth.uid() = user_id);

    -- Authenticated: own orders (INSERT + SELECT own)
    CREATE POLICY "Users read own orders" ON orders FOR SELECT USING (auth.uid() = user_id);
    CREATE POLICY "Users insert own orders" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);

    -- Authenticated: own payments (SELECT)
    CREATE POLICY "Users read own payments" ON payments FOR SELECT USING (
      order_id IN (SELECT id FROM orders WHERE user_id = auth.uid())
    );
    ```

14. **Table creation order (CRITICAL)**: The SQL file MUST create tables in FK dependency order to avoid migration failures. Correct order: `profiles → categories → products → delivery_services → addresses → payments → orders → cart_items → favorites → wishlists → wishlist_items`. The `orders` table references both `addresses(id)` and `payments(id)` via FKs, so both MUST exist before `orders` is created. The deferred FK (`ALTER TABLE orders ADD CONSTRAINT fk_orders_payment`) is added after both `orders` and `payments` exist.

**Verify:**
- `supabase db reset` runs the migration without errors
- All 11 tables exist in the database
- RLS is enabled on all tables
- `handle_new_user` trigger fires on signup and creates a profile row
- `updated_at` trigger updates timestamp on profile/wishlist updates
- Attempting to SELECT cart_items as unauthenticated user returns empty (RLS blocks)
- Attempting to SELECT products as unauthenticated user returns rows (public policy)
- Authenticated user can only CRUD their own cart_items (RLS enforcement)

**Done:** All 11 project tables exist with proper FK constraints, indexes, RLS policies, and triggers. Profile auto-creation on signup works. RLS enforces data isolation.

---

### T02: Seed Script with Categories and Products

**Type:** code
**Context:** `supabase/seed.sql`

**Action:**

1. Create `supabase/seed.sql` with idempotent inserts (SEED-02 — `ON CONFLICT DO NOTHING`). Seed order: categories first, then products (P12 pitfall guard).

2. **7 Categories** (SEED-01):
   ```sql
   BEGIN;

   -- Categories (must be seeded BEFORE products — P12 pitfall guard)
   INSERT INTO categories (id, slug, name, display_order) VALUES
     ('10000000-0000-0000-0000-000000000001', 'skincare', 'Skincare', 1),
     ('10000000-0000-0000-0000-000000000002', 'makeup', 'Makeup', 2),
     ('10000000-0000-0000-0000-000000000003', 'haircare', 'Haircare', 3),
     ('10000000-0000-0000-0000-000000000004', 'bodycare', 'Body Care', 4),
     ('10000000-0000-0000-0000-000000000005', 'fragrances', 'Fragrances', 5),
     ('10000000-0000-0000-0000-000000000006', 'nailcare', 'Nail Care', 6),
     ('10000000-0000-0000-0000-000000000007', 'tools-accessories', 'Tools & Accessories', 7)
   ON CONFLICT (slug) DO NOTHING;
   ```
   Use deterministic UUIDs (not random) so seed is truly idempotent and products can reference them.

3. **~30 Products** with PH-market pricing in centavos (SEED-01, D-05). Each product has a placeholder Cloudinary URL (SEED-03). Using `https://res.cloudinary.com/demo/image/upload/placeholder-{category}-{n}.jpg` as placeholder pattern. Tags use JSONB array format `["new"]`, `["best-seller"]`, `["sale"]` or combinations. **All product INSERTs must use `ON CONFLICT (name) DO NOTHING`** (enabled by `idx_products_name` unique index from the migration).

   **Skincare** (7 products, price range ₱199–₱899 = 19900–89900 centavos):
   ```
   Gentle Foam Cleanser — 19900, stock: 80, tags: ["best-seller"]
   Vitamin C Brightening Serum — 69900, stock: 45, tags: ["new", "best-seller"]
   Rose Hydrating Toner — 24900, stock: 60, tags: []
   Lightweight Moisturizer — 34900, stock: 55, tags: ["best-seller"]
   SPF 50 Sunscreen — 49900, stock: 70, tags: ["best-seller"]
   Brightening Face Oil — 89900, stock: 25, tags: ["new"]
   Overnight Lip Mask — 29900, stock: 40, tags: ["new"]
   ```

   **Makeup** (6 products, ₱149–₱599 = 14900–59900 centavos):
   ```
   Skin Tint BB Cream — 39900, stock: 50, tags: ["best-seller"]
   Fiber Brow Gel — 24900, stock: 65, tags: []
   Cream Concealer — 29900, stock: 55, tags: []
   Lip & Cheek Tint — 14900, stock: 90, tags: ["best-seller", "sale"]
   Setting Powder — 34900, stock: 45, tags: []
   Lengthening Mascara — 59900, stock: 35, tags: ["new"]
   ```

   **Haircare** (5 products, ₱199–₱699 = 19900–69900 centavos):
   ```
   Strengthening Shampoo — 19900, stock: 70, tags: ["best-seller"]
   Deep Repair Hair Mask — 49900, stock: 30, tags: []
   Scalp Massaging Oil — 34900, stock: 40, tags: ["new"]
   Heat Protectant Spray — 29900, stock: 55, tags: []
   Argan Oil Finishing Serum — 69900, stock: 25, tags: ["best-seller"]
   ```

   **Bodycare** (3 products, ₱149–₱499 = 14900–49900 centavos):
   ```
   Exfoliating Body Scrub — 24900, stock: 45, tags: ["best-seller"]
   Brightening Body Wash — 14900, stock: 75, tags: []
   Silkening Body Lotion — 49900, stock: 50, tags: ["new"]
   ```

   **Fragrances** (3 products, ₱299–₱1,499 = 29900–149900 centavos):
   ```
   Signature Eau de Parfum — 149900, stock: 15, tags: ["new"]
   Floral Body Mist — 29900, stock: 60, tags: ["best-seller"]
   Solid Perfume Balm — 49900, stock: 35, tags: []
   ```

   **Nailcare** (3 products, ₱99–₱299 = 9900–29900 centavos):
   ```
   Gel Nail Polish — 19900, stock: 80, tags: ["best-seller"]
   Nourishing Cuticle Oil — 9900, stock: 90, tags: []
   Acetone-Free Nail Remover — 14900, stock: 70, tags: []
   ```

   **Tools & Accessories** (5 products, ₱99–₱799 = 9900–79900 centavos):
   ```
   Cotton Hair Wrap — 14900, stock: 60, tags: []
   Silicone Face Scrubber — 9900, stock: 85, tags: ["sale"]
   Makeup Sponge Set (3 pcs) — 19900, stock: 70, tags: ["best-seller"]
   Pro Makeup Brush Set (8 pcs) — 79900, stock: 20, tags: ["best-seller"]
   Satin Pillowcase — 49900, stock: 35, tags: ["new"]
   ```

4. **Delivery services** (2-3 for PH market):
   ```sql
   INSERT INTO delivery_services (id, name, description, coverage_areas, pricing, estimated_time, rating, available) VALUES
     ('20000000-0000-0000-0000-000000000001', 'Metro Manila Express', 'Same-day delivery within Metro Manila', '["Metro Manila"]', 9900, 'Same day', 4.7, true),
     ('20000000-0000-0000-0000-000000000002', 'Provincial Standard', '2-3 day delivery nationwide', '["Nationwide"]', 14900, '2-3 days', 4.5, true),
     ('20000000-0000-0000-0000-000000000003', 'Express Provincial', 'Next-day delivery to select provinces', '["Central Luzon","Calabarzon","Cebu","Davao"]', 19900, '1-2 days', 4.3, true)
   ON CONFLICT (id) DO NOTHING;
   ```
   Delivery service pricing is in centavos (9900 = ₱99, etc.)

5. Wrap the entire seed in a transaction (`BEGIN` / `COMMIT`) for atomicity.

6. Use deterministic UUIDs for categories and delivery services (so products can reference them). Use `gen_random_uuid()` for products (since they have no FK dependents). Products reference categories via `category_slug` TEXT field, not via FK to categories.id — so the FK ordering concern for products is only about the `category_slug` matching a real category slug, which is guaranteed by seeding categories first.

**Pitfall Guard (P12):** Categories are seeded BEFORE products in the same transaction. Products reference `category_slug` values that already exist. The `ON CONFLICT DO NOTHING` on categories (keyed on `slug`) prevents duplicate category insertion on re-run.

**Pitfall Guard (SEED-02):** All INSERT statements use `ON CONFLICT DO NOTHING`. Categories use `ON CONFLICT (slug) DO NOTHING`. Products use `ON CONFLICT (name) DO NOTHING` — enabled by the unique index `idx_products_name` created in the migration (01-03 T01). Delivery services use `ON CONFLICT (id) DO NOTHING`.

**Pitfall Guard (SEED-03):** All product images use placeholder URLs: `https://res.cloudinary.com/demo/image/upload/mutyaglow-placeholder-{category}-{n}.jpg`. These are intentionally fake URLs that can be replaced by real Cloudinary uploads in Phase 6.

**Pitfall Guard (D-05):** All prices are integers in centavos. Display conversion: `₱${(price/100).toFixed(2)}`. For example: 69900 → ₱699.00, 9900 → ₱99.00, 149900 → ₱1,499.00.

**Verify:**
- `supabase db reset` completes without errors
- `SELECT COUNT(*) FROM categories;` returns 7
- `SELECT COUNT(*) FROM products;` returns 30 (or 32 — 7+6+5+3+3+3+5)
- `SELECT COUNT(*) FROM delivery_services;` returns 3
- Run `supabase db reset` again → same counts (idempotent)
- All products have valid `category_slug` matching a category
- All prices are positive integers (centavos)
- All products have placeholder image URLs containing "cloudinary"

**Done:** Seed script runs idempotently, populates 7 categories, ~30 products, and 3 delivery services. Products have PH-market centavos pricing and placeholder Cloudinary image URLs.

---

## Threat Model

| Boundary | Description |
|----------|-------------|
| Client -> Express API | Untrusted input crosses from browser to server |
| Express API -> Supabase | Server-to-DB communication; RLS is secondary defense |
| Supabase Auth -> Client | JWT tokens sent to client; must not leak to third parties |

| Threat ID | Category | Component | Disposition | Mitigation |
|-----------|----------|-----------|-------------|------------|
| T01-01 | Spoofing | Express auth middleware | mitigate | Validate JWT via Supabase `getUser(token)` — never trust client claims |
| T01-02 | Information Disclosure | Express error responses | mitigate | Return generic error messages; never expose Supabase internals or stack traces |
| T01-03 | Elevation of Privilege | profiles.is_admin | mitigate | `is_admin` read from DB server-side, not from client JWT claims; RLS prevents users from updating their own `is_admin` flag |
| T01-04 | Tampering | Seed script re-runs | accept | Idempotent ON CONFLICT DO NOTHING prevents duplicate data; low risk |
| T01-05 | Information Disclosure | .env files | mitigate | .env in .gitignore; never committed; Supabase service key never exposed to frontend |

---

## Phase Verification

After all 3 plans execute, verify the full phase success criteria:

1. **Sign up flow**: Open app -> /login -> click "Sign Up" -> enter email/password -> auto-redirect to /tabs/home
2. **Session persistence**: While logged in, refresh the page -> still on /tabs/home (not redirected to /login)
3. **New tab persistence**: Open a new browser tab to /tabs/home -> stays on home (not redirected to /login)
4. **Logout**: Navigate to Account tab -> click "Sign Out" -> redirected to /login
5. **Protected route guard**: While logged out, navigate to /tabs -> redirected to /login
6. **Profile edit**: Login -> Account tab -> edit display_name -> save -> refresh -> name persists
7. **Admin flag**: Login with admin user -> `useAuthStore.isAdmin` is `true`
8. **Seed data**: `SELECT COUNT(*) FROM categories;` = 7, `SELECT COUNT(*) FROM products;` = ~30

---

## Success Criteria

1. User can sign up with email and password and is automatically logged in
2. User can log out from any page and is redirected to the login screen
3. User stays logged in across browser sessions (refresh, new tab)
4. Unauthenticated users are redirected to login when visiting protected routes
5. All 7 categories and ~30 products are visible in the database after seed runs