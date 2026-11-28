import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AppButton from '../../../components/AppButton';
import { COLORS } from '../../../constants/colors';
import { useAuthStore } from '../../../store/useAuthStore';
import { fetchUserHomeData, joinClassByCode } from '../services/topicService';

function FannedCardsIllustration() {
  return (
    <svg
      width="148"
      height="104"
      viewBox="0 0 148 104"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect
        x="14"
        y="30"
        width="56"
        height="68"
        rx="10"
        transform="rotate(-14 14 30)"
        fill="#F6F7FB"
        stroke="#C7CEFF"
        strokeWidth="1.5"
      />
      <rect
        x="48"
        y="18"
        width="58"
        height="72"
        rx="10"
        transform="rotate(-4 48 18)"
        fill="#EEF0FF"
        stroke="#4255FF"
        strokeWidth="1.5"
      />
      <rect
        x="78"
        y="12"
        width="60"
        height="76"
        rx="10"
        transform="rotate(7 78 12)"
        fill="#FFFFFF"
        stroke="#18A974"
        strokeWidth="1.8"
      />
      <circle cx="104" cy="52" r="11" fill="#18A974" />
      <path
        d="M99.5 52.2L102.6 55.3L109 48.9"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FlashcardRowIcon() {
  return (
    <div className="ql-recent-icon" aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="5" width="16" height="14" rx="2" />
        <path d="M22 7v10a2 2 0 0 1-2 2H6" />
      </svg>
    </div>
  );
}

function RecentSetRow({ set }) {
  const author = set.owner?.username || 'user';
  return (
    <button type="button" className="ql-recent-row">
      <FlashcardRowIcon />
      <div style={{ minWidth: 0, flex: 1 }}>
        <div
          style={{
            fontSize: '15px',
            fontWeight: 600,
            color: COLORS.graphite,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {set.title}
        </div>
        <div
          style={{
            fontSize: '13px',
            color: COLORS.muted,
            marginTop: '2px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {set.cardCount ?? 0} thẻ · bởi @{author}
        </div>
      </div>
    </button>
  );
}

export default function UserHomePage({ setSearchCatalog }) {
  const { user } = useAuthStore();
  const trackRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);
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

  // Register study sets and classes into topbar search dropdown
  useEffect(() => {
    if (!setSearchCatalog) return;
    const seen = new Set();
    const items = [];

    for (const s of [...data.ownedSets, ...data.publicSets]) {
      if (!s?.id || seen.has(`set-${s.id}`)) continue;
      seen.add(`set-${s.id}`);
      items.push({
        id: `set-${s.id}`,
        type: 'set',
        title: s.title,
        subtitle: s.owner?.username || 'user',
        meta: `${s.cardCount ?? 0} thuật ngữ`,
        description: s.description || '',
        anchor: 'sets-section',
      });
    }

    for (const c of [...data.managedClasses, ...data.joinedClasses]) {
      if (!c?.id || seen.has(`class-${c.id}`)) continue;
      seen.add(`class-${c.id}`);
      items.push({
        id: `class-${c.id}`,
        type: 'class',
        title: c.name,
        subtitle: c.profiles?.display_name || c.profiles?.username || 'Lớp học',
        meta: c.join_code ? `Mã ${c.join_code}` : 'Lớp học',
        description: c.description || '',
        anchor: 'classes-section',
      });
    }

    setSearchCatalog(items);
  }, [data.ownedSets, data.publicSets, data.managedClasses, data.joinedClasses, setSearchCatalog]);

  // Build Jump-back-in cards from user's owned sets first, then public sets
  const jumpBackSets = useMemo(() => {
    const seen = new Set();
    const list = [];
    const sessionBySet = new Map();

    for (const s of data.recentSessions || []) {
      if (s.set_id && !sessionBySet.has(s.set_id)) {
        sessionBySet.set(s.set_id, s);
      }
    }

    for (const item of [...data.ownedSets, ...data.publicSets]) {
      if (!item?.id || seen.has(item.id)) continue;
      seen.add(item.id);
      const sess = sessionBySet.get(item.id);
      const total = item.cardCount ?? sess?.total_cards ?? 0;
      const done = sess?.correct_count ?? 0;
      list.push({
        ...item,
        completedCount: Math.min(done, total),
        totalCards: total,
      });
      if (list.length >= 6) break;
    }

    return list;
  }, [data.ownedSets, data.publicSets, data.recentSessions]);

  const handleNextSlide = () => {
    if (!trackRef.current || jumpBackSets.length <= 1) return;
    const nextIdx = (activeSlide + 1) % jumpBackSets.length;
    setActiveSlide(nextIdx);
    trackRef.current.scrollTo({
      left: nextIdx * 476,
      behavior: 'smooth',
    });
  };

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
      {/* 1. Jump back in (Quizlet /latest Light Mode Carousel) */}
      <section id="jump-section" className="ql-section">
        <div className="ql-section-head">
          <h1 className="ql-section-title">Tiếp tục học</h1>
          {data.dueCount > 0 ? (
            <span style={{ fontSize: '13px', fontWeight: 600, color: COLORS.ink }}>
              {data.dueCount} thẻ đến hạn ôn tập
            </span>
          ) : null}
        </div>

        {loading ? (
          <div className="ql-jump-card" style={{ width: '100%' }}>
            <div style={{ fontSize: '14px', color: COLORS.muted }}>
              Đang tải dữ liệu học tập...
            </div>
          </div>
        ) : jumpBackSets.length === 0 ? (
          <div className="ql-jump-card" style={{ width: '100%', flex: '1 1 auto' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '460px' }}>
              <div style={{ fontSize: '18px', fontWeight: 700, color: COLORS.graphite }}>
                Chưa có bộ thẻ nào để tiếp tục
              </div>
              <div style={{ fontSize: '14px', color: COLORS.muted }}>
                Tạo bộ thẻ đầu tiên để bắt đầu học Flashcards, làm bài kiểm tra hoặc chơi Ghép thẻ.
              </div>
              <div>
                <AppButton
                  title="Tạo bộ thẻ mới"
                  fullWidth={false}
                  style={{ minHeight: '40px', padding: '8px 20px' }}
                  onClick={() => {}}
                />
              </div>
            </div>
            <FannedCardsIllustration />
          </div>
        ) : (
          <div className="ql-carousel-wrap">
            <div ref={trackRef} className="ql-carousel-track">
              {jumpBackSets.map((set) => {
                const percent =
                  set.totalCards > 0
                    ? Math.round((set.completedCount / set.totalCards) * 100)
                    : 0;

                return (
                  <article key={set.id} className="ql-jump-card">
                    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <div
                        style={{
                          fontSize: '18px',
                          fontWeight: 700,
                          color: COLORS.graphite,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {set.title}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div
                          style={{
                            width: '100%',
                            height: '8px',
                            borderRadius: '999px',
                            backgroundColor: COLORS.surfaceSubtle,
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${percent}%`,
                              height: '100%',
                              borderRadius: '999px',
                              backgroundColor: COLORS.ink,
                              transition: 'width 220ms ease',
                            }}
                          />
                        </div>
                        <div style={{ fontSize: '13px', color: COLORS.muted }}>
                          {set.completedCount}/{set.totalCards} thẻ đã hoàn thành
                        </div>
                      </div>

                      <div>
                        <button
                          type="button"
                          className="ht-btn ht-btn-primary"
                          style={{ minHeight: '38px', padding: '8px 22px', fontSize: '14px' }}
                        >
                          Tiếp tục
                        </button>
                      </div>
                    </div>

                    <FannedCardsIllustration />
                  </article>
                );
              })}
            </div>

            {jumpBackSets.length > 1 ? (
              <>
                <button
                  type="button"
                  aria-label="Xem bộ thẻ tiếp theo"
                  onClick={handleNextSlide}
                  className="ql-carousel-next"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginTop: '12px' }}>
                  {jumpBackSets.map((s, idx) => (
                    <span
                      key={s.id}
                      style={{
                        width: idx === activeSlide ? '16px' : '6px',
                        height: '6px',
                        borderRadius: '999px',
                        backgroundColor: idx === activeSlide ? COLORS.ink : COLORS.borderStrong,
                        transition: 'width 180ms ease, background-color 180ms ease',
                      }}
                    />
                  ))}
                </div>
              </>
            ) : null}
          </div>
        )}
      </section>

      {/* 2. Recents (Quizlet 2-column compact row grid) */}
      <section id="sets-section" className="ql-section">
        <div className="ql-section-head">
          <h2 className="ql-section-title">Gần đây</h2>
          <span style={{ fontSize: '13px', color: COLORS.muted }}>
            {data.ownedSets.length} bộ thẻ
          </span>
        </div>

        {loading ? (
          <div style={{ fontSize: '14px', color: COLORS.muted }}>Đang tải bộ thẻ của bạn...</div>
        ) : data.ownedSets.length === 0 ? (
          <div
            className="ht-card"
            style={{
              padding: '18px 20px',
              fontSize: '14px',
              color: COLORS.muted,
            }}
          >
            Bạn chưa có bộ thẻ nào trong thư viện cá nhân.
          </div>
        ) : (
          <div className="ql-recents-grid">
            {data.ownedSets.map((set) => (
              <RecentSetRow key={set.id} set={set} />
            ))}
          </div>
        )}
      </section>

      {/* 3. Classes (Managed + Joined + Join by 6-char Code) */}
      <section id="classes-section" className="ql-section">
        <div className="ql-section-head">
          <h2 className="ql-section-title">Lớp học của bạn</h2>
          <span style={{ fontSize: '13px', color: COLORS.muted }}>
            {data.managedClasses.length} lớp quản lý · {data.joinedClasses.length} lớp tham gia
          </span>
        </div>

        <div className="ql-two-col">
          <div className="ht-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {data.managedClasses.length === 0 && data.joinedClasses.length === 0 ? (
              <div style={{ fontSize: '14px', color: COLORS.muted }}>
                Bạn chưa tham gia lớp học nào. Nhập mã 6 ký tự bên cạnh để vào lớp.
              </div>
            ) : (
              <>
                {data.managedClasses.map((cls, idx) => (
                  <div
                    key={`own-${cls.id}`}
                    style={{
                      paddingTop: idx > 0 ? '12px' : 0,
                      borderTop: idx > 0 ? `1px solid ${COLORS.border}` : 'none',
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
                          ? `1px solid ${COLORS.border}`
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
                        backgroundColor: COLORS.surfaceSubtle,
                        border: `1px solid ${COLORS.border}`,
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
                Nhập mã 6 ký tự của lớp học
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
                style={{ minHeight: '46px', whiteSpace: 'nowrap' }}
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

      {/* 4. Public Study Sets */}
      {data.publicSets.length > 0 ? (
        <section className="ql-section">
          <div className="ql-section-head">
            <h2 className="ql-section-title">Khám phá bộ thẻ công khai</h2>
            <span style={{ fontSize: '13px', color: COLORS.muted }}>
              {data.publicSets.length} bộ thẻ
            </span>
          </div>

          <div className="ql-recents-grid">
            {data.publicSets.map((set) => (
              <RecentSetRow key={set.id} set={set} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
