import { supabaseAdmin } from '../config/supabase.js';
import {
  REPORT_STATUSES,
  REPORT_STATUS_VALUES,
  TABLES,
  assertValid,
  isIsoDateOrNull,
  isNonEmptyString,
  isValidUuid,
  normalizeTimestamp,
} from './enums.js';

export class ReportModel {
  static tableName = TABLES.REPORTS;
  static primaryKey = 'id';
  static columns = Object.freeze([
    'id',
    'reporter_id',
    'set_id',
    'reason',
    'status',
    'resolved_by',
    'resolved_at',
    'created_at',
  ]);
  static selectColumns = ReportModel.columns.join(',');

  constructor(row = {}) {
    this.id = row.id ?? null;
    this.reporter_id = row.reporter_id ?? null;
    this.set_id = row.set_id ?? null;
    this.reason = row.reason ?? '';
    this.status = row.status ?? REPORT_STATUSES.OPEN;
    this.resolved_by = row.resolved_by ?? null;
    this.resolved_at = row.resolved_at ?? null;
    this.created_at = row.created_at ?? null;
  }

  static fromRow(row) {
    return row ? new ReportModel(row) : null;
  }

  static validateCreate(input = {}) {
    const errors = [];
    if (!isValidUuid(input.reporter_id)) {
      errors.push('reporter_id phải là UUID hợp lệ');
    }
    if (!isValidUuid(input.set_id)) errors.push('set_id phải là UUID hợp lệ');
    if (!isNonEmptyString(input.reason)) errors.push('reason không được để trống');
    return { valid: errors.length === 0, errors };
  }

  static validateResolve(input = {}) {
    const errors = [];
    if (!REPORT_STATUS_VALUES.includes(input.status)) {
      errors.push(`status phải thuộc: ${REPORT_STATUS_VALUES.join(', ')}`);
    }
    if (
      input.resolved_by !== undefined &&
      input.resolved_by !== null &&
      !isValidUuid(input.resolved_by)
    ) {
      errors.push('resolved_by phải là UUID hợp lệ hoặc null');
    }
    if (!isIsoDateOrNull(input.resolved_at)) {
      errors.push('resolved_at phải là mốc thời gian hợp lệ hoặc null');
    }
    return { valid: errors.length === 0, errors };
  }

  static toInsert(input = {}) {
    assertValid(ReportModel.validateCreate(input), 'ReportModel');
    return {
      reporter_id: input.reporter_id.trim(),
      set_id: input.set_id.trim(),
      reason: input.reason.trim(),
      status: REPORT_STATUSES.OPEN,
    };
  }

  static toResolveUpdate(input = {}) {
    assertValid(ReportModel.validateResolve(input), 'ReportModel');
    return {
      status: input.status,
      resolved_by: input.resolved_by ? input.resolved_by.trim() : null,
      resolved_at:
        input.resolved_at !== undefined
          ? normalizeTimestamp(input.resolved_at)
          : new Date().toISOString(),
    };
  }

  // ---------- Repository Queries ----------

  static async findById(id, db = supabaseAdmin) {
    const { data, error } = await db
      .from(ReportModel.tableName)
      .select(ReportModel.selectColumns)
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return ReportModel.fromRow(data);
  }

  static async findByStatus(
    status = REPORT_STATUSES.OPEN,
    { limit = 50 } = {},
    db = supabaseAdmin
  ) {
    const { data, error } = await db
      .from(ReportModel.tableName)
      .select(
        `${ReportModel.selectColumns}, study_sets(id, title, owner_id, is_hidden), reporter:profiles!reports_reporter_id_fkey(id, username, display_name)`
      )
      .eq('status', status)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }

  static async findByReporter(reporterId, db = supabaseAdmin) {
    const { data, error } = await db
      .from(ReportModel.tableName)
      .select(ReportModel.selectColumns)
      .eq('reporter_id', reporterId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map(ReportModel.fromRow);
  }

  static async create(input, db = supabaseAdmin) {
    const payload = ReportModel.toInsert(input);
    const { data, error } = await db
      .from(ReportModel.tableName)
      .insert(payload)
      .select(ReportModel.selectColumns)
      .single();

    if (error) throw error;
    return ReportModel.fromRow(data);
  }

  static async resolve(id, { status, resolved_by, resolved_at }, db = supabaseAdmin) {
    const payload = ReportModel.toResolveUpdate({ status, resolved_by, resolved_at });
    const { data, error } = await db
      .from(ReportModel.tableName)
      .update(payload)
      .eq('id', id)
      .select(ReportModel.selectColumns)
      .single();

    if (error) throw error;
    return ReportModel.fromRow(data);
  }
}
