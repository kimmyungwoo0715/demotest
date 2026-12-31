import { createClient } from '@supabase/supabase-js';

// ⚠️ 더미 값입니다. 실제 Supabase 프로젝트에 연결하지 마세요.
const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'https://example-demo.supabase.co';

// ⚠️ 취약점 2: 서비스 롤 키에 NEXT_PUBLIC_ 접두사를 붙여 두었다.
//    Next.js는 NEXT_PUBLIC_ 환경변수를 브라우저 번들에 그대로 넣는다.
const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? 'DUMMY_ANON_KEY_DO_NOT_USE';
const SUPABASE_SERVICE_ROLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY ?? 'DUMMY_SERVICE_ROLE_KEY_DO_NOT_USE';

// 브라우저에서 쓰는 공개 클라이언트
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 서버(Route Handler)에서 쓰는 관리자 클라이언트 — RLS를 우회한다.
// ⚠️ 취약점 2: 브라우저용 클라이언트와 같은 파일에 있어 누구나 import할 수 있다.
export function createAdminClient() {
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
}
