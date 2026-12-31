-- 001_orders.sql — 주문 테이블 (⚠️ 의도적으로 취약하게 작성한 데모용 마이그레이션)

create table if not exists public.orders (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  product_name text not null,
  amount       integer not null check (amount >= 0),
  status       text not null default 'pending',
  created_at   timestamptz not null default now()
);

-- ⚠️ 취약점 1: row level security를 켜는 문장이 없다.
-- ⚠️ 취약점 1: 정책은 "누구나 전부" 허용 — anon 키만 있으면 모든 주문을 읽고·쓰고·지울 수 있다.
create policy "public_read_orders"   on public.orders for select using (true);
create policy "public_insert_orders" on public.orders for insert with check (true);
create policy "public_update_orders" on public.orders for update using (true);
create policy "public_delete_orders" on public.orders for delete using (true);
