import { useEffect } from 'react';
import { supabase } from '../services/supabase';
import { useAuthStore } from '../stores/useAuthStore';

export function useAuthListener() {
  const initialize = useAuthStore((s) => s.initialize);

  useEffect(() => {
    // Initialize on mount — reads session from localStorage (AUTH-02)
    initialize();

    // Listen for auth state changes (signin, signout, token refresh)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        // Fetch is_admin from profiles table (AUTH-04)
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
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [initialize]);
}