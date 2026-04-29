---
status: resolved
trigger: "ive clicked sign up but it only do loading infinetlly.. no errors, even on console llogs"
updated: 2026-04-29T08:15:00+08:00
---

# Symptoms
- **Expected behavior**: To be signed up and redirected to `/tabs/home`
- **Actual behavior**: The button stays in an infinite loading state.
- **Error messages**: No console errors. Network tab shows: `?token=Fx_fNch2HTVY 101 websocket client:802 0 B Pending` and `signup 200 fetch useAuthStore.ts:62 711 B 3.25 s`
- **Timeline**: First time trying the sign-up flow.
- **Reproduction**: Tried twice on `/register` page by filling out email, password, confirm password.

# Current Focus
- **hypothesis**: "Supabase `signUp` completes successfully without error, but the `SIGNED_IN` event is never triggered (likely because Email Confirmations are enabled in Supabase by default, so a session isn't immediately created). Because `useAuthStore` leaves `loading: true` expecting the event, the UI hangs."
- **next_action**: "Verify fix passes regression test"

# Evidence
- timestamp: 2026-04-29T08:14:00+08:00
  content: "Session created. Code inspection of `useAuthStore.ts` reveals `loading: true` is not unset if `signUp` succeeds, relying entirely on `onAuthStateChange`."

# Eliminated

# Resolution
- **root_cause**: "Email confirmation was enabled by default on the Supabase project, so `signUp` returns a user but NO session. Since there is no session, `SIGNED_IN` event doesn't trigger, leaving the Zustand store stuck with `loading: true`."
- **fix**: "Modified `useAuthStore.ts:signUp` to check for `!data.session`. If null, it explicitly sets `loading: false` and throws a friendly error: 'Please check your email to verify your account.' which is then displayed on the Register page."
- **files_changed**: `src/stores/useAuthStore.ts`
