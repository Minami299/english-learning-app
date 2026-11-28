import { supabaseAdmin } from '../config/supabase.js';
import { TABLES, assertValid, isNonEmptyString, isValidUuid } from './enums.js';

export class CardModel {
  static tableName = TABLES.CARDS;
  static primaryKey = 'id';
  static columns = Object.freeze([
    'id',
    'set_id',
    'term',
    'definition',
    'image_url',
    'position',
    'created_at',
  ]);
  static selectColumns = CardModel.columns.join(',');

  constructor(row = {}) {
    this.id = row.id ?? null;
    this.set_id = row.set_id ?? null;
    this.term = row.term ?? '';
    this.definition = row.definition ?? '';
    this.image_url = row.image_url ?? null;
    this.position = Number(row.position ?? 0);
    this.created_at = row.created_at ?? null;
  }

  static fromRow(row) {
    return row ? new CardModel(row) : null;
  }

  static validateCreate(input = {}) {
    const errors = [];
    if (!isValidUuid(input.set_id)) errors.push('set_id phải là UUID hợp lệ');
    if (!isNonEmptyString(input.term)) errors.push('term không được để trống');
    if (!isNonEmptyString(input.definition)) {
      errors.push('definition không được để trống');
    }
    if (
      input.position !== undefined &&
      (!Number.isInteger(input.position) || input.position < 0)
    ) {
      errors.push('position phải là số nguyên không âm');
    }
    return { valid: errors.length === 0, errors };
  }

  static validateUpdate(input = {}) {
    const errors = [];
    if (input.term !== undefined && !isNonEmptyString(input.term)) {
      errors.push('term không được để trống');
    }
    if (input.definition !== undefined && !isNonEmptyString(input.definition)) {
      errors.push('definition không được để trống');
    }
    if (
      input.position !== undefined &&
      (!Number.isInteger(input.position) || input.position < 0)
    ) {
      errors.push('position phải là số nguyên không âm');
    }
    return { valid: errors.length === 0, errors };
  }

  static toInsert(input = {}) {
    assertValid(CardModel.validateCreate(input), 'CardModel');
    return {
      set_id: input.set_id.trim(),
      term: input.term.trim(),
      definition: input.definition.trim(),
      image_url: input.image_url ? String(input.image_url).trim() : null,
      position: input.position ?? 0,
    };
  }

  static toUpdate(input = {}) {
    assertValid(CardModel.validateUpdate(input), 'CardModel');
    const payload = {};
    if (input.term !== undefined) payload.term = input.term.trim();
    if (input.definition !== undefined) payload.definition = input.definition.trim();
    if (input.image_url !== undefined) {
      payload.image_url = input.image_url ? String(input.image_url).trim() : null;
    }
    if (input.position !== undefined) payload.position = input.position;
    return payload;
  }

  // ---------- Repository Queries ----------

  static async findById(id, db = supabaseAdmin) {
    const { data, error } = await db
      .from(CardModel.tableName)
      .select(CardModel.selectColumns)
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return CardModel.fromRow(data);
  }

  static async findBySetId(setId, db = supabaseAdmin) {
    const { data, error } = await db
      .from(CardModel.tableName)
      .select(CardModel.selectColumns)
      .eq('set_id', setId)
      .order('position', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) throw error;
    return (data || []).map(CardModel.fromRow);
  }

  static async create(input, db = supabaseAdmin) {
    const payload = CardModel.toInsert(input);
    const { data, error } = await db
      .from(CardModel.tableName)
      .insert(payload)
      .select(CardModel.selectColumns)
      .single();

    if (error) throw error;
    return CardModel.fromRow(data);
  }

  static async createMany(setId, cards = [], db = supabaseAdmin) {
    if (!Array.isArray(cards) || cards.length === 0) return [];
    const payloads = cards.map((card, index) =>
      CardModel.toInsert({
        ...card,
        set_id: setId,
        position: card.position ?? index,
      })
    );

    const { data, error } = await db
      .from(CardModel.tableName)
      .insert(payloads)
      .select(CardModel.selectColumns);

    if (error) throw error;
    return (data || []).map(CardModel.fromRow);
  }

  static async updateById(id, input, db = supabaseAdmin) {
    const payload = CardModel.toUpdate(input);
    const { data, error } = await db
      .from(CardModel.tableName)
      .update(payload)
      .eq('id', id)
      .select(CardModel.selectColumns)
      .single();

    if (error) throw error;
    return CardModel.fromRow(data);
  }

  static async deleteById(id, db = supabaseAdmin) {
    const { error } = await db
      .from(CardModel.tableName)
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  }

  static async deleteBySetId(setId, db = supabaseAdmin) {
    const { error } = await db
      .from(CardModel.tableName)
      .delete()
      .eq('set_id', setId);

    if (error) throw error;
    return true;
  }
}
