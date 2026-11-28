import { supabaseAdmin } from '../config/supabase.js';
import { TABLES, assertValid, isNonEmptyString, isValidUuid } from './enums.js';

export class ClassModel {
  static tableName = TABLES.CLASSES;
  static primaryKey = 'id';
  static columns = Object.freeze([
    'id',
    'teacher_id',
    'name',
    'description',
    'join_code',
    'created_at',
  ]);
  static selectColumns = ClassModel.columns.join(',');

  constructor(row = {}) {
    this.id = row.id ?? null;
    this.teacher_id = row.teacher_id ?? null;
    this.name = row.name ?? '';
    this.description = row.description ?? null;
    this.join_code = row.join_code ?? null;
    this.created_at = row.created_at ?? null;
  }

  static fromRow(row) {
    return row ? new ClassModel(row) : null;
  }

  static validateCreate(input = {}) {
    const errors = [];
    if (!isValidUuid(input.teacher_id)) {
      errors.push('teacher_id phải là UUID hợp lệ');
    }
    if (!isNonEmptyString(input.name)) errors.push('name không được để trống');
    if (input.join_code !== undefined && !isNonEmptyString(input.join_code)) {
      errors.push('join_code nếu truyền vào không được để trống');
    }
    return { valid: errors.length === 0, errors };
  }

  static validateUpdate(input = {}) {
    const errors = [];
    if (input.name !== undefined && !isNonEmptyString(input.name)) {
      errors.push('name không được để trống');
    }
    if (input.join_code !== undefined && !isNonEmptyString(input.join_code)) {
      errors.push('join_code không được để trống');
    }
    return { valid: errors.length === 0, errors };
  }

  static toInsert(input = {}) {
    assertValid(ClassModel.validateCreate(input), 'ClassModel');
    const payload = {
      teacher_id: input.teacher_id.trim(),
      name: input.name.trim(),
      description: input.description ? String(input.description).trim() : null,
    };
    if (input.join_code) {
      payload.join_code = input.join_code.trim().toUpperCase();
    }
    return payload;
  }

  static toUpdate(input = {}) {
    assertValid(ClassModel.validateUpdate(input), 'ClassModel');
    const payload = {};
    if (input.name !== undefined) payload.name = input.name.trim();
    if (input.description !== undefined) {
      payload.description = input.description ? String(input.description).trim() : null;
    }
    if (input.join_code !== undefined) {
      payload.join_code = input.join_code.trim().toUpperCase();
    }
    return payload;
  }

  // ---------- Repository Queries ----------

  static async findById(id, db = supabaseAdmin) {
    const { data, error } = await db
      .from(ClassModel.tableName)
      .select(ClassModel.selectColumns)
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return ClassModel.fromRow(data);
  }

  static async findByJoinCode(joinCode, db = supabaseAdmin) {
    const normalized = String(joinCode || '').trim().toUpperCase();
    if (!normalized) return null;

    const { data, error } = await db
      .from(ClassModel.tableName)
      .select(ClassModel.selectColumns)
      .eq('join_code', normalized)
      .maybeSingle();

    if (error) throw error;
    return ClassModel.fromRow(data);
  }

  static async findByTeacher(teacherId, db = supabaseAdmin) {
    const { data, error } = await db
      .from(ClassModel.tableName)
      .select(ClassModel.selectColumns)
      .eq('teacher_id', teacherId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map(ClassModel.fromRow);
  }

  static async create(input, db = supabaseAdmin) {
    const payload = ClassModel.toInsert(input);
    const { data, error } = await db
      .from(ClassModel.tableName)
      .insert(payload)
      .select(ClassModel.selectColumns)
      .single();

    if (error) throw error;
    return ClassModel.fromRow(data);
  }

  static async updateById(id, input, db = supabaseAdmin) {
    const payload = ClassModel.toUpdate(input);
    const { data, error } = await db
      .from(ClassModel.tableName)
      .update(payload)
      .eq('id', id)
      .select(ClassModel.selectColumns)
      .single();

    if (error) throw error;
    return ClassModel.fromRow(data);
  }

  static async deleteById(id, db = supabaseAdmin) {
    const { error } = await db
      .from(ClassModel.tableName)
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }
}
