import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

const CLIENT_OPTIONS = {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
};

export const supabaseAdmin = createClient(
  env.supabaseUrl,
  env.supabaseSecretKey,
  CLIENT_OPTIONS
);

/**
 * Creates an isolated per-request Supabase client for user auth flows
 * (signInWithPassword, signUp, refreshSession) so shared admin client state stays clean.
 */
export function createAuthClient() {
  return createClient(env.supabaseUrl, env.supabaseSecretKey, CLIENT_OPTIONS);
}
