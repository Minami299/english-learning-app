import React from 'react';
import { COLORS } from '../../../constants/colors';
import { useAuthStore } from '../../../store/useAuthStore';

const ROLE_CONFIG = {
  user: {
    label: 'Học sinh',
    summary:
      'Bạn có thể tạo bộ thẻ cá nhân, ôn lặp lại ngắt quãng qua 5 hộp Leitner và tham gia lớp học bằng mã mời.',
  },
  teacher: {
    label: 'Giáo viên',
    summary:
      'Bạn có quyền tạo lớp học, sinh mã mời cho học sinh, giao bộ thẻ và theo dõi lịch sử học của thành viên lớp.',
  },
  admin: {
    label: 'Quản trị viên',
    summary:
      'Bạn có toàn quyền kiểm duyệt bộ thẻ công khai, xử lý báo cáo vi phạm và phân quyền vai trò người dùng.',
  },
};

const LEITNER_BOXES = [
  { n: 1, fill: '#EAECF8', border: '#C5CBF0', text: '#1F2BB8', label: '1 ngày' },
  { n: 2, fill: '#D3D9F4', border: '#A3B0E8', text: '#1A249E', label: '2 ngày' },
  { n: 3, fill: '#ABB6EC', border: '#7B8CE0', text: '#131B7A', label: '4 ngày' },
  { n: 4, fill: '#6878D4', border: '#4657C2', text: '#FFFFFF', label: '7 ngày' },
  { n: 5, fill: '#1F2BB8', border: '#161F8A', text: '#FFFFFF', label: 'Vững' },
];

function formatJoinedDate(iso) {
  if (!iso) return 'Hôm nay';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Hôm nay';
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

export default function HomePage() {
  const { user, profile, profileLoading } = useAuthStore();
  const role = profile?.role || 'user';
  const roleInfo = ROLE_CONFIG[role] || ROLE_CONFIG.user;

  return (
    <>
      <header style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '12px' }}>
        <div>
          <h1 className="font-display" style={{ margin: 0, fontSize: '28px', lineHeight: '36px', color: COLORS.graphite }}>
            Chào {profile?.display_name || user?.email?.split('@')[0] || 'bạn'}
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '14px', color: COLORS.muted }}>
            Tài khoản đã xác thực và đồng bộ trực tiếp với bảng profiles trên Supabase.
          </p>
        </div>

        <span
          style={{
            padding: '5px 12px',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: 600,
            backgroundColor: COLORS.inkSoft,
            border: `1px solid ${COLORS.inkBorder}`,
            color: COLORS.ink,
          }}
        >
          {roleInfo.label}
        </span>
      </header>

      <div className="home-grid">
        {/* Left main workspace column */}
        <section className="ht-card" style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: COLORS.graphite }}>
              Không gian học tập 5 hộp Leitner
            </h2>
            <p style={{ margin: '6px 0 0', fontSize: '14px', lineHeight: '22px', color: COLORS.muted }}>
              {roleInfo.summary}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '10px' }}>
            {LEITNER_BOXES.map((b) => (
              <div key={b.n} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: '100%', maxWidth: '82px' }}>
                  <svg viewBox="0 0 64 62" style={{ width: '100%', height: 'auto', display: 'block' }} aria-hidden="true">
                    <path d="M10 14 L24 14 L28 19 L54 19 L54 24 L10 24 Z" fill={b.border} opacity="0.6" />
                    <rect x="14" y="10" width="36" height="14" rx="2.5" fill="#FFFFFF" stroke={b.border} strokeWidth="1.2" />
                    <line x1="20" y1="15" x2="40" y2="15" stroke={b.border} strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M6 22 L58 22 L55 56 C54.8 58.2 53 60 50.8 60 L13.2 60 C11 60 9.2 58.2 9 56 Z" fill={b.fill} stroke={b.border} strokeWidth="1.5" />
                    <path d="M24 22 C24 26.5 27.6 29 32 29 C36.4 29 40 26.5 40 22" fill="none" stroke={b.border} strokeWidth="1.5" />
                    <text x="32" y="47" textAnchor="middle" fill={b.text} fontSize="16" fontWeight="700" fontFamily="Bricolage Grotesque, system-ui, sans-serif">
                      0
                    </text>
                  </svg>
                </div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: COLORS.graphite, marginTop: '4px' }}>
                  Hộp {b.n}
                </div>
                <div style={{ fontSize: '11px', color: COLORS.muted }}>{b.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Right account detail column */}
        <aside className="ht-card" style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h2 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: COLORS.graphite }}>
            Hồ sơ tài khoản
          </h2>

          {profileLoading ? (
            <div style={{ fontSize: '14px', color: COLORS.muted }}>Đang đồng bộ hồ sơ...</div>
          ) : (
            <dl style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ paddingTop: '10px', borderTop: `1px solid ${COLORS.paper}` }}>
                <dt style={{ fontSize: '12px', color: COLORS.muted }}>Tên hiển thị</dt>
                <dd style={{ margin: '2px 0 0', fontSize: '14px', fontWeight: 600, color: COLORS.graphite }}>
                  {profile?.display_name || '—'}
                </dd>
              </div>
              <div style={{ paddingTop: '10px', borderTop: `1px solid ${COLORS.paper}` }}>
                <dt style={{ fontSize: '12px', color: COLORS.muted }}>Username</dt>
                <dd style={{ margin: '2px 0 0', fontSize: '14px', fontWeight: 500, color: COLORS.graphite }}>
                  @{profile?.username || '—'}
                </dd>
              </div>
              <div style={{ paddingTop: '10px', borderTop: `1px solid ${COLORS.paper}` }}>
                <dt style={{ fontSize: '12px', color: COLORS.muted }}>Email</dt>
                <dd style={{ margin: '2px 0 0', fontSize: '14px', fontWeight: 500, color: COLORS.graphite, wordBreak: 'break-all' }}>
                  {user?.email || '—'}
                </dd>
              </div>
              <div style={{ paddingTop: '10px', borderTop: `1px solid ${COLORS.paper}` }}>
                <dt style={{ fontSize: '12px', color: COLORS.muted }}>Ngày tham gia</dt>
                <dd style={{ margin: '2px 0 0', fontSize: '14px', fontWeight: 500, color: COLORS.graphite }}>
                  {formatJoinedDate(profile?.created_at)}
                </dd>
              </div>
            </dl>
          )}
        </aside>
      </div>
    </>
  );
}
