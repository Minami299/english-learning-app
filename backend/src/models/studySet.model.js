import { supabaseAdmin } from '../config/supabase.js';
import {
  SET_VISIBILITIES,
  SET_VISIBILITY_VALUES,
  TABLES,
  assertValid,
  isValidUuid,
} from './enums.js';

export class StudySetModel {
  static tableName = TABLES.STUDY_SETS;
  static primaryKey = 'id';
  static columns = Object.freeze([
    'id',
    'owner_id',
    'title',
    'description',
    'term_lang',
    'def_lang',
    'visibility',
    'is_hidden',
    'created_at',
    'updated_at',
  ]);
  static selectColumns = StudySetModel.columns.join(',');

  constructor(row = {}) {
    this.id = row.id ?? null;
    this.owner_id = row.owner_id ?? null;
    this.title = row.title ?? '';
    this.description = row.description ?? null;
    this.term_lang = row.term_lang ?? null;
    this.def_lang = row.def_lang ?? null;
    this.visibility = row.visibility ?? SET_VISIBILITIES.PRIVATE;
    this.is_hidden = Boolean(row.is_hidden ?? false);
    this.created_at = row.created_at ?? null;
    this.updated_at = row.updated_at ?? null;
  }

  static fromRow(row) {
    return row ? new StudySetModel(row) : null;
  }

  static validateTitle(title, errors) {
    if (typeof title !== 'string') {
      errors.push('title phải là chuỗi ký tự');
      return;
    }
    const len = title.trim().length;
    if (len < 1 || len > 200) {
      errors.push('title phải có độ dài từ 1 đến 200 ký tự');
    }
  }

  static validateCreate(input = {}) {
    const errors = [];
    if (!isValidUuid(input.owner_id)) errors.push('owner_id phải là UUID hợp lệ');
    StudySetModel.validateTitle(input.title, errors);
    if (
      input.visibility !== undefined &&
      !SET_VISIBILITY_VALUES.includes(input.visibility)
    ) {
      errors.push(`visibility phải thuộc: ${SET_VISIBILITY_VALUES.join(', ')}`);
    }
    if (input.is_hidden !== undefined && typeof input.is_hidden !== 'boolean') {
      errors.push('is_hidden phải là kiểu boolean');
    }
    return { valid: errors.length === 0, errors };
  }

  static validateUpdate(input = {}) {
    const errors = [];
    if (input.title !== undefined) StudySetModel.validateTitle(input.title, errors);
    if (
      input.visibility !== undefined &&
      !SET_VISIBILITY_VALUES.includes(input.visibility)
    ) {
      errors.push(`visibility phải thuộc: ${SET_VISIBILITY_VALUES.join(', ')}`);
    }
    if (input.is_hidden !== undefined && typeof input.is_hidden !== 'boolean') {
      errors.push('is_hidden phải là kiểu boolean');
    }
    return { valid: errors.length === 0, errors };
  }

  static toInsert(input = {}) {
    assertValid(StudySetModel.validateCreate(input), 'StudySetModel');
    return {
      owner_id: input.owner_id.trim(),
      title: input.title.trim(),
      description: input.description ? String(input.description).trim() : null,
      term_lang: input.term_lang ? String(input.term_lang).trim() : null,
      def_lang: input.def_lang ? String(input.def_lang).trim() : null,
      visibility: input.visibility ?? SET_VISIBILITIES.PRIVATE,
      is_hidden: input.is_hidden ?? false,
    };
  }

  static toUpdate(input = {}, { allowAdminModeration = false } = {}) {
    assertValid(StudySetModel.validateUpdate(input), 'StudySetModel');
    const payload = {};
    if (input.title !== undefined) payload.title = input.title.trim();
    if (input.description !== undefined) {
      payload.description = input.description ? String(input.description).trim() : null;
    }
    if (input.term_lang !== undefined) {
      payload.term_lang = input.term_lang ? String(input.term_lang).trim() : null;
    }
    if (input.def_lang !== undefined) {
      payload.def_lang = input.def_lang ? String(input.def_lang).trim() : null;
    }
    if (input.visibility !== undefined) payload.visibility = input.visibility;
    if (allowAdminModeration && input.is_hidden !== undefined) {
      payload.is_hidden = input.is_hidden;
    }
    return payload;
  }

  // ---------- Repository Queries ----------

  static async findById(id, db = supabaseAdmin) {
    const { data, error } = await db
      .from(StudySetModel.tableName)
      .select(StudySetModel.selectColumns)
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return StudySetModel.fromRow(data);
  }

  static async findByIdWithCards(id, db = supabaseAdmin) {
    const { data, error } = await db
      .from(StudySetModel.tableName)
      .select(`${StudySetModel.selectColumns}, cards(id, set_id, term, definition, image_url, position, created_at)`)
      .eq('id', id)
      .order('position', { referencedTable: 'cards', ascending: true })
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  static async findByOwner(ownerId, db = supabaseAdmin) {
    const { data, error } = await db
      .from(StudySetModel.tableName)
      .select(`${StudySetModel.selectColumns}, cards(count)`)
      .eq('owner_id', ownerId)
      .order('updated_at', { ascending: false });

    if (error) throw error;
    return (data || []).map((row) => ({
      ...StudySetModel.fromRow(row),
      card_count: row.cards?.[0]?.count ?? 0,
    }));
  }

  static async findPublic(
    { search = '', limit = 20, offset = 0 } = {},
    db = supabaseAdmin
  ) {
    let query = db
      .from(StudySetModel.tableName)
      .select(`${StudySetModel.selectColumns}, cards(count)`)
      .eq('visibility', SET_VISIBILITIES.PUBLIC)
      .eq('is_hidden', false);

    if (search && search.trim()) {
      query = query.textSearch('search_vector', search.trim(), {
        config: 'simple',
        type: 'websearch',
      });
    }

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;
    return (data || []).map((row) => ({
      ...StudySetModel.fromRow(row),
      card_count: row.cards?.[0]?.count ?? 0,
    }));
  }

  static async create(input, db = supabaseAdmin) {
    const payload = StudySetModel.toInsert(input);
    const { data, error } = await db
      .from(StudySetModel.tableName)
      .insert(payload)
      .select(StudySetModel.selectColumns)
      .single();

    if (error) throw error;
    return StudySetModel.fromRow(data);
  }

  static async updateById(
    id,
    input,
    { allowAdminModeration = false } = {},
    db = supabaseAdmin
  ) {
    const payload = StudySetModel.toUpdate(input, { allowAdminModeration });
    const { data, error } = await db
      .from(StudySetModel.tableName)
      .update(payload)
      .eq('id', id)
      .select(StudySetModel.selectColumns)
      .single();

    if (error) throw error;
    return StudySetModel.fromRow(data);
  }

  static async setHidden(id, isHidden, db = supabaseAdmin) {
    return StudySetModel.updateById(
      id,
      { is_hidden: Boolean(isHidden) },
      { allowAdminModeration: true },
      db
    );
  }

  static async deleteById(id, db = supabaseAdmin) {
    const { error } = await db
      .from(StudySetModel.tableName)
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }
}
