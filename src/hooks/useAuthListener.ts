import { useEffect } from 'react';
import { supabase } from '../services/supabase';
import { useAuthStore } from '../stores/useAuthStore';

export function useAuthListener() {
  const initialize = useAuthStore((s) => s.initialize);

  useEffect(() => {
    // Initialize on mount — reads session from localStorage (AUTH-02)
    initialize();

    // Listen for SUBSEQUENT auth state changes (signin, signout, token refresh).
    // Skip the initial event since initialize() handles that.
    let skippedInitial = false;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      // Supabase fires an initial event on subscribe — skip it
      // because initialize() already handles the initial session.
      if (!skippedInitial) {
        skippedInitial = true;
        return;
      }

      try {
        if (session) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('is_admin')
            .eq('id', session.user.id)
            .single();

          useAuthStore.setState({
            user: session.user,
            session,
            isAdmin: profile?.is_admin ?? false,
            initialized: true,
            loading: false,
          });
        } else {
          useAuthStore.setState({
            user: null,
            session: null,
            isAdmin: false,
            initialized: true,
            loading: false,
          });
        }
      } catch (err) {
        console.error('Auth listener error:', err);
        useAuthStore.setState({ loading: false });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [initialize]);
}