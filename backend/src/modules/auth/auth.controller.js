import { sendSuccess } from '../../utils/response.js';
import * as authService from './auth.service.js';

export async function login(req, res, next) {
  try {
    const result = await authService.loginWithEmail(req.body || {});
    return sendSuccess(res, result, 'Đăng nhập thành công');
  } catch (err) {
    return next(err);
  }
}

export async function register(req, res, next) {
  try {
    const result = await authService.registerWithEmail(req.body || {});
    return sendSuccess(res, result, 'Đăng ký thành công', 201);
  } catch (err) {
    return next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const result = await authService.refreshAuthSession(req.body || {});
    return sendSuccess(res, result, 'Làm mới phiên thành công');
  } catch (err) {
    return next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const result = await authService.requestPasswordReset(req.body || {});
    return sendSuccess(res, result, 'Đã gửi email đặt lại mật khẩu');
  } catch (err) {
    return next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const result = await authService.resetPasswordForUser(
      req.user.id,
      req.body?.newPassword
    );
    return sendSuccess(res, result, 'Đã cập nhật mật khẩu mới');
  } catch (err) {
    return next(err);
  }
}

export async function me(req, res) {
  return sendSuccess(
    res,
    {
      user: {
        id: req.user.id,
        email: req.user.email,
        created_at: req.user.created_at,
      },
      profile: req.profile,
    },
    'Lấy thông tin phiên đăng nhập thành công'
  );
}

export async function logout(req, res) {
  return sendSuccess(res, { loggedOut: true }, 'Đã đăng xuất');
}
