import { supabase } from '../../../lib/supabase';

function mapSetRow(row) {
  return {
    ...row,
    cardCount: row.cards?.[0]?.count ?? 0,
    owner: row.profiles || null,
  };
}

/**
 * Unified data loader for User Home Page (study sets, Leitner boxes,
 * joined classes, and classes created/managed by this user).
 */
export async function fetchUserHomeData(userId) {
  const nowIso = new Date().toISOString();

  const [
    ownedSetsRes,
    publicSetsRes,
    sessionsRes,
    progressRes,
    membershipsRes,
    managedClassesRes,
  ] = await Promise.all([
    supabase
      .from('study_sets')
      .select(
        'id, owner_id, title, description, term_lang, def_lang, visibility, is_hidden, updated_at, cards(count), profiles(id, username, display_name)'
      )
      .eq('owner_id', userId)
      .order('updated_at', { ascending: false })
      .limit(12),
    supabase
      .from('study_sets')
      .select(
        'id, owner_id, title, description, term_lang, def_lang, visibility, is_hidden, updated_at, cards(count), profiles(id, username, display_name)'
      )
      .eq('visibility', 'public')
      .eq('is_hidden', false)
      .order('created_at', { ascending: false })
      .limit(12),
    supabase
      .from('study_sessions')
      .select(
        'id, set_id, mode, score, total, duration_seconds, created_at, study_sets(id, title, term_lang, def_lang, visibility, cards(count), profiles(username, display_name))'
      )
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(6),
    supabase
      .from('card_progress')
      .select('card_id, box, correct_count, wrong_count, next_review_at')
      .eq('user_id', userId),
    supabase
      .from('class_members')
      .select(
        'class_id, joined_at, classes(id, name, description, join_code, teacher_id, profiles(display_name, username))'
      )
      .eq('user_id', userId)
      .order('joined_at', { ascending: false }),
    supabase
      .from('classes')
      .select(
        'id, teacher_id, name, description, join_code, created_at, class_members(count), class_sets(count)'
      )
      .eq('teacher_id', userId)
      .order('created_at', { ascending: false }),
  ]);

  const progressRows = progressRes.data || [];
  const boxCounts = [0, 0, 0, 0, 0];
  let dueCount = 0;

  for (const row of progressRows) {
    const boxIdx = Math.max(1, Math.min(5, Number(row.box) || 1)) - 1;
    boxCounts[boxIdx] += 1;
    if (!row.next_review_at || row.next_review_at <= nowIso) {
      dueCount += 1;
    }
  }

  return {
    ownedSets: (ownedSetsRes.data || []).map(mapSetRow),
    publicSets: (publicSetsRes.data || []).map(mapSetRow),
    recentSessions: sessionsRes.data || [],
    joinedClasses: (membershipsRes.data || []).map((m) => ({
      ...m.classes,
      joined_at: m.joined_at,
    })),
    managedClasses: (managedClassesRes.data || []).map((c) => ({
      ...c,
      memberCount: c.class_members?.[0]?.count ?? 0,
      setCount: c.class_sets?.[0]?.count ?? 0,
    })),
    boxCounts,
    dueCount,
    totalTrackedCards: progressRows.length,
  };
}

export async function joinClassByCode(code) {
  const trimmed = String(code || '').trim().toUpperCase();
  if (!trimmed) {
    throw new Error('Chưa nhập mã lớp. Nhập mã gồm 6 ký tự được chia sẻ.');
  }
  const { data, error } = await supabase.rpc('join_class', { p_code: trimmed });
  if (error) {
    throw new Error(error.message || 'Mã lớp không hợp lệ. Kiểm tra lại ký tự vừa nhập.');
  }
  return data;
}

/**
 * Data loader & Moderation actions for Admin Home Page.
 */
export async function fetchAdminHomeData() {
  const [profilesRes, setsRes, classesCountRes, reportsRes] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, username, display_name, role, created_at')
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('study_sets')
      .select(
        'id, owner_id, title, visibility, is_hidden, created_at, cards(count), profiles(username, display_name)'
      )
      .order('created_at', { ascending: false })
      .limit(20),
    supabase.from('classes').select('id', { count: 'exact', head: true }),
    supabase
      .from('reports')
      .select(
        'id, reporter_id, set_id, reason, status, created_at, study_sets(id, title, is_hidden), reporter:profiles!reports_reporter_id_fkey(username, display_name)'
      )
      .order('created_at', { ascending: false })
      .limit(30),
  ]);

  const users = profilesRes.data || [];
  const sets = (setsRes.data || []).map(mapSetRow);
  const reports = reportsRes.data || [];
  const openReports = reports.filter((r) => r.status === 'open');

  return {
    users,
    sets,
    reports,
    openReports,
    stats: {
      totalUsers: users.length,
      totalSets: sets.length,
      totalClasses: classesCountRes.count ?? 0,
      openReportsCount: openReports.length,
    },
  };
}

export async function resolveReportAdmin({ reportId, setId, hideSet, status, adminId }) {
  if (hideSet && setId) {
    const { error: hideErr } = await supabase
      .from('study_sets')
      .update({ is_hidden: true })
      .eq('id', setId);
    if (hideErr) throw hideErr;
  }

  const { data, error } = await supabase
    .from('reports')
    .update({
      status,
      resolved_by: adminId,
      resolved_at: new Date().toISOString(),
    })
    .eq('id', reportId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateUserRoleAdmin(userId, nextRole) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ role: nextRole })
    .eq('id', userId)
    .select('id, username, display_name, role, created_at')
    .single();

  if (error) throw error;
  return data;
}

export async function toggleSetHiddenAdmin(setId, nextHidden) {
  const { data, error } = await supabase
    .from('study_sets')
    .update({ is_hidden: Boolean(nextHidden) })
    .eq('id', setId)
    .select('id, is_hidden')
    .single();

  if (error) throw error;
  return data;
}
