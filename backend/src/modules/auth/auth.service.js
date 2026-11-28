import { createAuthClient, supabaseAdmin } from '../../config/supabase.js';
import { ProfileModel, USER_ROLES } from '../../models/index.js';

function createHttpError(message, statusCode = 400) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export async function ensureProfileForUser(authUser) {
  if (!authUser?.id) return null;
  const existing = await ProfileModel.findById(authUser.id);
  if (existing) return existing;

  const emailPrefix = (authUser.email || 'user').split('@')[0];
  const fallbackUsername =
    authUser.user_metadata?.username ||
    `${emailPrefix}_${authUser.id.slice(0, 4)}`;
  const fallbackDisplayName =
    authUser.user_metadata?.full_name || emailPrefix;

  const payload = ProfileModel.toInsert({
    id: authUser.id,
    username: fallbackUsername,
    display_name: fallbackDisplayName,
    avatar_url: authUser.user_metadata?.avatar_url || null,
    role: USER_ROLES.USER,
  });

  const { data, error } = await supabaseAdmin
    .from(ProfileModel.tableName)
    .upsert(payload, { onConflict: 'id' })
    .select(ProfileModel.selectColumns)
    .single();

  if (error) throw error;
  return ProfileModel.fromRow(data);
}

function serializeSession(session) {
  if (!session) return null;
  return {
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    expires_at: session.expires_at,
  };
}

function serializeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    created_at: user.created_at,
  };
}

export async function loginWithEmail({ email, password }) {
  if (!email || !password) {
    throw createHttpError('Vui lòng nhập đầy đủ email và mật khẩu.', 400);
  }

  const authClient = createAuthClient();
  const { data, error } = await authClient.auth.signInWithPassword({
    email: String(email).trim(),
    password: String(password),
  });

  if (error || !data?.user || !data?.session) {
    throw createHttpError(error?.message || 'Invalid login credentials', 401);
  }

  const profile = await ensureProfileForUser(data.user);

  return {
    user: serializeUser(data.user),
    profile,
    session: serializeSession(data.session),
  };
}

export async function registerWithEmail({ email, password, displayName }) {
  if (!email || !password || !displayName) {
    throw createHttpError(
      'Vui lòng nhập đầy đủ tên hiển thị, email và mật khẩu.',
      400
    );
  }
  if (String(password).length < 6) {
    throw createHttpError('Mật khẩu cần ít nhất 6 ký tự.', 400);
  }

  const authClient = createAuthClient();
  const { data, error } = await authClient.auth.signUp({
    email: String(email).trim(),
    password: String(password),
    options: {
      data: {
        full_name: String(displayName).trim(),
      },
    },
  });

  if (error || !data?.user) {
    throw createHttpError(error?.message || 'Không tạo được tài khoản', 400);
  }

  const profile = await ensureProfileForUser(data.user);

  return {
    user: serializeUser(data.user),
    profile,
    session: serializeSession(data.session),
    requiresEmailConfirmation: !data.session,
  };
}

export async function refreshAuthSession({ refreshToken }) {
  if (!refreshToken) {
    throw createHttpError('Thiếu refreshToken', 401);
  }

  const authClient = createAuthClient();
  const { data, error } = await authClient.auth.refreshSession({
    refresh_token: refreshToken,
  });

  if (error || !data?.user || !data?.session) {
    throw createHttpError('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.', 401);
  }

  const profile = await ensureProfileForUser(data.user);

  return {
    user: serializeUser(data.user),
    profile,
    session: serializeSession(data.session),
  };
}

export async function requestPasswordReset({ email, redirectTo }) {
  if (!email) {
    throw createHttpError('Vui lòng nhập email.', 400);
  }

  const authClient = createAuthClient();
  const { error } = await authClient.auth.resetPasswordForEmail(
    String(email).trim(),
    redirectTo ? { redirectTo } : undefined
  );

  if (error) {
    throw createHttpError(error.message, 400);
  }

  return { sent: true };
}

export async function resetPasswordForUser(userId, newPassword) {
  if (!newPassword || String(newPassword).length < 6) {
    throw createHttpError('Mật khẩu mới cần ít nhất 6 ký tự.', 400);
  }

  const { error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
    password: String(newPassword),
  });

  if (error) {
    throw createHttpError(error.message, 400);
  }

  return { updated: true };
}
