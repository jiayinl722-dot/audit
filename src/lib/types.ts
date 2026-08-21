// 与 supabase/schema.sql 对应的类型定义

/** 违规工单表行 */
export interface ViolationRow {
  id: string;
  task_id: string;
  ticket_id: string;
  media_type?: string | null;
  media_id?: string | null;
  bundle_id?: string | null;
  content_provider?: string | null;
  media_title?: string | null;
  provider_task_id?: string | null;
  file_url?: string | null;
  machine_status?: string | null;
  machine_risk_reason?: string | null;
  reviewer?: string | null;
  human_status?: string | null;
  audit_result?: string | null;
  audit_label?: string | null;
  audit_remark?: string | null;
  distribute_suggestion?: string | null;
  task_creator?: string | null;
  task_create_time?: string | null;
  task_update_time?: string | null;
  ticket_create_time?: string | null;
  ticket_update_time?: string | null;
  notify_status?: string | null;
  age_rating?: string | null;
  sync_media_lib?: string | null;
  rating_adjust_reason?: string | null;
  claim_user?: string | null;
  claim_time?: string | null;
  created_at?: string;
}

/** 操作日志表行 */
export interface OperationLogRow {
  id: number;
  operator: string;
  action: string;
  ticket_id?: string | null;
  video_id?: string | null;
  detail?: Record<string, unknown> | null;
  created_at: string;
}

/** 列配置表行 */
export interface ColumnSettingRow {
  id: number;
  user_id: string;
  tab: string;
  setting: Record<string, unknown>;
  updated_at: string;
}
