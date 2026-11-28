import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { COLORS } from '../../../constants/colors';
import { useAuthStore } from '../../../store/useAuthStore';
import AdminHomePage from './AdminHomePage';
import UserHomePage from './UserHomePage';

export default function HomePage() {
  const { profile, profileLoading } = useAuthStore();
  const outletCtx = useOutletContext() || {};
  const { searchQuery = '', setSearchQuery } = outletCtx;

  if (profileLoading && !profile) {
    return (
      <div className="ht-card" style={{ padding: '32px', textAlign: 'center', color: COLORS.muted, fontSize: '15px' }}>
        Đang tải không gian làm việc...
      </div>
    );
  }

  if (profile?.role === 'admin') {
    return <AdminHomePage searchQuery={searchQuery} setSearchQuery={setSearchQuery} />;
  }

  return <UserHomePage searchQuery={searchQuery} setSearchQuery={setSearchQuery} />;
}
