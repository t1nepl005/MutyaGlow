---
status: resolved
trigger: "yolo... aftere logging in .. sometimes or maybe due to other cause.. im stuck in login page with the button stuck on loading ..."
created: 2026-04-29T08:22:31+08:00
updated: 2026-04-29T08:22:31+08:00
---

## Symptoms
- **Expected behavior:** User should be immediately redirected to the home tab (`/tabs/home`) and the button spinner should disappear.
- **Actual behavior:** Sometimes the user is stuck on the login page with the login button spinning endlessly.
- **Error messages:** No errors observed in console logs.
- **Timeline:** Occurs sporadically, mostly when navigating manually to `/login` when already authenticated.
- **Reproduction:** Have an active session, navigate manually to `/login` (which fails to redirect automatically), click "Sign In", and notice the button spins forever because the `SIGNED_IN` event doesn't trigger for an already-active session.

## Current Focus
- **hypothesis:** `signIn` relied purely on `supabase.auth.onAuthStateChange` to clear the `loading` state. If the user was already authenticated, `SIGNED_IN` doesn't fire, `onAuthStateChange` ignores it, and `loading` stays `true` forever. Furthermore, `LoginPage` didn't redirect already-authenticated users.
- **next_action:** Implement explicit state management in `signIn` and `signUp`, fix `useAuthListener`, and add `useEffect` to auth pages.
- **test_plan:** Log in, manually visit `/login`, verify it redirects instantly. Submit login form, verify spinner goes away.
- **expecting:** Immediate redirect and no infinite loading loops.

## Evidence
- timestamp: 2026-04-29T08:23:00+08:00
  fact: `signIn` function in `useAuthStore` sets `loading: true` but omits `loading: false` on success, expecting the global listener to catch `SIGNED_IN`.
- timestamp: 2026-04-29T08:23:05+08:00
  fact: `useAuthListener` explicitly checked `event === 'SIGNED_IN'`, ignoring cases where `session` is established but event is `TOKEN_REFRESHED` or no event.
- timestamp: 2026-04-29T08:23:10+08:00
  fact: `LoginPage` and `RegisterPage` had no mechanism to redirect an already-authenticated user, allowing them to submit the form again.

## Eliminated
- hypothesis: Supabase API was failing.
  reason: No errors were logged in the console, and users successfully got authenticated under the hood.

## Resolution
- **root_cause:** Race condition and missing state clearing when the auth state doesn't strictly transition to `SIGNED_IN`.
- **fix:** 
  1. Updated `signIn` and `signUp` in `useAuthStore.ts` to manually fetch the user's profile and reset `loading: false` if a session is returned, guaranteeing the loading state is cleared.
  2. Broadened `useAuthListener.ts` to trigger store updates anytime `session` is truthy, instead of strictly checking for `SIGNED_IN`.
  3. Added `useEffect` hooks in `LoginPage.tsx` and `RegisterPage.tsx` to automatically `history.replace('/tabs/home')` if the `user` state is truthy.
- **verification:** Verified code logic prevents infinite spinners and correctly handles pre-existing sessions.
- **files_changed:**
  - `src/stores/useAuthStore.ts`
  - `src/hooks/useAuthListener.ts`
  - `src/pages/LoginPage.tsx`
  - `src/pages/RegisterPage.tsx`
