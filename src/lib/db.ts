import { supabase } from './supabase';
import type {
  ViolationRow,
  OperationLogRow,
  ColumnSettingRow,
} from './types';

// ============================================================
// 违规工单
// ============================================================

export interface ViolationQuery {
  page?: number;
  pageSize?: number;
  filters?: Record<string, any>;
  orderBy?: { column: string; ascending?: boolean };
}

export async function fetchViolations(
  query: ViolationQuery = {}
): Promise<{ data: ViolationRow[]; total: number }> {
  const { page = 1, pageSize = 100, filters = {}, orderBy } = query;
  if (!supabase) return { data: [], total: 0 };

  let qb = supabase.from('violations').select('*', { count: 'exact' });

  // 文本 / 枚举字段过滤
  for (const [field, value] of Object.entries(filters)) {
    if (value === undefined || value === null || value === '') continue;
    qb = qb.ilike(field, `%${value}%`);
  }

  if (orderBy) {
    qb = qb.order(orderBy.column, { ascending: orderBy.ascending ?? false });
  } else {
    qb = qb.order('created_at', { ascending: false });
  }

  const from = (page - 1) * pageSize;
  qb = qb.range(from, from + pageSize - 1);

  const { data, count, error } = await qb;
  if (error) throw error;
  return { data: (data as ViolationRow[]) ?? [], total: count ?? 0 };
}

export async function updateViolation(
  id: string,
  patch: Partial<ViolationRow>
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('violations').update(patch).eq('id', id);
  if (error) throw error;
}

// ============================================================
// 操作日志
// ============================================================

export type OperationAction =
  | 'CLAIM'
  | 'OFFLINE'
  | 'NOTIFY_OFFLINE'
  | 'VIEW';

export async function insertOperationLog(input: {
  operator: string;
  action: OperationAction;
  ticketId?: string;
  videoId?: string;
  detail?: Record<string, unknown>;
}): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('operation_logs').insert({
    operator: input.operator,
    action: input.action,
    ticket_id: input.ticketId ?? null,
    video_id: input.videoId ?? null,
    detail: input.detail ?? null,
  });
  if (error) throw error;
}

export async function fetchOperationLogs(
  limit = 100
): Promise<OperationLogRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('operation_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data as OperationLogRow[]) ?? [];
}

// ============================================================
// 列配置
// ============================================================

export async function fetchColumnSetting(
  userId: string,
  tab: string
): Promise<ColumnSettingRow | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('column_settings')
    .select('*')
    .eq('user_id', userId)
    .eq('tab', tab)
    .maybeSingle();
  if (error) throw error;
  return (data as ColumnSettingRow) ?? null;
}

export async function upsertColumnSetting(
  userId: string,
  tab: string,
  setting: Record<string, unknown>
): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('column_settings').upsert(
    { user_id: userId, tab, setting, updated_at: new Date().toISOString() },
    { onConflict: 'user_id,tab' }
  );
  if (error) throw error;
}
