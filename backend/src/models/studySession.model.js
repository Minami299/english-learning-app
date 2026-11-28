import { supabaseAdmin } from '../config/supabase.js';
import {
  STUDY_MODE_VALUES,
  TABLES,
  assertValid,
  isValidUuid,
} from './enums.js';

export class StudySessionModel {
  static tableName = TABLES.STUDY_SESSIONS;
  static primaryKey = 'id';
  static columns = Object.freeze([
    'id',
    'user_id',
    'set_id',
    'mode',
    'score',
    'total',
    'duration_seconds',
    'created_at',
  ]);
  static selectColumns = StudySessionModel.columns.join(',');

  constructor(row = {}) {
    this.id = row.id ?? null;
    this.user_id = row.user_id ?? null;
    this.set_id = row.set_id ?? null;
    this.mode = row.mode ?? null;
    this.score = row.score !== undefined && row.score !== null ? Number(row.score) : null;
    this.total = row.total !== undefined && row.total !== null ? Number(row.total) : null;
    this.duration_seconds =
      row.duration_seconds !== undefined && row.duration_seconds !== null
        ? Number(row.duration_seconds)
        : null;
    this.created_at = row.created_at ?? null;
  }

  static fromRow(row) {
    return row ? new StudySessionModel(row) : null;
  }

  static validateCreate(input = {}) {
    const errors = [];
    if (!isValidUuid(input.user_id)) errors.push('user_id phải là UUID hợp lệ');
    if (!isValidUuid(input.set_id)) errors.push('set_id phải là UUID hợp lệ');
    if (!STUDY_MODE_VALUES.includes(input.mode)) {
      errors.push(`mode phải thuộc: ${STUDY_MODE_VALUES.join(', ')}`);
    }
    for (const field of ['score', 'total', 'duration_seconds']) {
      if (
        input[field] !== undefined &&
        input[field] !== null &&
        (!Number.isInteger(input[field]) || input[field] < 0)
      ) {
        errors.push(`${field} phải là số nguyên không âm hoặc null`);
      }
    }
    return { valid: errors.length === 0, errors };
  }

  static toInsert(input = {}) {
    assertValid(StudySessionModel.validateCreate(input), 'StudySessionModel');
    return {
      user_id: input.user_id.trim(),
      set_id: input.set_id.trim(),
      mode: input.mode,
      score: input.score ?? null,
      total: input.total ?? null,
      duration_seconds: input.duration_seconds ?? null,
    };
  }

  // ---------- Repository Queries ----------

  static async findById(id, db = supabaseAdmin) {
    const { data, error } = await db
      .from(StudySessionModel.tableName)
      .select(StudySessionModel.selectColumns)
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return StudySessionModel.fromRow(data);
  }

  static async findByUser(userId, { limit = 20 } = {}, db = supabaseAdmin) {
    const { data, error } = await db
      .from(StudySessionModel.tableName)
      .select(`${StudySessionModel.selectColumns}, study_sets(id, title)`)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }

  static async findBySet(setId, { limit = 50 } = {}, db = supabaseAdmin) {
    const { data, error } = await db
      .from(StudySessionModel.tableName)
      .select(StudySessionModel.selectColumns)
      .eq('set_id', setId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return (data || []).map(StudySessionModel.fromRow);
  }

  static async create(input, db = supabaseAdmin) {
    const payload = StudySessionModel.toInsert(input);
    const { data, error } = await db
      .from(StudySessionModel.tableName)
      .insert(payload)
      .select(StudySessionModel.selectColumns)
      .single();

    if (error) throw error;
    return StudySessionModel.fromRow(data);
  }
}
