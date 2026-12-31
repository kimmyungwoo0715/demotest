# 🧪 Next.js + Supabase 취약 데모

> ⚠️ **교육·시연용으로 일부러 취약하게 만든 앱입니다. 실제 운영·배포 금지.**
> 이 저장소의 모든 키·URL은 더미값이며 실제 Supabase 프로젝트·개인정보와 아무 관련이 없습니다.

바이브패치(VibePatch)가 Next.js + Supabase 스택의 코드를 점검하고 **수정 PR**을 만들어 주는 과정을 보여 주기 위한 작은 주문(order) API 예제입니다.
`main` 브랜치에는 아래 취약점 4가지가 의도적으로 남아 있고, `fix/security-rls-and-auth` 브랜치의 PR에서 모두 수정합니다.

## 이 저장소의 4가지 취약점

| # | 위치 | 취약점 | 이대로 두면 |
|---|---|---|---|
| 1 | `supabase/migrations/001_orders.sql` | RLS(행 수준 보안)를 켜지 않았고, 정책도 `using (true)` 전체 허용 | 공개(anon) 키만 있으면 누구나 모든 주문을 조회·수정·삭제 |
| 2 | `lib/supabase.ts` | 서비스 롤 키를 `NEXT_PUBLIC_` 환경변수로 노출, 브라우저/서버 클라이언트가 한 파일에 섞임 | 방문자 브라우저에 관리자 키가 내려가 DB 전체를 장악 |
| 3 | `app/api/orders/route.ts` | 인증·소유자 확인 없이 body의 `user_id`·`amount`를 그대로 신뢰 | 로그인 없이 0원 주문 생성, id만 알면 남의 주문 삭제 |
| 4 | `next.config.mjs` | 보안 헤더 미설정 (`Referrer-Policy`·`X-Frame-Options`·`X-Content-Type-Options` 없음) | 클릭재킹, MIME 스니핑, Referer로 URL·토큰 유출 |

## 파일 구성

```
app/api/orders/route.ts             주문 생성(POST) · 삭제(DELETE) API
lib/supabase.ts                     Supabase 클라이언트 (브라우저용 + 서버 관리자용)
supabase/migrations/001_orders.sql  orders 테이블 · 접근 정책(RLS)
next.config.mjs                     Next.js 설정
.env.example                        더미 환경변수
```

## 취약 상태 재현 예시

`.env.example`의 값은 전부 더미라 실제 Supabase에 연결되지 않습니다. 실제 프로젝트에 연결해 시연하지 마세요.
취약점 3은 로컬 서버를 띄우면 이렇게 확인됩니다.

```sh
# 로그인 없이 1원짜리 주문 만들기
curl -X POST http://localhost:3000/api/orders \
  -H 'Content-Type: application/json' \
  -d '{"user_id":"00000000-0000-0000-0000-000000000000","product_name":"데모 상품","amount":1}'

# 로그인 없이 id만으로 주문 삭제하기
curl -X DELETE http://localhost:3000/api/orders \
  -H 'Content-Type: application/json' \
  -d '{"id":"00000000-0000-0000-0000-000000000000"}'
```

## 수정 버전

`fix/security-rls-and-auth` → `main` PR에 4가지 수정이 **Before/After 표 · 실제 사고 예시 · 머지 전 체크리스트**로 정리되어 있습니다.
