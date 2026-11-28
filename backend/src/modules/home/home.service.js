import { supabaseAdmin } from '../../config/supabase.js';
import {
  CardModel,
  CardProgressModel,
  ClassMemberModel,
  ClassModel,
  ProfileModel,
  ReportModel,
  SET_VISIBILITIES,
  SET_VISIBILITY_VALUES,
  StudySessionModel,
  StudySetModel,
  TABLES,
  USER_ROLE_VALUES,
} from '../../models/index.js';

function mapSetRow(row) {
  return {
    ...row,
    cardCount: row.cards?.[0]?.count ?? 0,
    owner: row.profiles || null,
  };
}

export async function getUserHomeData(userId) {
  const nowIso = new Date().toISOString();

  const [
    ownedSetsRes,
    publicSetsRes,
    recentSessions,
    progressRows,
    membershipsRes,
    managedClassesRes,
  ] = await Promise.all([
    supabaseAdmin
      .from(TABLES.STUDY_SETS)
      .select(
        'id, owner_id, title, description, term_lang, def_lang, visibility, is_hidden, updated_at, cards(count), profiles(id, username, display_name)'
      )
      .eq('owner_id', userId)
      .order('updated_at', { ascending: false })
      .limit(12),
    supabaseAdmin
      .from(TABLES.STUDY_SETS)
      .select(
        'id, owner_id, title, description, term_lang, def_lang, visibility, is_hidden, updated_at, cards(count), profiles(id, username, display_name)'
      )
      .eq('visibility', SET_VISIBILITIES.PUBLIC)
      .eq('is_hidden', false)
      .order('created_at', { ascending: false })
      .limit(12),
    StudySessionModel.findByUser(userId, { limit: 6 }),
    CardProgressModel.findByUser(userId),
    supabaseAdmin
      .from(TABLES.CLASS_MEMBERS)
      .select(
        'class_id, joined_at, classes(id, name, description, join_code, teacher_id, profiles!classes_teacher_id_fkey(display_name, username))'
      )
      .eq('user_id', userId)
      .order('joined_at', { ascending: false }),
    supabaseAdmin
      .from(TABLES.CLASSES)
      .select(
        'id, teacher_id, name, description, join_code, created_at, class_members(count), class_sets(count)'
      )
      .eq('teacher_id', userId)
      .order('created_at', { ascending: false }),
  ]);

  if (ownedSetsRes.error) throw ownedSetsRes.error;
  if (publicSetsRes.error) throw publicSetsRes.error;
  if (membershipsRes.error) throw membershipsRes.error;
  if (managedClassesRes.error) throw managedClassesRes.error;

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
    recentSessions,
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

export async function joinClassByCode(userId, code) {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) {
    const err = new Error('Chưa nhập mã lớp. Nhập mã gồm 6 ký tự được chia sẻ.');
    err.statusCode = 400;
    throw err;
  }

  const cls = await ClassModel.findByJoinCode(normalized);
  if (!cls) {
    const err = new Error('Mã lớp không hợp lệ. Kiểm tra lại ký tự vừa nhập.');
    err.statusCode = 404;
    throw err;
  }

  await ClassMemberModel.addMember(cls.id, userId);
  return cls;
}

const MAX_CARDS_PER_SET = 500;
const MAX_CARD_FIELD_LENGTH = 2000;

