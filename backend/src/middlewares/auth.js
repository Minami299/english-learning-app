import { supabaseAdmin } from '../config/supabase.js';
import { sendError } from '../utils/response.js';

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return sendError(res, 'Missing or invalid Authorization header', 401);
    }

    const token = authHeader.slice(7).trim();
    const { data, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !data?.user) {
      return sendError(res, 'Invalid or expired token', 401);
    }

    req.user = data.user;
    return next();
  } catch (err) {
    return next(err);
  }
}
