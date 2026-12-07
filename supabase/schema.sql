-- 하루판: Supabase SQL Editor에 그대로 붙여넣고 Run 하세요.
-- 사용자마다 자기 일정/할 일만 읽고 쓸 수 있게 Row Level Security를 켭니다.

create table if not exists public.items (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists items_user_id_idx on public.items (user_id);

alter table public.items enable row level security;

-- 새로 만든 Supabase 프로젝트는 테이블 권한을 자동으로 주지 않을 수 있어요.
-- 로그인한 사용자만 쓸 수 있게 하고, 실제로 어느 행을 볼지는 아래 RLS 정책이 정합니다.
grant select, insert, update, delete on public.items to authenticated;
revoke all on public.items from anon;

drop policy if exists "items_select_own" on public.items;
drop policy if exists "items_insert_own" on public.items;
drop policy if exists "items_update_own" on public.items;
drop policy if exists "items_delete_own" on public.items;

create policy "items_select_own" on public.items for select using (auth.uid() = user_id);
create policy "items_insert_own" on public.items for insert with check (auth.uid() = user_id);
create policy "items_update_own" on public.items for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "items_delete_own" on public.items for delete using (auth.uid() = user_id);

-- 폰과 컴퓨터에서 바뀐 내용이 바로 보이도록 실시간 알림을 켭니다.
do $$
begin
  alter publication supabase_realtime add table public.items;
exception when duplicate_object then null;
end $$;
