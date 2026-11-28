import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppButton from '../../../components/AppButton';
import { COLORS } from '../../../constants/colors';
import { useAuthStore } from '../../../store/useAuthStore';
import {
  requestPasswordReset,
  signInWithEmail,
  signUpWithEmail,
  updatePassword,
} from '../services/authService';

function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function mapAuthError(rawMessage, mode) {
  const msg = String(rawMessage || '').toLowerCase();
  if (msg.includes('invalid login credentials')) {
    return 'Email hoặc mật khẩu chưa đúng. Kiểm tra lại thông tin vừa nhập.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Email chưa được xác nhận. Mở hộp thư và bấm liên kết xác nhận trước khi đăng nhập.';
  }
  if (msg.includes('already registered') || msg.includes('already been registered')) {
    return 'Email này đã có tài khoản. Chuyển sang tab Đăng nhập để tiếp tục.';
  }
  if (msg.includes('password should be at least')) {
    return 'Mật khẩu cần ít nhất 6 ký tự. Nhập thêm ký tự để tiếp tục.';
  }
  if (msg.includes('same_password') || msg.includes('different from the old password')) {
    return 'Mật khẩu mới trùng với mật khẩu cũ. Hãy chọn mật khẩu khác.';
  }
  if (msg.includes('rate limit') || msg.includes('too many requests')) {
    return 'Gửi yêu cầu quá nhanh. Đợi khoảng một phút rồi thử lại.';
  }
  if (msg.includes('database error saving new user')) {
    return 'Không tạo được hồ sơ người dùng trong cơ sở dữ liệu. Kiểm tra lại trigger handle_new_user trên Supabase.';
  }
  if (mode === 'forgot') {
    return 'Không gửi được email đặt lại mật khẩu lúc này. Kiểm tra lại địa chỉ email và thử lại.';
  }
  if (mode === 'reset') {
    return 'Không cập nhật được mật khẩu mới. Liên kết khôi phục có thể đã hết hạn, hãy yêu cầu liên kết mới.';
  }
  return mode === 'register'
    ? 'Không tạo được tài khoản lúc này. Kiểm tra kết nối mạng và thử lại.'
    : 'Không đăng nhập được lúc này. Kiểm tra kết nối mạng và thử lại.';
}

/* ---------- Consistent 24x24 Outline SVG Icons ---------- */
function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c1.5-3.8 4.5-5.5 8-5.5s6.5 1.7 8 5.5" />
    </svg>
  );
}

function EyeIcon({ visible }) {
  if (visible) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-6.94" />
        <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function AlertIcon({ type }) {
  if (type === 'success') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '1px' }}>
        <circle cx="12" cy="12" r="10" />
        <polyline points="9 12 11.2 14.2 15.5 9.8" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '1px' }}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

const MINI_LEITNER = [
  { n: 1, count: 14, fill: '#EAECF8', border: '#C5CBF0', text: '#1F2BB8' },
  { n: 2, count: 19, fill: '#D3D9F4', border: '#A3B0E8', text: '#1A249E' },
  { n: 3, count: 24, fill: '#ABB6EC', border: '#7B8CE0', text: '#131B7A' },
  { n: 4, count: 18, fill: '#6878D4', border: '#4657C2', text: '#FFFFFF' },
  { n: 5, count: 47, fill: '#1F2BB8', border: '#161F8A', text: '#FFFFFF' },
];

const SHOWCASE_BENEFITS = [
  '5 hộp Leitner tự động giãn cách lịch ôn theo trí nhớ',
  'Hỗ trợ vai trò Học sinh, Giáo viên và quản lý lớp học',
  'Đồng bộ dữ liệu xuyên suốt giữa Web và ứng dụng di động',
];

