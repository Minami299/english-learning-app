import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { COLORS } from '../constants/colors';
import { signOut } from '../features/auth/services/authService';
import { useAuthStore } from '../store/useAuthStore';

const ROLE_LABELS = {
  user: 'Người dùng',
  admin: 'Quản trị viên',
};

function getInitials(name, fallbackEmail) {
  const src = (name || fallbackEmail || 'HT').trim();
  const parts = src.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return src.slice(0, 2).toUpperCase();
}

function getSidebarGroups(role) {
  if (role === 'admin') {
    return [
      {
        title: 'Quản trị hệ thống',
        items: [
          {
            to: '/',
            end: true,
            label: 'Tổng quan',
            icon: (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
              </svg>
            ),
          },
          {
            to: '#reports',
            anchor: 'reports-section',
            label: 'Kiểm duyệt nội dung',
            icon: (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            ),
          },
          {
            to: '#users',
            anchor: 'users-section',
            label: 'Quản lý người dùng',
            icon: (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            ),
          },
        ],
      },
    ];
  }

  const base = [
    {
      title: 'Học tập',
      items: [
        {
          to: '/',
          end: true,
          label: 'Trang chủ',
          icon: (
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 10.5L12 3l9 7.5" />
              <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
            </svg>
          ),
        },
        {
          to: '#library',
          anchor: 'sets-section',
          label: 'Thư viện bộ thẻ',
          icon: (
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <path d="M3 10h18" />
              <path d="M9 10v10" />
            </svg>
          ),
        },
        {
          to: '#classes',
          anchor: 'classes-section',
          label: 'Lớp học của tôi',
          icon: (
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          ),
        },
      ],
    },
  ];

  return base;
}

export default function AppLayout() {
  const { user, profile } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  const role = profile?.role || 'user';
  const sidebarGroups = getSidebarGroups(role);
  const initials = getInitials(profile?.display_name, user?.email);

  const scrollToSection = (anchorId) => {
    const el = document.getElementById(anchorId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut();
    } finally {
      setLoggingOut(false);
    }
  };

  const searchPlaceholder =
    role === 'admin'
      ? 'Tìm người dùng, bộ thẻ hoặc lý do báo cáo...'
      : 'Tìm kiếm bộ thẻ học, lớp học hoặc chủ đề công khai...';

  return (
    <div className="ql-shell">
      {/* Quizlet-style Sticky Top Header */}
      <header className="ql-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          <div
            className="font-display"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '9px',
              backgroundColor: COLORS.ink,
              color: COLORS.white,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '15px',
            }}
          >
            HT
          </div>
          <span className="font-display" style={{ fontSize: '19px', color: COLORS.graphite }}>
            Hộp Thẻ
          </span>
        </div>

        {/* Global Search Bar */}
        <div className="ql-search-wrap">
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke={COLORS.muted}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ position: 'absolute', left: '14px', pointerEvents: 'none' }}
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            aria-label="Tìm kiếm"
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="ql-search-input"
          />
          {searchQuery ? (
            <button
              type="button"
              aria-label="Xóa từ khóa tìm kiếm"
              onClick={() => setSearchQuery('')}
              style={{
                position: 'absolute',
                right: '8px',
                width: '28px',
                height: '28px',
                borderRadius: '999px',
                border: 'none',
                background: 'transparent',
                color: COLORS.muted,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          ) : null}
        </div>

        {/* Right Utility Cluster */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          <span
            style={{
              padding: '5px 10px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 600,
              backgroundColor: COLORS.inkSoft,
              border: `1px solid ${COLORS.inkBorder}`,
              color: COLORS.ink,
            }}
          >
            {ROLE_LABELS[role] || 'Người học'}
          </span>

          <div
            className="font-display"
            title={`${profile?.display_name || user?.email || ''} (@${profile?.username || ''})`}
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '999px',
              backgroundColor: COLORS.ink,
              color: COLORS.white,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '13px',
            }}
          >
            {initials}
          </div>
        </div>
      </header>

      {/* Body: Left Sidebar + Main Dashboard Content */}
      <div className="ql-body">
        <aside className="ql-sidebar">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {sidebarGroups.map((group) => (
              <div key={group.title} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ padding: '0 14px 4px', fontSize: '12px', fontWeight: 600, color: COLORS.muted }}>
                  {group.title}
                </div>
                {group.items.map((item) =>
                  item.anchor ? (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => scrollToSection(item.anchor)}
                      className="nav-link"
                      style={{ border: 'none', background: 'transparent', width: '100%' }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                        {item.icon}
                        <span>{item.label}</span>
                      </span>
                    </button>
                  ) : (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `nav-link ${isActive ? 'nav-link-active' : ''}`
                      }
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                        {item.icon}
                        <span>{item.label}</span>
                      </span>
                    </NavLink>
                  )
                )}
              </div>
            ))}
          </div>

          <div style={{ borderTop: `1px solid ${COLORS.border}`, paddingTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ padding: '0 6px' }}>
              <div style={{ fontSize: '14px', fontWeight: 600, color: COLORS.graphite, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {profile?.display_name || user?.email}
              </div>
              <div style={{ fontSize: '12px', color: COLORS.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                @{profile?.username || 'user'}
              </div>
            </div>

            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogout}
              className="ht-btn ht-btn-danger"
              style={{ width: '100%', minHeight: '42px', fontSize: '14px', borderRadius: '12px' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>{loggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
            </button>
          </div>
        </aside>

        <main className="ql-main">
          <div className="ql-container">
            <Outlet context={{ searchQuery, setSearchQuery }} />
          </div>
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav className="app-mobile-tabbar" aria-label="Điều hướng di động">
        <NavLink
          to="/"
          end
          style={({ isActive }) => ({
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: '88px',
            minHeight: '48px',
            gap: '3px',
            textDecoration: 'none',
            fontSize: '12px',
            fontWeight: isActive ? 600 : 400,
            color: isActive ? COLORS.ink : COLORS.muted,
          })}
        >
          {sidebarGroups[0].items[0].icon}
          <span>Trang chủ</span>
        </NavLink>

        <button
          type="button"
          disabled={loggingOut}
          onClick={handleLogout}
          style={{
            background: 'none',
            border: 'none',
            minWidth: '88px',
            minHeight: '48px',
            color: COLORS.wrongText,
            fontSize: '12px',
            fontWeight: 500,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '3px',
            cursor: 'pointer',
          }}
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span>Đăng xuất</span>
        </button>
      </nav>
    </div>
  );
}
