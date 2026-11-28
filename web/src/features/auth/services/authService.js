import apiClient, { clearStoredSession } from '../../../lib/apiClient';

export async function signInWithEmail(email, password) {
  const res = await apiClient.post('/auth/login', {
    email: email.trim(),
    password,
  });
  return res.data;
}

export async function signUpWithEmail({ email, password, displayName }) {
  const res = await apiClient.post('/auth/register', {
    email: email.trim(),
    password,
    displayName: displayName.trim(),
  });
  return res.data;
}

export async function requestPasswordReset(email, redirectTo) {
  const targetUrl =
    redirectTo ||
    (typeof window !== 'undefined'
      ? `${window.location.origin}/reset-password`
      : undefined);

  const res = await apiClient.post('/auth/forgot-password', {
    email: email.trim(),
    redirectTo: targetUrl,
  });
  return res.data;
}

export async function updatePassword(newPassword) {
  const res = await apiClient.post('/auth/reset-password', {
    newPassword,
  });
  return res.data;
}

export async function fetchCurrentSession() {
  const res = await apiClient.get('/auth/me');
  return res.data;
}

export async function signOut() {
  try {
    await apiClient.post('/auth/logout');
  } catch {
    // Always clear local session even if backend is offline
  } finally {
    clearStoredSession();
  }
}
