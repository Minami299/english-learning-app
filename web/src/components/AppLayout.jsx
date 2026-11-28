import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { COLORS } from '../constants/colors';
import { signOut } from '../features/auth/services/authService';
import { useAuthStore } from '../store/useAuthStore';

const ROLE_LABELS = {
  user: 'Học sinh',
  teacher: 'Giáo viên',
  admin: 'Quản trị',
};

function getInitials(name, fallbackEmail) {
  const src = (name || fallbackEmail || 'HT').trim();
  const parts = src.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return src.slice(0, 2).toUpperCase();
}

function getNavItemsByRole(role) {
  const items = [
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
      to: '/sets',
      end: false,
      label: 'Bộ thẻ học',
      disabled: true,
      icon: (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 10h18" />
          <path d="M9 10v10" />
        </svg>
      ),
    },
  ];

  if (role === 'teacher' || role === 'admin') {
    items.push({
      to: '/classes',
      end: false,
      label: 'Lớp học',
      disabled: true,
      icon: (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
    });
  }

  if (role === 'admin') {
    items.push({
      to: '/admin',
      end: false,
      label: 'Quản trị',
      disabled: true,
      icon: (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      ),
    });
  }

  return items;
}

export default function AppLayout() {
  const { user, profile } = useAuthStore();
  const [loggingOut, setLoggingOut] = useState(false);

  const role = profile?.role || 'user';
  const navItems = getNavItemsByRole(role);
  const initials = getInitials(profile?.display_name, user?.email);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px', marginBottom: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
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
              <div className="font-display" style={{ fontSize: '18px', color: COLORS.graphite }}>
                Hộp Thẻ
              </div>
            </div>

            <span
              style={{
                padding: '3px 8px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: 600,
                backgroundColor: COLORS.inkSoft,
                color: COLORS.ink,
              }}
            >
              {ROLE_LABELS[role] || 'Học sinh'}
            </span>
          </div>

          <nav aria-label="Điều hướng chính" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {navItems.map((item) =>
              item.disabled ? (
                <div key={item.to} className="nav-link nav-link-disabled">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  <span
                    style={{
                      fontSize: '11px',
                      padding: '2px 6px',
                      borderRadius: '6px',
                      backgroundColor: COLORS.paper,
                      color: COLORS.muted,
                    }}
                  >
                    Sắp có
                  </span>
                </div>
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
          </nav>
        </div>

        {/* Account footer */}
        <div
          style={{
            borderTop: `1px solid ${COLORS.border}`,
            paddingTop: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0 4px' }}>
            <div
              className="font-display"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: COLORS.inkSoft,
                border: `1px solid ${COLORS.inkBorder}`,
                color: COLORS.ink,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
                flexShrink: 0,
              }}
            >
              {initials}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: COLORS.graphite,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {profile?.display_name || user?.email}
              </div>
              <div
                style={{
                  fontSize: '12px',
                  color: COLORS.muted,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                @{profile?.username || 'user'}
              </div>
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

      <main className="app-main">
        <div className="app-container">
          <Outlet />
        </div>
      </main>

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
          {navItems[0].icon}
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