export async function createStudySet(userId, payload = {}) {
  const title = typeof payload.title === 'string' ? payload.title.trim() : '';
  if (!title || title.length > 200) {
    const err = new Error('Tiêu đề bộ thẻ bắt buộc và không được vượt quá 200 ký tự.');
    err.statusCode = 400;
    throw err;
  }

  const visibility = payload.visibility || SET_VISIBILITIES.PRIVATE;
  if (!SET_VISIBILITY_VALUES.includes(visibility)) {
    const err = new Error(`Quyền hiển thị phải thuộc: ${SET_VISIBILITY_VALUES.join(', ')}`);
    err.statusCode = 400;
    throw err;
  }

  const rawCards = Array.isArray(payload.cards) ? payload.cards : [];
  if (rawCards.length > MAX_CARDS_PER_SET) {
    const err = new Error(`Mỗi bộ thẻ chỉ được chứa tối đa ${MAX_CARDS_PER_SET} thẻ.`);
    err.statusCode = 400;
    throw err;
  }

  const normalizedCards = [];

  for (let i = 0; i < rawCards.length; i += 1) {
    const term = typeof rawCards[i]?.term === 'string' ? rawCards[i].term.trim() : '';
    const definition =
      typeof rawCards[i]?.definition === 'string' ? rawCards[i].definition.trim() : '';
    const imageUrl =
      typeof rawCards[i]?.image_url === 'string' && rawCards[i].image_url.trim()
        ? rawCards[i].image_url.trim()
        : null;

    if (!term && !definition) {
      continue;
    }

    if (!term || !definition) {
      const err = new Error(`Thẻ số ${i + 1} cần nhập đủ cả Thuật ngữ và Định nghĩa.`);
      err.statusCode = 400;
      throw err;
    }

    if (term.length > MAX_CARD_FIELD_LENGTH || definition.length > MAX_CARD_FIELD_LENGTH) {
      const err = new Error(
        `Thẻ số ${i + 1} vượt quá độ dài tối đa ${MAX_CARD_FIELD_LENGTH} ký tự.`
      );
      err.statusCode = 400;
      throw err;
    }

    normalizedCards.push({
      term,
      definition,
      image_url: imageUrl,
      position: normalizedCards.length,
    });
  }

  if (normalizedCards.length === 0) {
    const err = new Error('Bộ thẻ cần có ít nhất 1 thẻ hợp lệ (gồm Thuật ngữ và Định nghĩa).');
    err.statusCode = 400;
    throw err;
  }

  const createdSet = await StudySetModel.create({
    owner_id: userId,
    title,
    description: payload.description || null,
    term_lang: payload.term_lang || 'en',
    def_lang: payload.def_lang || 'vi',
    visibility,
  });

  try {
    const createdCards = await CardModel.createMany(createdSet.id, normalizedCards);
    return {
      ...createdSet,
      cards: createdCards,
      cardCount: createdCards.length,
    };
  } catch (err) {
    try {
      await StudySetModel.deleteById(createdSet.id);
    } catch (rollbackErr) {
      console.error(
        `[createStudySet] rollback failed for set ${createdSet.id}:`,
        rollbackErr
      );
    }
    throw err;
  }
}

export async function getAdminHomeData() {
  const [users, setsRes, classesCountRes, reportsRes] = await Promise.all([
    ProfileModel.listAll({ limit: 50, offset: 0 }),
    supabaseAdmin
      .from(TABLES.STUDY_SETS)
      .select(
        'id, owner_id, title, visibility, is_hidden, created_at, cards(count), profiles(username, display_name)'
      )
      .order('created_at', { ascending: false })
      .limit(20),
    supabaseAdmin.from(TABLES.CLASSES).select('id', { count: 'exact', head: true }),
    supabaseAdmin
      .from(TABLES.REPORTS)
      .select(
        'id, reporter_id, set_id, reason, status, created_at, study_sets(id, title, is_hidden), reporter:profiles!reports_reporter_id_fkey(username, display_name)'
      )
      .order('created_at', { ascending: false })
      .limit(30),
  ]);

  if (setsRes.error) throw setsRes.error;
  if (classesCountRes.error) throw classesCountRes.error;
  if (reportsRes.error) throw reportsRes.error;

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

export async function resolveReport(adminId, reportId, { status, hideSet, setId }) {
  if (hideSet && setId) {
    await StudySetModel.setHidden(setId, true);
  }
  return ReportModel.resolve(reportId, {
    status,
    resolved_by: adminId,
  });
}

export async function updateUserRole(adminId, targetUserId, role) {
  if (adminId === targetUserId) {
    const err = new Error('Không thể tự thay đổi vai trò của chính tài khoản đang đăng nhập.');
    err.statusCode = 400;
    throw err;
  }
  if (!USER_ROLE_VALUES.includes(role)) {
    const err = new Error(`Vai trò phải thuộc: ${USER_ROLE_VALUES.join(', ')}`);
    err.statusCode = 400;
    throw err;
  }
  return ProfileModel.updateRole(targetUserId, role);
}

export async function toggleSetHidden(setId, isHidden) {
  return StudySetModel.setHidden(setId, Boolean(isHidden));
}
