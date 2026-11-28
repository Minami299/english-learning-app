import apiClient from '../../../lib/apiClient';

export async function fetchUserHomeData() {
  const res = await apiClient.get('/home/user');
  return res.data;
}

export async function joinClassByCode(code) {
  const res = await apiClient.post('/home/classes/join', { code });
  return res.data;
}

export async function createStudySet(payload) {
  const res = await apiClient.post('/home/sets', payload);
  return res.data;
}

export async function fetchAdminHomeData() {
  const res = await apiClient.get('/home/admin');
  return res.data;
}

export async function resolveReportAdmin({ reportId, setId, hideSet, status }) {
  const res = await apiClient.patch(`/home/admin/reports/${reportId}`, {
    setId,
    hideSet,
    status,
  });
  return res.data;
}

export async function updateUserRoleAdmin(userId, nextRole) {
  const res = await apiClient.patch(`/home/admin/users/${userId}/role`, {
    role: nextRole,
  });
  return res.data;
}

export async function toggleSetHiddenAdmin(setId, nextHidden) {
  const res = await apiClient.patch(`/home/admin/sets/${setId}/hidden`, {
    isHidden: Boolean(nextHidden),
  });
  return res.data;
}
