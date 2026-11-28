import React, { useCallback, useEffect, useMemo, useState } from 'react';
import AppButton from '../../../components/AppButton';
import { COLORS } from '../../../constants/colors';
import { useAuthStore } from '../../../store/useAuthStore';
import { fetchUserHomeData, joinClassByCode } from '../services/topicService';

const STUDY_MODES = [
  {
    key: 'flashcards',
    label: 'Flashcards',
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
      </svg>
    ),
  },
  {
    key: 'learn',
    label: 'Learn',
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    ),
  },
  {
    key: 'test',
    label: 'Test',
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <polyline points="9 15 11 17 15 13" />
      </svg>
    ),
  },
  {
    key: 'match',
    label: 'Match',
    icon: (
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
];

const VISIBILITY_LABELS = {
  public: 'Công khai',
  private: 'Riêng tư',
  class: 'Lớp học',
};

const LEITNER_BOXES = [
  { n: 1, fill: '#EAECF8', border: '#C5CBF0', text: '#1F2BB8', label: '1 ngày' },
  { n: 2, fill: '#D3D9F4', border: '#A3B0E8', text: '#1A249E', label: '2 ngày' },
  { n: 3, fill: '#ABB6EC', border: '#7B8CE0', text: '#131B7A', label: '4 ngày' },
  { n: 4, fill: '#6878D4', border: '#4657C2', text: '#FFFFFF', label: '7 ngày' },
  { n: 5, fill: '#1F2BB8', border: '#161F8A', text: '#FFFFFF', label: 'Vững' },
];

function StudySetCard({ set }) {
  const langPair =
    set.term_lang && set.def_lang
      ? `${set.term_lang.toUpperCase()} · ${set.def_lang.toUpperCase()}`
      : null;

  return (
    <div className="ql-set-card" role="article">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <span
            style={{
              padding: '3px 9px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 600,
              backgroundColor: COLORS.inkSoft,
              color: COLORS.ink,
            }}
          >
            {set.cardCount ?? 0} thuật ngữ
          </span>
          <span
            style={{
              fontSize: '12px',
              color: COLORS.muted,
            }}
          >
            {VISIBILITY_LABELS[set.visibility] || set.visibility}
          </span>
        </div>

        <div style={{ fontSize: '16px', fontWeight: 600, color: COLORS.graphite, lineHeight: '23px' }}>
          {set.title}
        </div>
        {set.description ? (
          <div
            style={{
              fontSize: '13px',
              color: COLORS.muted,
              lineHeight: '19px',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {set.description}
          </div>
        ) : null}
      </div>

      <div
        style={{
          paddingTop: '10px',
          borderTop: `1px solid ${COLORS.paper}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '12px',
          color: COLORS.muted,
        }}
      >
        <span>@{set.owner?.username || 'tacgia'}</span>
        {langPair ? <span>{langPair}</span> : null}
      </div>
    </div>
  );
}

export default function UserHomePage({ searchQuery = '', setSearchQuery }) {
  const { user, profile } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    ownedSets: [],
    publicSets: [],
    recentSessions: [],
    joinedClasses: [],
    managedClasses: [],
    boxCounts: [0, 0, 0, 0, 0],
    dueCount: 0,
    totalTrackedCards: 0,
  });

  const [joinCode, setJoinCode] = useState('');
  const [joining, setJoining] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');
  const [joinStatus, setJoinStatus] = useState({ type: '', text: '' });

  const handleCopyCode = (code) => {
    if (!code) return;
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? '' : prev));
    }, 1800);
  };

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const result = await fetchUserHomeData(user.id);
      setData(result);
    } catch (error) {
      console.warn('[UserHomePage]', error.message);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const q = searchQuery.trim().toLowerCase();

  const filteredOwned = useMemo(() => {
    if (!q) return data.ownedSets;
    return data.ownedSets.filter(
      (s) =>
        s.title?.toLowerCase().includes(q) ||
        s.description?.toLowerCase().includes(q)
    );
  }, [data.ownedSets, q]);

  const filteredPublic = useMemo(() => {
    if (!q) return data.publicSets;
    return data.publicSets.filter(
      (s) =>
        s.title?.toLowerCase().includes(q) ||
        s.description?.toLowerCase().includes(q)
    );
  }, [data.publicSets, q]);

  const handleJoinClass = async (e) => {
    e.preventDefault();
    setJoinStatus({ type: '', text: '' });
    setJoining(true);
    try {
      await joinClassByCode(joinCode);
      setJoinCode('');
      setJoinStatus({
        type: 'success',
        text: 'Đã tham gia lớp học thành công.',
      });
      loadData();
    } catch (error) {
      setJoinStatus({
        type: 'error',
        text: error.message,
      });
    } finally {
      setJoining(false);
    }
  };

  return (
    <>
      {/* Hero Jump-back-in Banner (Quizlet /latest style) */}
      <section className="ht-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
          <div>
            <h1 className="font-display" style={{ margin: 0, fontSize: '28px', lineHeight: '36px', color: COLORS.graphite }}>
              Chào {profile?.display_name || 'bạn'}
            </h1>
            <p style={{ margin: '6px 0 0', fontSize: '15px', color: COLORS.muted }}>
              {data.dueCount > 0
                ? `Bạn có ${data.dueCount} thẻ đến hạn ôn tập hôm nay trong 5 hộp Leitner.`
                : 'Chưa có thẻ nào đến hạn ôn. Hãy chọn một bộ thẻ hoặc tạo bộ thẻ mới để bắt đầu học.'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <AppButton
              title={data.dueCount > 0 ? 'Bắt đầu ôn tập' : 'Tạo bộ thẻ mới'}
              fullWidth={false}
              onClick={() => {}}
            />
            <AppButton
              title="Tạo lớp học"
              variant="secondary"
              fullWidth={false}
              onClick={() => {}}
            />
          </div>
        </div>

        {/* 4 Quizlet study modes from db.md study_mode enum */}
        <div className="ql-mode-grid">
          {STUDY_MODES.map((m) => (
            <button key={m.key} type="button" className="ql-mode-pill">
              <span style={{ color: COLORS.ink, display: 'inline-flex' }}>{m.icon}</span>
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        {/* 5 Leitner Boxes Progress Bar */}
        <div style={{ borderTop: `1px solid ${COLORS.paper}`, paddingTop: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '14px', fontWeight: 600, color: COLORS.graphite }}>
              Tiến độ 5 hộp Leitner
            </span>
            <span style={{ fontSize: '13px', color: COLORS.muted }}>
              {data.totalTrackedCards} thẻ đang theo dõi
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: '10px' }}>
            {LEITNER_BOXES.map((b, idx) => (
              <div
                key={b.n}
                style={{
                  borderRadius: '12px',
                  padding: '10px 8px',
                  backgroundColor: b.fill,
                  border: `1.5px solid ${b.border}`,
                  color: b.text,
                  textAlign: 'center',
                }}
              >
                <div className="font-display" style={{ fontSize: '20px', lineHeight: '24px' }}>
                  {data.boxCounts[idx] ?? 0}
                </div>
                <div style={{ fontSize: '12px', marginTop: '2px', opacity: 0.9 }}>
                  Hộp {b.n} · {b.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section: Recents / My Study Sets */}
      <section id="sets-section" className="ql-section">
        <div className="ql-section-head">
          <h2 className="ql-section-title">
            {q ? `Kết quả trong thư viện của bạn (${filteredOwned.length})` : 'Gần đây và Bộ thẻ của bạn'}
          </h2>
          <span style={{ fontSize: '13px', color: COLORS.muted }}>
            {data.ownedSets.length} bộ thẻ
          </span>
        </div>

        {loading ? (
          <div className="ht-card" style={{ padding: '24px', color: COLORS.muted, fontSize: '14px' }}>
            Đang tải bộ thẻ của bạn...
          </div>
        ) : filteredOwned.length === 0 ? (
          <div className="ht-card" style={{ padding: '22px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <div style={{ fontSize: '14px', color: COLORS.muted }}>
              {q
                ? `Không tìm thấy bộ thẻ nào khớp với "${searchQuery}". Thử tìm từ khóa ngắn hơn hoặc xóa bộ lọc.`
                : 'Bạn chưa tạo bộ thẻ nào. Tạo bộ thẻ đầu tiên để lưu thuật ngữ và luyện Flashcards, Learn, Test, Match.'}
            </div>
            {q ? (
              <button type="button" className="ql-chip-btn" onClick={() => setSearchQuery?.('')}>
                Xóa tìm kiếm
              </button>
            ) : null}
          </div>
        ) : (
          <div className="ql-set-grid">
            {filteredOwned.map((set) => (
              <StudySetCard key={set.id} set={set} />
            ))}
          </div>
        )}
      </section>

      {/* Section: Classes (Managed + Joined) + Quick Join by 6-char Code */}
      <section id="classes-section" className="ql-section">
        <div className="ql-section-head">
          <h2 className="ql-section-title">Lớp học của tôi</h2>
          <span style={{ fontSize: '13px', color: COLORS.muted }}>
            {data.managedClasses.length} lớp tự tạo · {data.joinedClasses.length} lớp đã tham gia
          </span>
        </div>

        <div className="ql-two-col">
          <div className="ht-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {data.managedClasses.length === 0 && data.joinedClasses.length === 0 ? (
              <div style={{ fontSize: '14px', color: COLORS.muted }}>
                Bạn chưa tạo hoặc tham gia lớp học nào. Tạo lớp riêng hoặc nhập mã 6 ký tự bên cạnh để tham gia.
              </div>
            ) : (
              <>
                {data.managedClasses.map((cls, idx) => (
                  <div
                    key={`own-${cls.id}`}
                    style={{
                      paddingTop: idx > 0 ? '12px' : 0,
                      borderTop: idx > 0 ? `1px solid ${COLORS.paper}` : 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '15px', fontWeight: 600, color: COLORS.graphite }}>
                          {cls.name}
                        </span>
                        <span
                          style={{
                            padding: '2px 7px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 600,
                            backgroundColor: COLORS.inkSoft,
                            color: COLORS.ink,
                          }}
                        >
                          Quản lý
                        </span>
                      </div>
                      <div style={{ fontSize: '13px', color: COLORS.muted, marginTop: '2px' }}>
                        {cls.memberCount} thành viên · {cls.setCount} bộ thẻ
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(cls.join_code)}
                      className={`ql-chip-btn ${copiedCode === cls.join_code ? 'ql-chip-active' : ''}`}
                      style={{ fontFamily: 'monospace', fontWeight: 600 }}
                    >
                      {copiedCode === cls.join_code ? 'Đã chép' : cls.join_code}
                    </button>
                  </div>
                ))}

                {data.joinedClasses.map((cls, idx) => (
                  <div
                    key={`join-${cls.id}`}
                    style={{
                      paddingTop: data.managedClasses.length > 0 || idx > 0 ? '12px' : 0,
                      borderTop:
                        data.managedClasses.length > 0 || idx > 0
                          ? `1px solid ${COLORS.paper}`
                          : 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '15px', fontWeight: 600, color: COLORS.graphite }}>
                        {cls.name}
                      </div>
                      <div style={{ fontSize: '13px', color: COLORS.muted, marginTop: '2px' }}>
                        Chủ lớp: {cls.profiles?.display_name || cls.profiles?.username || '—'}
                      </div>
                    </div>
                    <span
                      style={{
                        padding: '4px 10px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: 600,
                        backgroundColor: COLORS.paper,
                        color: COLORS.graphite,
                        fontFamily: 'monospace',
                      }}
                    >
                      {cls.join_code}
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>

          <form onSubmit={handleJoinClass} className="ht-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: COLORS.graphite }}>
                Tham gia lớp bằng mã
              </div>
              <div style={{ fontSize: '13px', color: COLORS.muted, marginTop: '2px' }}>
                Nhập mã 6 ký tự do giáo viên gửi (ví dụ: A1B2C3)
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                maxLength={8}
                placeholder="Nhập mã lớp..."
                value={joinCode}
                onChange={(e) => {
                  setJoinCode(e.target.value.toUpperCase());
                  if (joinStatus.text) setJoinStatus({ type: '', text: '' });
                }}
                className="ht-input"
                style={{ textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}
              />
              <AppButton
                type="submit"
                title="Tham gia"
                fullWidth={false}
                loading={joining}
                style={{ minHeight: '48px', whiteSpace: 'nowrap' }}
              />
            </div>

            {joinStatus.text ? (
              <div
                className={`ht-alert ${
                  joinStatus.type === 'success' ? 'ht-alert-success' : 'ht-alert-error'
                }`}
              >
                <span>{joinStatus.text}</span>
              </div>
            ) : null}
          </form>
        </div>
      </section>

      {/* Section: Discover Public Sets */}
      <section className="ql-section">
        <div className="ql-section-head">
          <h2 className="ql-section-title">Khám phá bộ thẻ công khai</h2>
          <span style={{ fontSize: '13px', color: COLORS.muted }}>
            {filteredPublic.length} bộ thẻ khả dụng
          </span>
        </div>

        {filteredPublic.length === 0 ? (
          <div className="ht-card" style={{ padding: '22px', fontSize: '14px', color: COLORS.muted }}>
            {q
              ? `Không có bộ thẻ công khai nào khớp với "${searchQuery}". Thử từ khóa khác hoặc tạo bộ thẻ của riêng bạn.`
              : 'Chưa có bộ thẻ công khai nào được chia sẻ trên hệ thống.'}
          </div>
        ) : (
          <div className="ql-set-grid">
            {filteredPublic.map((set) => (
              <StudySetCard key={set.id} set={set} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
