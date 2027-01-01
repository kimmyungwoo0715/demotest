# 🧪 Next.js + Supabase 취약 데모

> ⚠️ **교육·시연용으로 일부러 취약하게 만든 앱입니다. 실제 운영·배포 금지.**
> 이 저장소의 모든 키·URL은 더미값이며 실제 Supabase 프로젝트·개인정보와 아무 관련이 없습니다.

바이브패치(VibePatch)가 Next.js + Supabase 스택의 코드를 점검하고 **수정 PR**을 만들어 주는 과정을 보여 주기 위한 작은 주문(order) API 예제입니다.
`fix/security-rls-and-auth` 브랜치의 PR에서 아래 취약점 4가지를 모두 수정했습니다. (`main` 브랜치는 수정 전 상태를 그대로 보존합니다.)

## 이 저장소의 4가지 취약점

| # | 위치 | 취약점 | 이대로 두면 |
|---|---|---|---|
| 1 | `supabase/migrations/001_orders.sql` | RLS(행 수준 보안)를 켜지 않았고, 정책도 `using (true)` 전체 허용 | 공개(anon) 키만 있으면 누구나 모든 주문을 조회·수정·삭제 |
| 2 | `lib/supabase.ts` | 서비스 롤 키를 `NEXT_PUBLIC_` 환경변수로 노출, 브라우저/서버 클라이언트가 한 파일에 섞임 | 방문자 브라우저에 관리자 키가 내려가 DB 전체를 장악 |
| 3 | `app/api/orders/route.ts` | 인증·소유자 확인 없이 body의 `user_id`·`amount`를 그대로 신뢰 | 로그인 없이 0원 주문 생성, id만 알면 남의 주문 삭제 |
| 4 | `next.config.mjs` | 보안 헤더 미설정 (`Referrer-Policy`·`X-Frame-Options`·`X-Content-Type-Options` 없음) | 클릭재킹, MIME 스니핑, Referer로 URL·토큰 유출 |

## 파일 구성

```
app/api/orders/route.ts             주문 생성(POST) · 삭제(DELETE) API — 세션 인증 · 서버 가격 계산
lib/supabase.ts                     브라우저용 Supabase 클라이언트 (공개 키만)
lib/supabase-server.ts              서버용 세션 클라이언트 (RLS 그대로 적용)
lib/supabase-admin.ts               서버 전용 관리자 클라이언트 (service_role, 웹훅·배치 전용)
lib/products.ts                     서버 가격표
supabase/migrations/001_orders.sql  orders 테이블 · RLS · 본인 주문만 허용 정책
next.config.mjs                     Next.js 설정 · 보안 헤더 3종
.env.example                        더미 환경변수
```

## 수정 내용

PR 본문에 **Before/After 표 · 실제 사고 예시 · 머지 전 체크리스트**를 정리해 두었습니다.
이제 로그인 없이 `/api/orders`를 부르면 `401 Unauthorized`가 돌아옵니다.
