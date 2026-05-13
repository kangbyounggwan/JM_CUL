import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(url && key);

export const supabase = isSupabaseConfigured
  ? createClient(url, key, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null;

// 연결 상태 확인 — 인증된 세션 또는 익명 헬스체크
export async function checkSupabaseConnection() {
  if (!supabase) return { ok: false, reason: 'env 미설정' };
  try {
    // 가장 가벼운 호출: 현재 세션 조회 (네트워크 도달 여부 확인용)
    const { error } = await supabase.auth.getSession();
    if (error) return { ok: false, reason: error.message };
    return { ok: true, url };
  } catch (e) {
    return { ok: false, reason: e.message };
  }
}
