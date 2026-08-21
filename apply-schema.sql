-- ============================================================
-- 内容审核平台 - 数据库 Schema (Supabase / PostgreSQL)
-- ============================================================
-- 执行方式（任选其一）：
--   1. 在 Supabase 控制台 -> SQL Editor 中粘贴执行本文件
--   2. 使用 Supabase CLI: supabase db execute --file supabase/schema.sql
-- ============================================================

-- ------------------------------------------------------------
-- 1. 违规工单表（主表，对应 ViolationRecord 28 字段）
-- ------------------------------------------------------------
create table if not exists public.violations (
  id                    text primary key,
  task_id               text not null,
  ticket_id             text not null,
  media_type            text,
  media_id              text,
  bundle_id             text,
  content_provider      text,
  media_title           text,
  provider_task_id      text,
  file_url              text,
  machine_status        text,
  machine_risk_reason   text,
  reviewer              text,
  human_status          text,
  audit_result          text,
  audit_label           text,
  audit_remark          text,
  distribute_suggestion text,
  task_creator          text,
  task_create_time      timestamptz,
  task_update_time      timestamptz,
  ticket_create_time    timestamptz,
  ticket_update_time    timestamptz,
  notify_status         text,
  age_rating            text,
  sync_media_lib        text,
  rating_adjust_reason  text,
  claim_user            text,
  claim_time            timestamptz,
  created_at            timestamptz not null default now()
);

-- 高频筛选字段建索引，加速查询
create index if not exists idx_violations_ticket_id      on public.violations (ticket_id);
create index if not exists idx_violations_content_provider on public.violations (content_provider);
create index if not exists idx_violations_reviewer        on public.violations (reviewer);
create index if not exists idx_violations_machine_status  on public.violations (machine_status);
create index if not exists idx_violations_audit_result    on public.violations (audit_result);
create index if not exists idx_violations_human_status    on public.violations (human_status);

-- ------------------------------------------------------------
-- 2. 操作日志表（认领 / 下线 / 通知 等用户操作记录）
--    video_id 为后续关联媒资视频所需字段
-- ------------------------------------------------------------
create table if not exists public.operation_logs (
  id          bigint generated always as identity primary key,
  operator    text not null,
  action      text not null,            -- CLAIM / OFFLINE / NOTIFY_OFFLINE / VIEW
  ticket_id   text,
  video_id    text,                     -- 关联媒资视频 ID
  detail      jsonb,                    -- 操作附加信息
  created_at  timestamptz not null default now()
);

create index if not exists idx_operation_logs_ticket_id on public.operation_logs (ticket_id);
create index if not exists idx_operation_logs_video_id  on public.operation_logs (video_id);
create index if not exists idx_operation_logs_created   on public.operation_logs (created_at desc);

-- ------------------------------------------------------------
-- 3. 列显示配置表（按用户 + Tab 持久化，替代 localStorage）
-- ------------------------------------------------------------
create table if not exists public.column_settings (
  id          bigint generated always as identity primary key,
  user_id     text not null,            -- 当前用户标识（Supabase auth.uid() 或业务用户 ID）
  tab         text not null,            -- vod / live
  setting     jsonb not null,          -- ColumnSetting 序列化（version + items[]）
  updated_at  timestamptz not null default now(),
  unique (user_id, tab)
);

create index if not exists idx_column_settings_user on public.column_settings (user_id, tab);

-- ------------------------------------------------------------
-- 4. 行级安全策略（RLS）
--    演示环境默认放开匿名读/写，生产请按需收紧
-- ------------------------------------------------------------
alter table public.violations      enable row level security;
alter table public.operation_logs  enable row level security;
alter table public.column_settings enable row level security;

-- 注意：以下策略开放给 anon key 使用，方便前端直接调用。
-- 生产环境应使用 authenticated 角色 + 业务校验。
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'violations' and policyname = 'allow_all_violations'
  ) then
    create policy allow_all_violations on public.violations
      for all to anon, authenticated using (true) with check (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'operation_logs' and policyname = 'allow_all_logs'
  ) then
    create policy allow_all_logs on public.operation_logs
      for all to anon, authenticated using (true) with check (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'column_settings' and policyname = 'allow_all_settings'
  ) then
    create policy allow_all_settings on public.column_settings
      for all to anon, authenticated using (true) with check (true);
  end if;
end $$;
