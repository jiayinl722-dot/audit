import { createClient } from '@supabase/supabase-js';

/**
 * Supabase 客户端单例。
 * 凭证通过 .env 注入（VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY）。
 * 若未配置，则 createClient 不会初始化，所有数据访问函数会回退到 Mock。
 */

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL as string, SUPABASE_ANON_KEY as string)
  : null;
