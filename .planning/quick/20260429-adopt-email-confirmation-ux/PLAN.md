# Quick Task: Adopt email confirmation UX for registration

**Description:** Handle the email confirmation requirement gracefully in the Register UI when Supabase requires email verification.

## Tasks
1. Update `RegisterPage.tsx` to handle the specific error message `Please check your email to verify your account.` thrown by `useAuthStore.ts`.
2. Instead of displaying this as a red error, render a success UI with a checkmark telling the user to check their email.
3. Remove the registration form while the success message is displayed to prevent duplicate submissions.
