import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import { COLORS } from './constants/colors';
import AuthPage, { ResetPasswordPage } from './features/auth/pages/AuthPage';
import HomePage from './features/topics/pages/HomePage';
import { useAuthStore } from './store/useAuthStore';

export default function App() {
  const { user, isRecoveryMode, isInitialized, initAuth } = useAuthStore();

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  if (!isInitialized) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: COLORS.paper,
          color: COLORS.muted,
          fontSize: '15px',
        }}
      >
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route
          path="/auth"
          element={
            user && !isRecoveryMode ? (
              <Navigate to="/" replace />
            ) : (
              <AuthPage />
            )
          }
        />

        {user && !isRecoveryMode ? (
          <Route element={<AppLayout />}>
            <Route path="/" element={<HomePage />} />
          </Route>
        ) : null}

        <Route
          path="*"
          element={
            isRecoveryMode ? (
              <Navigate to="/reset-password" replace />
            ) : (
              <Navigate to={user ? '/' : '/auth'} replace />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
