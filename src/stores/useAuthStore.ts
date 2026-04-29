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
        if (get().initialized) {
          set({ loading: false });
          return;
        }

        try {
          const { data } = await supabase.auth.getSession();
          const session = data?.session;

          if (session) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('is_admin')
              .eq('id', session.user.id)
              .single();

            set({
              user: session.user,
              session,
              isAdmin: profile?.is_admin ?? false,
              initialized: true,
              loading: false,
            });
          } else {
            set({
              user: null,
              session: null,
              isAdmin: false,
              initialized: true,
              loading: false,
            });
          }
        } catch (err) {
          console.error("Auth initialization failed:", err);
          set({
            user: null,
            session: null,
            isAdmin: false,
            initialized: true,
            loading: false,
          });
        }
      },

      signUp: async (email: string, password: string) => {
        set({ loading: true });
        try {
          const { data, error } = await supabase.auth.signUp({ email, password });
          if (error) {
            throw error;
          }
          
          if (!data.session) {
            throw new Error('Please check your email to verify your account.');
          }

          const { data: profile } = await supabase
            .from('profiles')
            .select('is_admin')
            .eq('id', data.session.user.id)
            .single();

          set({
            user: data.session.user,
            session: data.session,
            isAdmin: profile?.is_admin ?? false,
            initialized: true,
          });
        } finally {
          set({ loading: false });
        }
      },

      signIn: async (email: string, password: string) => {
        set({ loading: true });
        try {
          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
          });
          if (error) {
            throw error;
          }
          
          if (data.session) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('is_admin')
              .eq('id', data.session.user.id)
              .single();

            set({
              user: data.session.user,
              session: data.session,
              isAdmin: profile?.is_admin ?? false,
              initialized: true,
            });
          }
        } finally {
          set({ loading: false });
        }
      },

      signOut: async () => {
        await supabase.auth.signOut();
        // onAuthStateChange handles state update after signout
      },
    }),
    { name: 'AuthStore' },
  ),
);