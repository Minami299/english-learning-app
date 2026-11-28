import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { COLORS } from '../constants/colors';
import { useAuthStore } from '../store/useAuthStore';

function getInitials(name, fallbackEmail) {
  const src = (name || fallbackEmail || 'HT').trim();
  const parts = src.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return src.slice(0, 2).toUpperCase();
}

function getSidebarConfig(role) {
  if (role === 'admin') {
    return {
      primary: [],
      sections: [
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
              anchor: 'reports-section',
              label: 'Kiểm duyệt nội dung',
              icon: (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              ),
            },
            {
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
      ],
    };
  }

  return {
    primary: [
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
        anchor: 'classes-section',
        label: 'Lớp học',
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
    sections: [
      {
        title: 'Thư viện của bạn',
        items: [
          {
            anchor: 'sets-section',
            label: 'Thẻ ghi nhớ',
            icon: (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="5" width="16" height="14" rx="2" />
                <path d="M22 7v10a2 2 0 0 1-2 2H6" />
              </svg>
            ),
          },
          {
            anchor: 'jump-section',
            label: 'Hoạt động',
            icon: (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
            ),
          },
          {
            anchor: 'sets-section',
            label: 'Bài kiểm tra',
            icon: (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <polyline points="9 15 11 17 15 13" />
              </svg>
            ),
          },
          {
            anchor: 'sets-section',
            label: 'Ghép thẻ (Match)',
            icon: (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
              </svg>
            ),
          },
        ],
      },
    ],
  };
}

export default function AppLayout() {
  const { user, profile, logout } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchCatalog, setSearchCatalog] = useState([]);
  const [createSetModalOpen, setCreateSetModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const avatarMenuRef = useRef(null);
  const searchWrapRef = useRef(null);

  const role = profile?.role || 'user';
  const sidebarConfig = getSidebarConfig(role);
  const initials = getInitials(profile?.display_name, user?.email);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (avatarMenuRef.current && !avatarMenuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
      if (searchWrapRef.current && !searchWrapRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const searchResults = normalizedQuery
    ? searchCatalog.filter(
        (item) =>
          item.title?.toLowerCase().includes(normalizedQuery) ||
          item.subtitle?.toLowerCase().includes(normalizedQuery) ||
          item.meta?.toLowerCase().includes(normalizedQuery) ||
          item.description?.toLowerCase().includes(normalizedQuery)
      )
    : searchCatalog.slice(0, 6);

  const scrollToSection = (anchorId) => {
    const el = document.getElementById(anchorId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  const searchPlaceholder =
    role === 'admin'
      ? 'Tìm người dùng, bộ thẻ hoặc báo cáo...'
      : 'Tìm kiếm bộ thẻ học...';

  const renderSidebarItem = (item) =>
    item.anchor ? (
      <button
        key={item.label}
        type="button"
        title={!sidebarOpen ? item.label : undefined}
        aria-label={item.label}
        onClick={() => scrollToSection(item.anchor)}
        className="nav-link"
      >
        {item.icon}
        <span className="nav-link-label">{item.label}</span>
      </button>
    ) : (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        title={!sidebarOpen ? item.label : undefined}
        aria-label={item.label}
        className={({ isActive }) =>
          `nav-link ${isActive ? 'nav-link-active' : ''}`
        }
      >
        {item.icon}
        <span className="nav-link-label">{item.label}</span>
      </NavLink>
    );

  return (
    <div className="ql-shell">
      {/* Pure White Sticky Topbar */}
      <header className="ql-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <button
            type="button"
            aria-label={sidebarOpen ? 'Thu gọn thanh bên' : 'Mở thanh bên'}
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="ql-icon-btn"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>

          <div
            className="font-display"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '9px',
              backgroundColor: COLORS.ink,
              color: COLORS.white,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '14px',
            }}
          >
            HT
          </div>
          <span className="font-display" style={{ fontSize: '18px', color: COLORS.graphite }}>
            Hộp Thẻ
          </span>
        </div>

        {/* Centered Pill Search Bar + Dropdown Results */}
        <div ref={searchWrapRef} className="ql-search-wrap">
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
            id="global-search"
            name="globalSearch"
            type="search"
            aria-label="Tìm kiếm"
            placeholder={searchPlaceholder}
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            className="ql-search-input"
          />
          {searchQuery ? (
            <button
              type="button"
              aria-label="Xóa từ khóa tìm kiếm"
              onClick={() => {
                setSearchQuery('');
                setSearchOpen(true);
              }}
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

          {searchOpen && (normalizedQuery || searchResults.length > 0) ? (
            <div className="ql-search-dropdown" role="listbox" aria-label="Kết quả tìm kiếm">
              <div className="ql-search-dropdown-heading">
                {normalizedQuery ? 'Kết quả phù hợp' : 'Khuyến nghị cho bạn'}
              </div>

              {searchResults.length === 0 ? (
                <div style={{ padding: '12px', fontSize: '14px', color: COLORS.muted }}>
                  Không tìm thấy bộ thẻ hoặc lớp học nào khớp với "{searchQuery}".
                </div>
              ) : (
                searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    onClick={() => {
                      setSearchOpen(false);
                      if (item.anchor) scrollToSection(item.anchor);
                    }}
                    className="ql-search-result-item"
                  >
                    <div
                      style={{
                        fontSize: '15px',
                        fontWeight: 700,
                        color: COLORS.graphite,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        width: '100%',
                      }}
                    >
                      {item.title}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '13px',
                        color: COLORS.muted,
                      }}
                    >
                      {item.type === 'class' ? (
                        <span
                          style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '999px',
                            backgroundColor: COLORS.inkSoft,
                            color: COLORS.ink,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                          </svg>
                        </span>
                      ) : (
                        <span
                          className="font-display"
                          style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '999px',
                            backgroundColor: COLORS.inkSoft,
                            color: COLORS.ink,
                            fontSize: '10px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {getInitials(item.subtitle, 'HT')}
                        </span>
                      )}
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.subtitle}
                      </span>
                      {item.meta ? (
                        <>
                          <span>·</span>
                          <span style={{ whiteSpace: 'nowrap' }}>{item.meta}</span>
                        </>
                      ) : null}
                    </div>
                  </button>
                ))
              )}
            </div>
          ) : null}
        </div>

        {/* Right Actions: + button (user) and Avatar Menu */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          {role !== 'admin' ? (
            <button
              type="button"
              aria-label="Tạo bộ thẻ học mới"
              title="Tạo bộ thẻ học mới"
              onClick={() => setCreateSetModalOpen(true)}
              className="ql-plus-btn"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          ) : null}

          <div ref={avatarMenuRef} style={{ position: 'relative' }}>
            <button
              type="button"
              aria-label="Tài khoản"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="font-display"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '999px',
                backgroundColor: COLORS.inkSoft,
                border: `1px solid ${COLORS.inkBorder}`,
                color: COLORS.ink,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              {initials}
            </button>

            {menuOpen ? (
              <div className="ql-avatar-menu" role="menu">
                <div style={{ padding: '6px 8px', borderBottom: `1px solid ${COLORS.border}` }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: COLORS.graphite, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {profile?.display_name || user?.email}
                  </div>
                  <div style={{ fontSize: '12px', color: COLORS.muted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    @{profile?.username || 'user'}
                  </div>
                </div>

                <button
                  type="button"
                  role="menuitem"
                  disabled={loggingOut}
                  onClick={handleLogout}
                  className="ht-btn ht-btn-danger"
                  style={{ width: '100%', minHeight: '38px', fontSize: '13px', borderRadius: '8px' }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  <span>{loggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {/* Body: Fixed Collapsible Icon-Rail Sidebar + Pure White Main Area */}
      <div className="ql-body">
        <aside className={`ql-sidebar ${sidebarOpen ? '' : 'ql-sidebar-collapsed'}`}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {sidebarConfig.primary.map(renderSidebarItem)}

            {sidebarConfig.primary.length > 0 && sidebarConfig.sections.length > 0 ? (
              <div className="ql-sidebar-divider" />
            ) : null}

            {sidebarConfig.sections.map((group) => (
              <div key={group.title} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div className="ql-sidebar-section-title">
                  {group.title}
                </div>
                {group.items.map(renderSidebarItem)}
              </div>
            ))}
          </div>
        </aside>

        <main className={`ql-main ${sidebarOpen ? '' : 'ql-main-expanded'}`}>
          <div className="ql-container">
            <Outlet
              context={{
                setSearchCatalog,
                createSetModalOpen,
                setCreateSetModalOpen,
              }}
            />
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
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 10.5L12 3l9 7.5" />
            <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
          </svg>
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
