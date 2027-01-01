-- 001_orders.sql — 주문 테이블

create table if not exists public.orders (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  product_name text not null,
  amount       integer not null check (amount > 0),
  status       text not null default 'pending',
  created_at   timestamptz not null default now()
);

-- RLS를 켜야 정책이 실제로 적용된다. 켜지 않으면 정책이 있어도 전부 통과된다.
alter table public.orders enable row level security;

-- 로그인한 사용자는 "자기 주문"만 조회할 수 있다.
create policy "orders_select_own" on public.orders
  for select to authenticated
  using ((select auth.uid()) = user_id);

-- 주문은 "자기 이름"으로만 만들 수 있다.
create policy "orders_insert_own" on public.orders
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

-- 자기 주문만 수정할 수 있고, 수정 후에도 소유자가 자신이어야 한다.
create policy "orders_update_own" on public.orders
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 자기 주문만 삭제할 수 있다.
create policy "orders_delete_own" on public.orders
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- 금액·소유자·상품명은 API(서버)만 바꾼다. 클라이언트는 status 컬럼만 수정할 수 있다.
revoke update on public.orders from authenticated;
grant update (status) on public.orders to authenticated;
