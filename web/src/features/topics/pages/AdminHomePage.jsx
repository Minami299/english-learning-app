import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { COLORS } from '../../../constants/colors';
import { useAuthStore } from '../../../store/useAuthStore';
import {
  fetchAdminHomeData,
  resolveReportAdmin,
  toggleSetHiddenAdmin,
  updateUserRoleAdmin,
} from '../services/topicService';

const ROLE_FILTERS = [
  { value: 'all', label: 'Tất cả' },
  { value: 'user', label: 'Người dùng' },
  { value: 'admin', label: 'Quản trị' },
];

function formatDateShort(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

export default function AdminHomePage({ setSearchCatalog }) {
  const { user, profile } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('all');
  const [busyId, setBusyId] = useState('');
  const [actionNotice, setActionNotice] = useState({ type: '', text: '' });

  const [data, setData] = useState({
    users: [],
    sets: [],
    reports: [],
    openReports: [],
    stats: {
      totalUsers: 0,
      totalSets: 0,
      totalClasses: 0,
      openReportsCount: 0,
    },
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchAdminHomeData();
      setData(result);
    } catch (error) {
      console.warn('[AdminHomePage]', error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Register sets and users into topbar search dropdown
  useEffect(() => {
    if (!setSearchCatalog) return;
    const items = [
      ...data.sets.map((s) => ({
        id: `set-${s.id}`,
        type: 'set',
        title: s.title,
        subtitle: s.owner?.username || 'user',
        meta: s.is_hidden ? 'Đang ẩn' : 'Hiển thị',
        description: s.visibility || '',
        anchor: 'reports-section',
      })),
      ...data.users.map((u) => ({
        id: `user-${u.id}`,
        type: 'user',
        title: u.display_name || u.username,
        subtitle: `@${u.username}`,
        meta: u.role === 'admin' ? 'Quản trị viên' : 'Người dùng',
        description: '',
        anchor: 'users-section',
      })),
    ];
    setSearchCatalog(items);
  }, [data.sets, data.users, setSearchCatalog]);

  const filteredUsers = useMemo(() => {
    return data.users.filter((u) => roleFilter === 'all' || u.role === roleFilter);
  }, [data.users, roleFilter]);

  const filteredSets = data.sets;

  const handleResolveReport = async (report, { hideSet, status }) => {
    setBusyId(report.id);
    setActionNotice({ type: '', text: '' });
    try {
      await resolveReportAdmin({
        reportId: report.id,
        setId: report.set_id,
        hideSet,
        status,
        adminId: user?.id,
      });
      setActionNotice({
        type: 'success',
        text: hideSet
          ? 'Đã ẩn bộ thẻ vi phạm và đóng báo cáo.'
          : 'Đã bỏ qua báo cáo.',
      });
      await loadData();
    } catch (error) {
      setActionNotice({
        type: 'error',
        text: error.message || 'Không thể xử lý báo cáo lúc này.',
      });
    } finally {
      setBusyId('');
    }
  };

  const handleRoleChange = async (targetUserId, nextRole) => {
    setBusyId(targetUserId);
    setActionNotice({ type: '', text: '' });
    try {
      await updateUserRoleAdmin(targetUserId, nextRole);
      setData((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === targetUserId ? { ...u, role: nextRole } : u
        ),
      }));
      setActionNotice({
        type: 'success',
        text: `Đã cập nhật vai trò người dùng thành "${nextRole}".`,
      });
    } catch (error) {
      setActionNotice({
        type: 'error',
        text: error.message || 'Không cập nhật được vai trò người dùng.',
      });
    } finally {
      setBusyId('');
    }
  };

  const handleToggleHidden = async (set) => {
    setBusyId(set.id);
    setActionNotice({ type: '', text: '' });
    try {
      await toggleSetHiddenAdmin(set.id, !set.is_hidden);
      setData((prev) => ({
        ...prev,
        sets: prev.sets.map((s) =>
          s.id === set.id ? { ...s, is_hidden: !s.is_hidden } : s
        ),
      }));
      setActionNotice({
        type: 'success',
        text: !set.is_hidden ? 'Đã ẩn bộ thẻ khỏi hệ thống.' : 'Đã hiển thị lại bộ thẻ.',
      });
    } catch (error) {
      setActionNotice({
        type: 'error',
        text: error.message || 'Không thay đổi được trạng thái bộ thẻ.',
      });
    } finally {
      setBusyId('');
    }
  };

  return (
    <>
      {/* Admin Header & System KPIs */}
      <section className="ht-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <h1 className="font-display" style={{ margin: 0, fontSize: '28px', lineHeight: '36px', color: COLORS.graphite }}>
            Trung tâm Quản trị · {profile?.display_name || 'Admin'}
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: '15px', color: COLORS.muted }}>
            Kiểm duyệt báo cáo vi phạm, ẩn nội dung không phù hợp và phân quyền tài khoản toàn hệ thống.
          </p>
        </div>

        <div className="ql-kpi-grid-4">
          <div style={{ padding: '16px', borderRadius: '14px', backgroundColor: COLORS.surfaceSubtle, border: `1px solid ${COLORS.border}` }}>
            <div style={{ fontSize: '13px', color: COLORS.muted }}>Tổng người dùng</div>
            <div className="font-display" style={{ fontSize: '28px', color: COLORS.graphite, marginTop: '4px' }}>
              {data.stats.totalUsers}
            </div>
          </div>

          <div style={{ padding: '16px', borderRadius: '14px', backgroundColor: COLORS.surfaceSubtle, border: `1px solid ${COLORS.border}` }}>
            <div style={{ fontSize: '13px', color: COLORS.muted }}>Tổng bộ thẻ học</div>
            <div className="font-display" style={{ fontSize: '28px', color: COLORS.ink, marginTop: '4px' }}>
              {data.stats.totalSets}
            </div>
          </div>

          <div style={{ padding: '16px', borderRadius: '14px', backgroundColor: COLORS.surfaceSubtle, border: `1px solid ${COLORS.border}` }}>
            <div style={{ fontSize: '13px', color: COLORS.muted }}>Lớp học đang hoạt động</div>
            <div className="font-display" style={{ fontSize: '28px', color: COLORS.graphite, marginTop: '4px' }}>
              {data.stats.totalClasses}
            </div>
          </div>

          <div
            style={{
              padding: '16px',
              borderRadius: '14px',
              backgroundColor: data.stats.openReportsCount > 0 ? COLORS.wrongBg : COLORS.correctBg,
              border: `1px solid ${data.stats.openReportsCount > 0 ? COLORS.wrong : COLORS.correct}`,
            }}
          >
            <div style={{ fontSize: '13px', color: data.stats.openReportsCount > 0 ? COLORS.wrongText : COLORS.correctText }}>
              Báo cáo chờ xử lý
            </div>
            <div
              className="font-display"
              style={{
                fontSize: '28px',
                color: data.stats.openReportsCount > 0 ? COLORS.wrongText : COLORS.correctText,
                marginTop: '4px',
              }}
            >
              {data.stats.openReportsCount}
            </div>
          </div>
        </div>

        {actionNotice.text ? (
          <div className={`ht-alert ${actionNotice.type === 'success' ? 'ht-alert-success' : 'ht-alert-error'}`}>
            <span>{actionNotice.text}</span>
          </div>
        ) : null}
      </section>

      {/* Moderation Queue: Open Reports */}
      <section id="reports-section" className="ql-section">
        <div className="ql-section-head">
          <h2 className="ql-section-title">Hàng đợi kiểm duyệt nội dung</h2>
          <span style={{ fontSize: '13px', color: COLORS.muted }}>
            {data.openReports.length} báo cáo đang mở
          </span>
        </div>

        {loading ? (
          <div className="ht-card" style={{ padding: '24px', color: COLORS.muted, fontSize: '14px' }}>
            Đang tải danh sách báo cáo...
          </div>
        ) : data.openReports.length === 0 ? (
          <div className="ht-card" style={{ padding: '22px', fontSize: '14px', color: COLORS.muted }}>
            Không có báo cáo vi phạm nào đang chờ xử lý.
          </div>
        ) : (
          <div className="ql-table-wrap">
            <table className="ql-table">
              <thead>
                <tr>
                  <th>Bộ thẻ bị báo cáo</th>
                  <th>Người báo cáo</th>
                  <th>Lý do</th>
                  <th>Ngày gửi</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {data.openReports.map((rep) => (
                  <tr key={rep.id}>
                    <td style={{ fontWeight: 600 }}>{rep.study_sets?.title || 'Bộ thẻ'}</td>
                    <td>@{rep.reporter?.username || '—'}</td>
                    <td>{rep.reason}</td>
                    <td style={{ color: COLORS.muted }}>{formatDateShort(rep.created_at)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          disabled={busyId === rep.id}
                          onClick={() =>
                            handleResolveReport(rep, { hideSet: true, status: 'resolved' })
                          }
                          className="ql-chip-btn"
                          style={{ borderColor: COLORS.wrong, color: COLORS.wrongText }}
                        >
                          Ẩn bộ thẻ & Đóng
                        </button>
                        <button
                          type="button"
                          disabled={busyId === rep.id}
                          onClick={() =>
                            handleResolveReport(rep, { hideSet: false, status: 'dismissed' })
                          }
                          className="ql-chip-btn"
                        >
                          Bỏ qua
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* User Management Table */}
      <section id="users-section" className="ql-section">
        <div className="ql-section-head">
          <h2 className="ql-section-title">Quản lý người dùng</h2>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {ROLE_FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setRoleFilter(f.value)}
                className={`ql-chip-btn ${roleFilter === f.value ? 'ql-chip-active' : ''}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="ql-table-wrap">
          <table className="ql-table">
            <thead>
              <tr>
                <th>Tên hiển thị</th>
                <th>Username</th>
                <th>Ngày tạo</th>
                <th>Vai trò</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ color: COLORS.muted, textAlign: 'center', padding: '20px' }}>
                    Không tìm thấy người dùng phù hợp với bộ lọc hiện tại.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isSelf = u.id === user?.id;
                  return (
                    <tr key={u.id}>
                      <td style={{ fontWeight: 600 }}>
                        {u.display_name}
                        {isSelf ? (
                          <span style={{ marginLeft: '6px', fontSize: '12px', color: COLORS.ink }}>
                            (Bạn)
                          </span>
                        ) : null}
                      </td>
                      <td style={{ color: COLORS.muted }}>@{u.username}</td>
                      <td style={{ color: COLORS.muted }}>{formatDateShort(u.created_at)}</td>
                      <td>
                        <select
                          aria-label={`Vai trò của ${u.display_name}`}
                          disabled={isSelf || busyId === u.id}
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          className="ql-select"
                        >
                          <option value="user">user (Người dùng)</option>
                          <option value="admin">admin (Quản trị)</option>
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Study Sets Moderation */}
      <section className="ql-section">
        <div className="ql-section-head">
          <h2 className="ql-section-title">Bộ thẻ gần đây trên hệ thống</h2>
          <span style={{ fontSize: '13px', color: COLORS.muted }}>
            {filteredSets.length} bộ thẻ
          </span>
        </div>

        <div className="ql-table-wrap">
          <table className="ql-table">
            <thead>
              <tr>
                <th>Tiêu đề</th>
                <th>Tác giả</th>
                <th>Chế độ</th>
                <th>Trạng thái</th>
                <th>Kiểm duyệt</th>
              </tr>
            </thead>
            <tbody>
              {filteredSets.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ color: COLORS.muted, textAlign: 'center', padding: '20px' }}>
                    Chưa có bộ thẻ nào trên hệ thống.
                  </td>
                </tr>
              ) : (
                filteredSets.map((set) => (
                  <tr key={set.id}>
                    <td style={{ fontWeight: 600 }}>{set.title}</td>
                    <td style={{ color: COLORS.muted }}>@{set.owner?.username || '—'}</td>
                    <td>{set.visibility}</td>
                    <td>
                      <span
                        style={{
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 600,
                          backgroundColor: set.is_hidden ? COLORS.wrongBg : COLORS.correctBg,
                          color: set.is_hidden ? COLORS.wrongText : COLORS.correctText,
                        }}
                      >
                        {set.is_hidden ? 'Đang ẩn' : 'Hiển thị'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        disabled={busyId === set.id}
                        onClick={() => handleToggleHidden(set)}
                        className="ql-chip-btn"
                      >
                        {set.is_hidden ? 'Hiện lại' : 'Ẩn bộ thẻ'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
