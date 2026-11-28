import { supabaseAdmin } from '../config/supabase.js';
import {
  TABLES,
  assertValid,
  isIsoDateOrNull,
  isValidUuid,
  normalizeTimestamp,
} from './enums.js';

export class ClassSetModel {
  static tableName = TABLES.CLASS_SETS;
  static primaryKey = Object.freeze(['class_id', 'set_id']);
  static columns = Object.freeze([
    'class_id',
    'set_id',
    'assigned_at',
    'due_date',
  ]);
  static selectColumns = ClassSetModel.columns.join(',');

  constructor(row = {}) {
    this.class_id = row.class_id ?? null;
    this.set_id = row.set_id ?? null;
    this.assigned_at = row.assigned_at ?? null;
    this.due_date = row.due_date ?? null;
  }

  static fromRow(row) {
    return row ? new ClassSetModel(row) : null;
  }

  static validateCreate(input = {}) {
    const errors = [];
    if (!isValidUuid(input.class_id)) errors.push('class_id phải là UUID hợp lệ');
    if (!isValidUuid(input.set_id)) errors.push('set_id phải là UUID hợp lệ');
    if (!isIsoDateOrNull(input.due_date)) {
      errors.push('due_date phải là mốc thời gian hợp lệ hoặc null');
    }
    return { valid: errors.length === 0, errors };
  }

  static validateUpdate(input = {}) {
    const errors = [];
    if (!isIsoDateOrNull(input.due_date)) {
      errors.push('due_date phải là mốc thời gian hợp lệ hoặc null');
    }
    return { valid: errors.length === 0, errors };
  }

  static toInsert(input = {}) {
    assertValid(ClassSetModel.validateCreate(input), 'ClassSetModel');
    return {
      class_id: input.class_id.trim(),
      set_id: input.set_id.trim(),
      due_date: normalizeTimestamp(input.due_date),
    };
  }

  static toUpdate(input = {}) {
    assertValid(ClassSetModel.validateUpdate(input), 'ClassSetModel');
    const payload = {};
    if (input.due_date !== undefined) {
      payload.due_date = normalizeTimestamp(input.due_date);
    }
    return payload;
  }

  // ---------- Repository Queries ----------

  static async findSetsByClass(classId, db = supabaseAdmin) {
    const { data, error } = await db
      .from(ClassSetModel.tableName)
      .select(
        'class_id, set_id, assigned_at, due_date, study_sets(id, owner_id, title, description, term_lang, def_lang, visibility, is_hidden, created_at, updated_at)'
      )
      .eq('class_id', classId)
      .order('assigned_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async findClassesBySet(setId, db = supabaseAdmin) {
    const { data, error } = await db
      .from(ClassSetModel.tableName)
      .select(ClassSetModel.selectColumns)
      .eq('set_id', setId);

    if (error) throw error;
    return (data || []).map(ClassSetModel.fromRow);
  }

  static async assignSet(input, db = supabaseAdmin) {
    const payload = ClassSetModel.toInsert(input);
    const { data, error } = await db
      .from(ClassSetModel.tableName)
      .upsert(payload, { onConflict: 'class_id,set_id' })
      .select(ClassSetModel.selectColumns)
      .single();

    if (error) throw error;
    return ClassSetModel.fromRow(data);
  }

  static async updateDueDate(classId, setId, dueDate, db = supabaseAdmin) {
    const payload = ClassSetModel.toUpdate({ due_date: dueDate });
    const { data, error } = await db
      .from(ClassSetModel.tableName)
      .update(payload)
      .eq('class_id', classId)
      .eq('set_id', setId)
      .select(ClassSetModel.selectColumns)
      .single();

    if (error) throw error;
    return ClassSetModel.fromRow(data);
  }

  static async unassignSet(classId, setId, db = supabaseAdmin) {
    const { error } = await db
      .from(ClassSetModel.tableName)
      .delete()
      .eq('class_id', classId)
      .eq('set_id', setId);

    if (error) throw error;
    return true;
  }
}