function EditorialShowcase() {
  return (
    <aside className="auth-showcase" aria-label="Giới thiệu Hộp Thẻ">
      {/* Brand Lockup */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          className="font-display"
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '10px',
            backgroundColor: COLORS.ink,
            color: COLORS.white,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '16px',
          }}
        >
          HT
        </div>
        <div>
          <div className="font-display" style={{ fontSize: '20px', color: COLORS.graphite, lineHeight: 1.15 }}>
            Hộp Thẻ
          </div>
          <div style={{ fontSize: '13px', color: COLORS.muted }}>
            Lặp lại ngắt quãng 5 hộp Leitner
          </div>
        </div>
      </div>

      {/* Specimen Hero Card + 5 Mini Boxes */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '420px' }}>
        <div className="specimen-flashcard">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '13px', color: COLORS.muted }}>Thẻ mẫu · Hộp 2</span>
            <span
              style={{
                padding: '3px 10px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 600,
                backgroundColor: COLORS.inkSoft,
                border: `1px solid ${COLORS.inkBorder}`,
                color: COLORS.ink,
              }}
            >
              B2
            </span>
          </div>

          <div style={{ textAlign: 'center', padding: '12px 0' }}>
            <div className="headword-highlight">
              <span className="font-display" style={{ fontSize: '36px', lineHeight: '44px', color: COLORS.graphite }}>
                negotiate
              </span>
              <svg viewBox="0 0 220 26" preserveAspectRatio="none" aria-hidden="true">
                <path
                  d="M4 17 C 42 12, 118 11, 214 14 C 218 15, 216 22, 210 22 C 138 20, 56 23, 8 23 C 2 23, 1 18, 4 17 Z"
                  fill="#FFE14D"
                />
              </svg>
            </div>
            <div className="font-ipa" style={{ fontSize: '15px', color: COLORS.muted, marginTop: '8px' }}>
              /nɪˈɡoʊ.ʃi.eɪt/
            </div>
          </div>

          <div
            style={{
              borderTop: `1px solid ${COLORS.paper}`,
              paddingTop: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            <div style={{ fontSize: '16px', fontWeight: 600, color: COLORS.graphite }}>
              đàm phán, thương lượng
            </div>
            <div style={{ fontSize: '14px', lineHeight: '22px', color: COLORS.muted }}>
              We need to <strong style={{ color: COLORS.ink }}>negotiate</strong> the contract terms before Friday.
            </div>
          </div>
        </div>

        {/* 5 Leitner Box Progression Strip */}
        <div className="ht-card" style={{ padding: '14px 12px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
            {MINI_LEITNER.map((b) => (
              <div key={b.n} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <div
                  className="font-display"
                  style={{
                    width: '100%',
                    height: '38px',
                    borderRadius: '8px',
                    backgroundColor: b.fill,
                    border: `1.5px solid ${b.border}`,
                    color: b.text,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '15px',
                  }}
                >
                  {b.count}
                </div>
                <span style={{ fontSize: '11px', color: COLORS.muted }}>Hộp {b.n}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3 Concise Benefits */}
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '420px' }}>
        {SHOWCASE_BENEFITS.map((text) => (
          <li key={text} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', color: COLORS.graphite }}>
            <span
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '6px',
                backgroundColor: COLORS.inkSoft,
                border: `1px solid ${COLORS.inkBorder}`,
                color: COLORS.ink,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

const ROLE_OPTIONS = [
  {
    value: 'user',
    label: 'Học sinh',
    hint: 'Tạo bộ thẻ và tham gia lớp bằng mã',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    ),
  },
  {
    value: 'teacher',
    label: 'Giáo viên',
    hint: 'Tạo lớp học và giao bộ thẻ cho lớp',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
];

export default function AuthPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState('user');
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrors({});
    setFormError('');
    setNotice('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setFormError('');
    setNotice('');

    const nextErrors = {};
    if (!validateEmail(email)) {
      nextErrors.email =
        'Email chưa đúng định dạng. Kiểm tra lại dấu @ và tên miền.';
    }
    if (mode === 'register' && !displayName.trim()) {
      nextErrors.displayName =
        'Chưa có tên hiển thị. Nhập tên của bạn để tiếp tục.';
    }
    if (mode !== 'forgot' && (!password || password.length < 6)) {
      nextErrors.password =
        'Mật khẩu cần ít nhất 6 ký tự. Nhập thêm ký tự để tiếp tục.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await signInWithEmail(email, password);
      } else if (mode === 'register') {
        const data = await signUpWithEmail({
          email,
          password,
          displayName,
          role,
        });
        if (!data?.session) {
          setMode('login');
          setPassword('');
          setNotice(
            'Tài khoản đã được tạo. Mở hộp thư email để xác nhận rồi đăng nhập.'
          );
        }
      } else if (mode === 'forgot') {
        await requestPasswordReset(email);
        setNotice(
          'Đã gửi liên kết đặt lại mật khẩu tới email của bạn. Mở hộp thư và bấm liên kết để tạo mật khẩu mới.'
        );
      }
    } catch (error) {
      setFormError(mapAuthError(error?.message, mode));
    } finally {
      setLoading(false);
    }
  };

  const headingText =
    mode === 'login'
      ? 'Đăng nhập Hộp Thẻ'
      : mode === 'register'
      ? 'Tạo tài khoản mới'
      : 'Khôi phục mật khẩu';

  const subtitleText =
    mode === 'login'
      ? 'Tiếp tục phiên ôn tập và quản lý bộ thẻ của bạn.'
      : mode === 'register'
      ? 'Khởi tạo hồ sơ học tập mới trong chưa đầy một phút.'
      : 'Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu.';

  const submitLabel =
    mode === 'login'
      ? 'Đăng nhập'
      : mode === 'register'
      ? 'Tạo tài khoản'
      : 'Gửi liên kết đặt lại mật khẩu';

  return (
    <div className="auth-page-grid">
      <EditorialShowcase />

      <main className="auth-form-panel">
        <div className="auth-card">
          {mode === 'forgot' ? (
            <button
              type="button"
              onClick={() => switchMode('login')}
              style={{
                alignSelf: 'flex-start',
                background: 'none',
                border: 'none',
                padding: '4px 0',
                color: COLORS.muted,
                fontSize: '14px',
                fontWeight: 500,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
              Quay lại đăng nhập
            </button>
          ) : (
            <div className="auth-tabs" role="tablist" aria-label="Chế độ xác thực">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`auth-tab ${mode === 'login' ? 'auth-tab-active' : ''}`}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => switchMode('register')}
                className={`auth-tab ${mode === 'register' ? 'auth-tab-active' : ''}`}
              >
                Đăng ký
              </button>
            </div>
          )}

          <div>
            <h1 className="font-display" style={{ margin: 0, fontSize: '26px', lineHeight: '34px', color: COLORS.graphite }}>
              {headingText}
            </h1>
            <p style={{ margin: '6px 0 0', fontSize: '14px', lineHeight: '21px', color: COLORS.muted }}>
              {subtitleText}
            </p>
          </div>

          {notice ? (
            <div className="ht-alert ht-alert-success" role="status">
              <AlertIcon type="success" />
              <span>{notice}</span>
            </div>
          ) : null}

          {formError ? (
            <div className="ht-alert ht-alert-error" role="alert">
              <AlertIcon type="error" />
              <span>{formError}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {mode === 'register' ? (
              <>
                <div className="ht-field">
                  <label htmlFor="auth-display-name" className="ht-label">
                    Tên hiển thị
                  </label>
                  <div className="ht-input-shell">
                    <span className="ht-input-icon" aria-hidden="true">
                      <UserIcon />
                    </span>
                    <input
                      id="auth-display-name"
                      type="text"
                      autoComplete="name"
                      placeholder="Ví dụ: Nguyễn Minh"
                      value={displayName}
                      onChange={(e) => {
                        setDisplayName(e.target.value);
                        if (errors.displayName) setErrors((prev) => ({ ...prev, displayName: '' }));
                      }}
                      className={`ht-input ht-input-has-left ${errors.displayName ? 'ht-input-error' : ''}`}
                    />
                  </div>
                  {errors.displayName ? (
                    <span style={{ fontSize: '13px', color: COLORS.wrongText }}>{errors.displayName}</span>
                  ) : null}
                </div>

                <div className="ht-field">
                  <span className="ht-label">Vai trò tài khoản</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    {ROLE_OPTIONS.map((opt) => {
                      const active = role === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setRole(opt.value)}
                          className={`role-card ${active ? 'role-card-active' : ''}`}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                            <span style={{ color: active ? COLORS.ink : COLORS.muted, display: 'inline-flex' }}>
                              {opt.icon}
                            </span>
                            <span
                              style={{
                                width: '16px',
                                height: '16px',
                                borderRadius: '999px',
                                border: active ? `5px solid ${COLORS.ink}` : `1.5px solid ${COLORS.borderStrong}`,
                                backgroundColor: COLORS.surface,
                              }}
                            />
                          </div>
                          <div>
                            <div style={{ fontSize: '14px', fontWeight: 600, color: active ? COLORS.ink : COLORS.graphite }}>
                              {opt.label}
                            </div>
                            <div style={{ fontSize: '12px', lineHeight: '16px', color: COLORS.muted, marginTop: '2px' }}>
                              {opt.hint}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : null}

            <div className="ht-field">
              <label htmlFor="auth-email" className="ht-label">
                Email
              </label>
              <div className="ht-input-shell">
                <span className="ht-input-icon" aria-hidden="true">
                  <MailIcon />
                </span>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  placeholder="ban@congty.vn"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                    if (formError) setFormError('');
                  }}
                  className={`ht-input ht-input-has-left ${errors.email ? 'ht-input-error' : ''}`}
                />
              </div>
              {errors.email ? (
                <span style={{ fontSize: '13px', color: COLORS.wrongText }}>{errors.email}</span>
              ) : null}
            </div>

            {mode !== 'forgot' ? (
              <div className="ht-field">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <label htmlFor="auth-password" className="ht-label">
                    Mật khẩu
                  </label>
                  {mode === 'login' ? (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        color: COLORS.ink,
                        fontSize: '13px',
                        fontWeight: 500,
                        cursor: 'pointer',
                      }}
                    >
                      Quên mật khẩu?
                    </button>
                  ) : null}
                </div>

                <div className="ht-input-shell">
                  <span className="ht-input-icon" aria-hidden="true">
                    <LockIcon />
                  </span>
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    placeholder="Tối thiểu 6 ký tự"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                      if (formError) setFormError('');
                    }}
                    className={`ht-input ht-input-has-left ht-input-has-right ${errors.password ? 'ht-input-error' : ''}`}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="ht-password-toggle"
                  >
                    <EyeIcon visible={showPassword} />
                  </button>
                </div>

                {errors.password ? (
                  <span style={{ fontSize: '13px', color: COLORS.wrongText }}>{errors.password}</span>
                ) : null}
              </div>
            ) : null}

            <div style={{ marginTop: '4px' }}>
              <AppButton type="submit" title={submitLabel} loading={loading} />
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const { session, setRecoveryMode } = useAuthStore();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!newPassword || newPassword.length < 6) {
      setErrorMsg('Mật khẩu mới cần ít nhất 6 ký tự. Nhập thêm ký tự để tiếp tục.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Mật khẩu xác nhận chưa khớp. Nhập lại giống mật khẩu mới.');
      return;
    }

    setLoading(true);
    try {
      await updatePassword(newPassword);
      setRecoveryMode(false);
      setSuccessMsg('Đã cập nhật mật khẩu mới. Đang chuyển về trang chủ...');
      setTimeout(() => {
        navigate('/', { replace: true });
      }, 900);
    } catch (error) {
      setErrorMsg(mapAuthError(error?.message, 'reset'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-grid">
      <EditorialShowcase />

      <main className="auth-form-panel">
        <div className="auth-card">
          <div>
            <h1 className="font-display" style={{ margin: 0, fontSize: '26px', lineHeight: '34px', color: COLORS.graphite }}>
              Đặt lại mật khẩu
            </h1>
            <p style={{ margin: '6px 0 0', fontSize: '14px', lineHeight: '21px', color: COLORS.muted }}>
              Thiết lập mật khẩu mới để tiếp tục sử dụng tài khoản Hộp Thẻ.
            </p>
          </div>

          {!session ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="ht-alert ht-alert-error" role="alert">
                <AlertIcon type="error" />
                <span>
                  Liên kết đặt lại mật khẩu đã hết hạn hoặc không hợp lệ. Quay lại màn hình đăng nhập và chọn Quên mật khẩu để gửi lại liên kết mới.
                </span>
              </div>
              <AppButton
                title="Về màn hình đăng nhập"
                onClick={() => navigate('/auth', { replace: true })}
              />
            </div>
          ) : (
            <form onSubmit={handleReset} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {successMsg ? (
                <div className="ht-alert ht-alert-success" role="status">
                  <AlertIcon type="success" />
                  <span>{successMsg}</span>
                </div>
              ) : null}

              {errorMsg ? (
                <div className="ht-alert ht-alert-error" role="alert">
                  <AlertIcon type="error" />
                  <span>{errorMsg}</span>
                </div>
              ) : null}

              <div className="ht-field">
                <label htmlFor="reset-new-password" className="ht-label">
                  Mật khẩu mới
                </label>
                <div className="ht-input-shell">
                  <span className="ht-input-icon" aria-hidden="true">
                    <LockIcon />
                  </span>
                  <input
                    id="reset-new-password"
                    type={showNew ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Tối thiểu 6 ký tự"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    className="ht-input ht-input-has-left ht-input-has-right"
                  />
                  <button
                    type="button"
                    aria-label={showNew ? 'Ẩn mật khẩu mới' : 'Hiện mật khẩu mới'}
                    onClick={() => setShowNew((prev) => !prev)}
                    className="ht-password-toggle"
                  >
                    <EyeIcon visible={showNew} />
                  </button>
                </div>
              </div>

              <div className="ht-field">
                <label htmlFor="reset-confirm-password" className="ht-label">
                  Xác nhận mật khẩu mới
                </label>
                <div className="ht-input-shell">
                  <span className="ht-input-icon" aria-hidden="true">
                    <LockIcon />
                  </span>
                  <input
                    id="reset-confirm-password"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Nhập lại mật khẩu mới"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    className="ht-input ht-input-has-left ht-input-has-right"
                  />
                  <button
                    type="button"
                    aria-label={showConfirm ? 'Ẩn mật khẩu xác nhận' : 'Hiện mật khẩu xác nhận'}
                    onClick={() => setShowConfirm((prev) => !prev)}
                    className="ht-password-toggle"
                  >
                    <EyeIcon visible={showConfirm} />
                  </button>
                </div>
              </div>

              <AppButton type="submit" title="Cập nhật mật khẩu" loading={loading} />
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
