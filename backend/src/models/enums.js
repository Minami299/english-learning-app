export const TABLES = Object.freeze({
  PROFILES: 'profiles',
  STUDY_SETS: 'study_sets',
  CARDS: 'cards',
  CLASSES: 'classes',
  CLASS_MEMBERS: 'class_members',
  CLASS_SETS: 'class_sets',
  CARD_PROGRESS: 'card_progress',
  STUDY_SESSIONS: 'study_sessions',
  REPORTS: 'reports',
});

export const RPC_FUNCTIONS = Object.freeze({
  GET_MY_ROLE: 'get_my_role',
  IS_ADMIN: 'is_admin',
  IS_CLASS_TEACHER: 'is_class_teacher',
  IS_CLASS_MEMBER: 'is_class_member',
  CAN_ACCESS_SET_VIA_CLASS: 'can_access_set_via_class',
  IS_TEACHER_OF_STUDENT: 'is_teacher_of_student',
  JOIN_CLASS: 'join_class',
});

export const USER_ROLES = Object.freeze({
  USER: 'user',
  TEACHER: 'teacher',
  ADMIN: 'admin',
});
export const USER_ROLE_VALUES = Object.freeze(Object.values(USER_ROLES));

export const SET_VISIBILITIES = Object.freeze({
  PUBLIC: 'public',
  PRIVATE: 'private',
  CLASS: 'class',
});
export const SET_VISIBILITY_VALUES = Object.freeze(Object.values(SET_VISIBILITIES));

export const STUDY_MODES = Object.freeze({
  FLASHCARDS: 'flashcards',
  LEARN: 'learn',
  TEST: 'test',
  MATCH: 'match',
});
export const STUDY_MODE_VALUES = Object.freeze(Object.values(STUDY_MODES));

export const REPORT_STATUSES = Object.freeze({
  OPEN: 'open',
  RESOLVED: 'resolved',
  DISMISSED: 'dismissed',
});
export const REPORT_STATUS_VALUES = Object.freeze(Object.values(REPORT_STATUSES));

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(value) {
  return typeof value === 'string' && UUID_REGEX.test(value.trim());
}

export function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isIsoDateOrNull(value) {
  if (value === null || value === undefined) return true;
  if (value instanceof Date) return !Number.isNaN(value.getTime());
  if (typeof value !== 'string') return false;
  return !Number.isNaN(Date.parse(value));
}

export function normalizeTimestamp(value) {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

export function assertValid(validationResult, entityName) {
  if (!validationResult.valid) {
    const err = new Error(
      `[${entityName}] Dữ liệu không hợp lệ: ${validationResult.errors.join('; ')}`
    );
    err.statusCode = 400;
    err.errors = validationResult.errors;
    throw err;
  }
}
