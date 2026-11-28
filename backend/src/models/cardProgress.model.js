import { supabaseAdmin } from '../config/supabase.js';
import {
  TABLES,
  assertValid,
  isIsoDateOrNull,
  isValidUuid,
  normalizeTimestamp,
} from './enums.js';

export const MIN_LEITNER_BOX = 0;
export const MAX_LEITNER_BOX = 5;

export class CardProgressModel {
  static tableName = TABLES.CARD_PROGRESS;
  static primaryKey = Object.freeze(['user_id', 'card_id']);
  static columns = Object.freeze([
    'user_id',
    'card_id',
    'box',
    'correct_count',
    'wrong_count',
    'last_reviewed_at',
    'next_review_at',
  ]);
  static selectColumns = CardProgressModel.columns.join(',');

  constructor(row = {}) {
    this.user_id = row.user_id ?? null;
    this.card_id = row.card_id ?? null;
    this.box = Number(row.box ?? 0);
    this.correct_count = Number(row.correct_count ?? 0);
    this.wrong_count = Number(row.wrong_count ?? 0);
    this.last_reviewed_at = row.last_reviewed_at ?? null;
    this.next_review_at = row.next_review_at ?? null;
  }

  static fromRow(row) {
    return row ? new CardProgressModel(row) : null;
  }

  static validateBox(box, errors) {
    if (
      !Number.isInteger(box) ||
      box < MIN_LEITNER_BOX ||
      box > MAX_LEITNER_BOX
    ) {
      errors.push(`box phải là số nguyên từ ${MIN_LEITNER_BOX} đến ${MAX_LEITNER_BOX}`);
    }
  }

  static validateCreate(input = {}) {
    const errors = [];
    if (!isValidUuid(input.user_id)) errors.push('user_id phải là UUID hợp lệ');
    if (!isValidUuid(input.card_id)) errors.push('card_id phải là UUID hợp lệ');
    if (input.box !== undefined) CardProgressModel.validateBox(input.box, errors);
    if (
      input.correct_count !== undefined &&
      (!Number.isInteger(input.correct_count) || input.correct_count < 0)
    ) {
      errors.push('correct_count phải là số nguyên không âm');
    }
    if (
      input.wrong_count !== undefined &&
      (!Number.isInteger(input.wrong_count) || input.wrong_count < 0)
    ) {
      errors.push('wrong_count phải là số nguyên không âm');
    }
    if (!isIsoDateOrNull(input.last_reviewed_at)) {
      errors.push('last_reviewed_at phải là mốc thời gian hợp lệ hoặc null');
    }
    if (!isIsoDateOrNull(input.next_review_at)) {
      errors.push('next_review_at phải là mốc thời gian hợp lệ hoặc null');
    }
    return { valid: errors.length === 0, errors };
  }

  static validateUpdate(input = {}) {
    const errors = [];
    if (input.box !== undefined) CardProgressModel.validateBox(input.box, errors);
    if (
      input.correct_count !== undefined &&
      (!Number.isInteger(input.correct_count) || input.correct_count < 0)
    ) {
      errors.push('correct_count phải là số nguyên không âm');
    }
    if (
      input.wrong_count !== undefined &&
      (!Number.isInteger(input.wrong_count) || input.wrong_count < 0)
    ) {
      errors.push('wrong_count phải là số nguyên không âm');
    }
    if (!isIsoDateOrNull(input.last_reviewed_at)) {
      errors.push('last_reviewed_at phải là mốc thời gian hợp lệ hoặc null');
    }
    if (!isIsoDateOrNull(input.next_review_at)) {
      errors.push('next_review_at phải là mốc thời gian hợp lệ hoặc null');
    }
    return { valid: errors.length === 0, errors };
  }

  static toUpsert(input = {}) {
    assertValid(CardProgressModel.validateCreate(input), 'CardProgressModel');
    return {
      user_id: input.user_id.trim(),
      card_id: input.card_id.trim(),
      box: input.box ?? 0,
      correct_count: input.correct_count ?? 0,
      wrong_count: input.wrong_count ?? 0,
      last_reviewed_at: normalizeTimestamp(input.last_reviewed_at),
      next_review_at: normalizeTimestamp(input.next_review_at),
    };
  }

  static toUpdate(input = {}) {
    assertValid(CardProgressModel.validateUpdate(input), 'CardProgressModel');
    const payload = {};
    if (input.box !== undefined) payload.box = input.box;
    if (input.correct_count !== undefined) payload.correct_count = input.correct_count;
    if (input.wrong_count !== undefined) payload.wrong_count = input.wrong_count;
    if (input.last_reviewed_at !== undefined) {
      payload.last_reviewed_at = normalizeTimestamp(input.last_reviewed_at);
    }
    if (input.next_review_at !== undefined) {
      payload.next_review_at = normalizeTimestamp(input.next_review_at);
    }
    return payload;
  }

  // ---------- Repository Queries ----------

  static async findOne(userId, cardId, db = supabaseAdmin) {
    const { data, error } = await db
      .from(CardProgressModel.tableName)
      .select(CardProgressModel.selectColumns)
      .eq('user_id', userId)
      .eq('card_id', cardId)
      .maybeSingle();

    if (error) throw error;
    return CardProgressModel.fromRow(data);
  }

  static async findByUser(userId, db = supabaseAdmin) {
    const { data, error } = await db
      .from(CardProgressModel.tableName)
      .select(CardProgressModel.selectColumns)
      .eq('user_id', userId);

    if (error) throw error;
    return (data || []).map(CardProgressModel.fromRow);
  }

  static async findByUserAndSet(userId, setId, db = supabaseAdmin) {
    const { data, error } = await db
      .from(CardProgressModel.tableName)
      .select(
        `${CardProgressModel.selectColumns}, cards!inner(id, set_id, term, definition, image_url, position)`
      )
      .eq('user_id', userId)
      .eq('cards.set_id', setId);

    if (error) throw error;
    return data || [];
  }

  static async findDueCards(
    userId,
    { limit = 20, nowIso = new Date().toISOString() } = {},
    db = supabaseAdmin
  ) {
    const { data, error } = await db
      .from(CardProgressModel.tableName)
      .select(
        `${CardProgressModel.selectColumns}, cards(id, set_id, term, definition, image_url, position)`
      )
      .eq('user_id', userId)
      .lte('next_review_at', nowIso)
      .order('next_review_at', { ascending: true })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }

  static async upsert(input, db = supabaseAdmin) {
    const payload = CardProgressModel.toUpsert(input);
    const { data, error } = await db
      .from(CardProgressModel.tableName)
      .upsert(payload, { onConflict: 'user_id,card_id' })
      .select(CardProgressModel.selectColumns)
      .single();

    if (error) throw error;
    return CardProgressModel.fromRow(data);
  }

  static async resetByUserAndCard(userId, cardId, db = supabaseAdmin) {
    const { error } = await db
      .from(CardProgressModel.tableName)
      .delete()
      .eq('user_id', userId)
      .eq('card_id', cardId);

    if (error) throw error;
    return true;
  }
}
