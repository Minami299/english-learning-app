import { create } from 'zustand';
import { fetchMyProfile } from '../features/auth/services/authService';
import { supabase } from '../lib/supabase';

let authSubscription = null;

function buildFallbackProfile(user) {
  if (!user) return null;
  const emailPrefix = (user.email || 'user').split('@')[0];
  const metaRole = user.user_metadata?.role === 'teacher' ? 'teacher' : 'user';
  return {
    id: user.id,
    username: user.user_metadata?.username || emailPrefix,
    display_name: user.user_metadata?.full_name || emailPrefix,
    avatar_url: user.user_metadata?.avatar_url || null,
    role: metaRole,
  };
}

export const useAuthStore = create((set, get) => ({
  session: null,
  user: null,
  profile: null,
  profileLoading: false,
  isRecoveryMode: false,
  isInitialized: false,

  refreshProfile: async (userObj) => {
    const targetUser = userObj || get().user;
    if (!targetUser?.id) {
      set({ profile: null, profileLoading: false });
      return null;
    }

    set({ profileLoading: true });
    try {
      const profile = await fetchMyProfile(targetUser.id);
      const resolved = profile || buildFallbackProfile(targetUser);
      set({ profile: resolved, profileLoading: false });
      return resolved;
    } catch {
      const fallback = buildFallbackProfile(targetUser);
      set({ profile: fallback, profileLoading: false });
      return fallback;
    }
  },

  setRecoveryMode: (value) => set({ isRecoveryMode: Boolean(value) }),

  initAuth: async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    const user = session?.user ?? null;
    set({ session, user });

    if (user) {
      await get().refreshProfile(user);
    }

    set({ isInitialized: true });

    if (authSubscription) {
      authSubscription.unsubscribe();
    }

    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      const nextUser = nextSession?.user ?? null;
      const recovery =
        event === 'PASSWORD_RECOVERY'
          ? true
          : event === 'SIGNED_OUT'
          ? false
          : get().isRecoveryMode;

      set({
        session: nextSession,
        user: nextUser,
        isRecoveryMode: recovery,
      });

      if (nextUser) {
        get().refreshProfile(nextUser);
      } else {
        set({ profile: null });
      }
    });

    authSubscription = data?.subscription || null;
  },

  clearAuth: () =>
    set({
      session: null,
      user: null,
      profile: null,
      isRecoveryMode: false,
    }),
}));
