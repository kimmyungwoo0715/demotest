import 'server-only';
import { createClient } from '@supabase/supabase-js';

// ⚠️ 서버 전용. service_role 키는 RLS를 우회하므로
//    사용자 요청 처리(app/api/*)에서는 import하지 않는다. 웹훅·배치 정리 작업 전용.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // NEXT_PUBLIC_ 접두사 없음

  if (!url || !serviceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set (server-only)');
  }

  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
