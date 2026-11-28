import { supabaseAdmin } from '../config/supabase.js';
import {
  TABLES,
  USER_ROLES,
  USER_ROLE_VALUES,
  assertValid,
  isNonEmptyString,
  isValidUuid,
} from './enums.js';

export class ProfileModel {
  static tableName = TABLES.PROFILES;
  static primaryKey = 'id';
  static columns = Object.freeze([
    'id',
    'username',
    'display_name',
    'avatar_url',
    'role',
    'created_at',
    'updated_at',
  ]);
  static selectColumns = ProfileModel.columns.join(',');

  constructor(row = {}) {
    this.id = row.id ?? null;
    this.username = row.username ?? '';
    this.display_name = row.display_name ?? '';
    this.avatar_url = row.avatar_url ?? null;
    this.role = row.role ?? USER_ROLES.USER;
    this.created_at = row.created_at ?? null;
    this.updated_at = row.updated_at ?? null;
  }

  static fromRow(row) {
    return row ? new ProfileModel(row) : null;
  }

  static validateCreate(input = {}) {
    const errors = [];
    if (!isValidUuid(input.id)) errors.push('id phải là UUID hợp lệ từ auth.users');
    if (!isNonEmptyString(input.username)) errors.push('username không được để trống');
    if (!isNonEmptyString(input.display_name)) {
      errors.push('display_name không được để trống');
    }
    if (input.role !== undefined && !USER_ROLE_VALUES.includes(input.role)) {
      errors.push(`role phải thuộc: ${USER_ROLE_VALUES.join(', ')}`);
    }
    if (
      input.avatar_url !== undefined &&
      input.avatar_url !== null &&
      typeof input.avatar_url !== 'string'
    ) {
      errors.push('avatar_url phải là chuỗi hoặc null');
    }
    return { valid: errors.length === 0, errors };
  }

  static validateUpdate(input = {}) {
    const errors = [];
    if (input.username !== undefined && !isNonEmptyString(input.username)) {
      errors.push('username không được để trống');
    }
    if (input.display_name !== undefined && !isNonEmptyString(input.display_name)) {
      errors.push('display_name không được để trống');
    }
    if (input.role !== undefined && !USER_ROLE_VALUES.includes(input.role)) {
      errors.push(`role phải thuộc: ${USER_ROLE_VALUES.join(', ')}`);
    }
    if (
      input.avatar_url !== undefined &&
      input.avatar_url !== null &&
      typeof input.avatar_url !== 'string'
    ) {
      errors.push('avatar_url phải là chuỗi hoặc null');
    }
    return { valid: errors.length === 0, errors };
  }

  static toInsert(input = {}) {
    assertValid(ProfileModel.validateCreate(input), 'ProfileModel');
    return {
      id: input.id.trim(),
      username: input.username.trim(),
      display_name: input.display_name.trim(),
      avatar_url: input.avatar_url ? input.avatar_url.trim() : null,
      role: input.role ?? USER_ROLES.USER,
    };
  }

  static toUpdate(input = {}, { allowRoleChange = false } = {}) {
    assertValid(ProfileModel.validateUpdate(input), 'ProfileModel');
    const payload = {};
    if (input.username !== undefined) payload.username = input.username.trim();
    if (input.display_name !== undefined) {
      payload.display_name = input.display_name.trim();
    }
    if (input.avatar_url !== undefined) {
      payload.avatar_url = input.avatar_url ? input.avatar_url.trim() : null;
    }
    if (allowRoleChange && input.role !== undefined) {
      payload.role = input.role;
    }
    return payload;
  }

  // ---------- Repository Queries ----------

  static async findById(id, db = supabaseAdmin) {
    const { data, error } = await db
      .from(ProfileModel.tableName)
      .select(ProfileModel.selectColumns)
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return ProfileModel.fromRow(data);
  }

  static async findByUsername(username, db = supabaseAdmin) {
    const { data, error } = await db
      .from(ProfileModel.tableName)
      .select(ProfileModel.selectColumns)
      .eq('username', username.trim())
      .maybeSingle();

    if (error) throw error;
    return ProfileModel.fromRow(data);
  }

  static async listAll({ limit = 50, offset = 0 } = {}, db = supabaseAdmin) {
    const { data, error } = await db
      .from(ProfileModel.tableName)
      .select(ProfileModel.selectColumns)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;
    return (data || []).map(ProfileModel.fromRow);
  }

  static async updateById(
    id,
    input,
    { allowRoleChange = false } = {},
    db = supabaseAdmin
  ) {
    const payload = ProfileModel.toUpdate(input, { allowRoleChange });
    const { data, error } = await db
      .from(ProfileModel.tableName)
      .update(payload)
      .eq('id', id)
      .select(ProfileModel.selectColumns)
      .single();

    if (error) throw error;
    return ProfileModel.fromRow(data);
  }

  static async updateRole(id, role, db = supabaseAdmin) {
    return ProfileModel.updateById(id, { role }, { allowRoleChange: true }, db);
  }
}
