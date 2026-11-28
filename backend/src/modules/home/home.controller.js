import { sendSuccess } from '../../utils/response.js';
import * as homeService from './home.service.js';

export async function getUserHome(req, res, next) {
  try {
    const data = await homeService.getUserHomeData(req.user.id);
    return sendSuccess(res, data, 'Lấy dữ liệu trang chủ thành công');
  } catch (err) {
    return next(err);
  }
}

export async function joinClass(req, res, next) {
  try {
    const data = await homeService.joinClassByCode(req.user.id, req.body?.code);
    return sendSuccess(res, data, 'Tham gia lớp học thành công');
  } catch (err) {
    return next(err);
  }
}

export async function createStudySet(req, res, next) {
  try {
    const data = await homeService.createStudySet(req.user.id, req.body || {});
    return sendSuccess(res, data, 'Tạo bộ thẻ học thành công', 201);
  } catch (err) {
    return next(err);
  }
}

export async function getAdminHome(req, res, next) {
  try {
    const data = await homeService.getAdminHomeData();
    return sendSuccess(res, data, 'Lấy dữ liệu quản trị thành công');
  } catch (err) {
    return next(err);
  }
}

export async function resolveReport(req, res, next) {
  try {
    const data = await homeService.resolveReport(
      req.user.id,
      req.params.reportId,
      req.body || {}
    );
    return sendSuccess(res, data, 'Đã xử lý báo cáo');
  } catch (err) {
    return next(err);
  }
}

export async function updateUserRole(req, res, next) {
  try {
    const data = await homeService.updateUserRole(
      req.user.id,
      req.params.userId,
      req.body?.role
    );
    return sendSuccess(res, data, 'Đã cập nhật vai trò người dùng');
  } catch (err) {
    return next(err);
  }
}

export async function toggleSetHidden(req, res, next) {
  try {
    const data = await homeService.toggleSetHidden(
      req.params.setId,
      req.body?.isHidden
    );
    return sendSuccess(res, data, 'Đã cập nhật trạng thái hiển thị bộ thẻ');
  } catch (err) {
    return next(err);
  }
}
