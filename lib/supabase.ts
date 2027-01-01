import { createBrowserClient } from '@supabase/ssr';

// 브라우저(클라이언트 컴포넌트)에서 쓰는 공개 클라이언트.
// 여기에는 공개(anon) 키만 쓴다. 서버 전용 키는 절대 참조하지 않는다.
export function createBrowserSupabase() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
