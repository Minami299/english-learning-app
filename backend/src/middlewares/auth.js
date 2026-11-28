import { supabaseAdmin } from '../config/supabase.js';
import { USER_ROLES } from '../models/index.js';
import { ensureProfileForUser } from '../modules/auth/auth.service.js';
import { sendError } from '../utils/response.js';

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return sendError(res, 'Thiếu token xác thực (Authorization Bearer)', 401);
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return sendError(res, 'Token xác thực không hợp lệ', 401);
    }

    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data?.user) {
      return sendError(res, 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn', 401);
    }

    const profile = await ensureProfileForUser(data.user);
    req.accessToken = token;
    req.user = data.user;
    req.profile = profile;
    return next();
  } catch (err) {
    return next(err);
  }
}

export function requireAdmin(req, res, next) {
  if (req.profile?.role !== USER_ROLES.ADMIN) {
    return sendError(res, 'Bạn không có quyền quản trị viên để thực hiện thao tác này', 403);
  }
  return next();
}
