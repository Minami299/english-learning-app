import { supabaseAdmin } from '../config/supabase.js';
import { TABLES, assertValid, isValidUuid } from './enums.js';

export class ClassMemberModel {
  static tableName = TABLES.CLASS_MEMBERS;
  static primaryKey = Object.freeze(['class_id', 'user_id']);
  static columns = Object.freeze(['class_id', 'user_id', 'joined_at']);
  static selectColumns = ClassMemberModel.columns.join(',');

  constructor(row = {}) {
    this.class_id = row.class_id ?? null;
    this.user_id = row.user_id ?? null;
    this.joined_at = row.joined_at ?? null;
  }

  static fromRow(row) {
    return row ? new ClassMemberModel(row) : null;
  }

  static validateCreate(input = {}) {
    const errors = [];
    if (!isValidUuid(input.class_id)) errors.push('class_id phải là UUID hợp lệ');
    if (!isValidUuid(input.user_id)) errors.push('user_id phải là UUID hợp lệ');
    return { valid: errors.length === 0, errors };
  }

  static toInsert(input = {}) {
    assertValid(ClassMemberModel.validateCreate(input), 'ClassMemberModel');
    return {
      class_id: input.class_id.trim(),
      user_id: input.user_id.trim(),
    };
  }

  // ---------- Repository Queries ----------

  static async findMembersByClass(classId, db = supabaseAdmin) {
    const { data, error } = await db
      .from(ClassMemberModel.tableName)
      .select('class_id, user_id, joined_at, profiles(id, username, display_name, avatar_url, role)')
      .eq('class_id', classId)
      .order('joined_at', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  static async findClassesByUser(userId, db = supabaseAdmin) {
    const { data, error } = await db
      .from(ClassMemberModel.tableName)
      .select('class_id, user_id, joined_at, classes(id, teacher_id, name, description, join_code, created_at)')
      .eq('user_id', userId)
      .order('joined_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  static async isMember(classId, userId, db = supabaseAdmin) {
    const { data, error } = await db
      .from(ClassMemberModel.tableName)
      .select('class_id')
      .eq('class_id', classId)
      .eq('user_id', userId)
      .maybeSingle();

    if (error) throw error;
    return Boolean(data);
  }

  static async addMember(classId, userId, db = supabaseAdmin) {
    const payload = ClassMemberModel.toInsert({ class_id: classId, user_id: userId });
    const { data, error } = await db
      .from(ClassMemberModel.tableName)
      .upsert(payload, { onConflict: 'class_id,user_id', ignoreDuplicates: true })
      .select(ClassMemberModel.selectColumns)
      .maybeSingle();

    if (error) throw error;
    return ClassMemberModel.fromRow(data);
  }

  static async removeMember(classId, userId, db = supabaseAdmin) {
    const { error } = await db
      .from(ClassMemberModel.tableName)
      .delete()
      .eq('class_id', classId)
      .eq('user_id', userId);

    if (error) throw error;
    return true;
  }
}
