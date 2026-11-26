import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export const useAuthStore = create((set) => ({
  session: null,
  user: null,
  isInitialized: false,

  setSession: (session) =>
    set({
      session,
      user: session?.user ?? null,
      isInitialized: true,
    }),

  initAuth: async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    set({
      session,
      user: session?.user ?? null,
      isInitialized: true,
    });

    supabase.auth.onAuthStateChange((_event, nextSession) => {
      set({
        session: nextSession,
        user: nextSession?.user ?? null,
      });
    });
  },

  clearAuth: () =>
    set({
      session: null,
      user: null,
    }),
}));
