import { create } from 'zustand';
import {
  fetchCurrentSession,
  signOut as apiSignOut,
} from '../features/auth/services/authService';
import {
  clearStoredSession,
  getStoredSession,
  saveStoredSession,
} from '../lib/apiClient';

function parseRecoveryHash() {
  if (typeof window === 'undefined' || !window.location.hash) return null;
  const hash = window.location.hash.replace(/^#/, '');
  const params = new URLSearchParams(hash);
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  const type = params.get('type');

  if (accessToken && type === 'recovery') {
    return {
      access_token: accessToken,
      refresh_token: refreshToken || null,
      expires_at: null,
    };
  }
  return null;
}

export const useAuthStore = create((set) => ({
  session: null,
  user: null,
  profile: null,
  profileLoading: false,
  isRecoveryMode: false,
  isInitialized: false,

  setAuthData: ({ session, user, profile }) => {
    if (session) {
      saveStoredSession(session);
    }
    set({
      session: session ?? null,
      user: user ?? null,
      profile: profile ?? null,
      isRecoveryMode: false,
      isInitialized: true,
    });
  },

  setRecoveryMode: (value) => set({ isRecoveryMode: Boolean(value) }),

  initAuth: async () => {
    // 1. Detect Supabase password recovery link hash (#access_token=...&type=recovery)
    const recoverySession = parseRecoveryHash();
    if (recoverySession) {
      saveStoredSession(recoverySession);
      window.history.replaceState(null, '', window.location.pathname);
      try {
        const me = await fetchCurrentSession();
        set({
          session: recoverySession,
          user: me?.user ?? null,
          profile: me?.profile ?? null,
          isRecoveryMode: true,
          isInitialized: true,
        });
        return;
      } catch {
        clearStoredSession();
        set({
          session: null,
          user: null,
          profile: null,
          isRecoveryMode: false,
          isInitialized: true,
        });
        return;
      }
    }

    // 2. Restore existing session by validating against Backend GET /api/auth/me
    const stored = getStoredSession();
    if (!stored?.access_token) {
      set({
        session: null,
        user: null,
        profile: null,
        isInitialized: true,
      });
      return;
    }

    set({ profileLoading: true });
    try {
      const me = await fetchCurrentSession();
      set({
        session: getStoredSession() || stored,
        user: me?.user ?? null,
        profile: me?.profile ?? null,
        profileLoading: false,
        isInitialized: true,
      });
    } catch {
      clearStoredSession();
      set({
        session: null,
        user: null,
        profile: null,
        profileLoading: false,
        isInitialized: true,
      });
    }
  },

  logout: async () => {
    await apiSignOut();
    set({
      session: null,
      user: null,
      profile: null,
      isRecoveryMode: false,
    });
  },

  clearAuth: () => {
    clearStoredSession();
    set({
      session: null,
      user: null,
      profile: null,
      isRecoveryMode: false,
    });
  },
}));
