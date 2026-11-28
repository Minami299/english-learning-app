import { supabase } from '../../../lib/supabase';

export async function signInWithEmail(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) throw error;
  return data;
}

/**
 * Registers a new user via Supabase Auth.
 * Passes full_name into raw_user_meta_data so trigger handle_new_user()
 * creates public.profiles with role = 'user'.
 */
export async function signUpWithEmail({ email, password, displayName }) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: {
        full_name: displayName.trim(),
      },
    },
  });
  if (error) throw error;
  return data;
}

export async function requestPasswordReset(email, redirectTo) {
  const targetUrl =
    redirectTo ||
    (typeof window !== 'undefined'
      ? `${window.location.origin}/reset-password`
      : undefined);

  const { data, error } = await supabase.auth.resetPasswordForEmail(
    email.trim(),
    targetUrl ? { redirectTo: targetUrl } : undefined
  );
  if (error) throw error;
  return data;
}

export async function updatePassword(newPassword) {
  const { data, error } = await supabase.auth.updateUser({
    password: newPassword,
  });
  if (error) throw error;
  return data;
}

export async function fetchMyProfile(userId) {
  if (!userId) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, display_name, avatar_url, role, created_at, updated_at')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
