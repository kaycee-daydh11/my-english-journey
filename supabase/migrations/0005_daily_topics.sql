-- 每日主题：每天记一个想围绕它练口语的话题
-- 在 Supabase 控制台 SQL Editor 里完整执行本文件即可。
-- 可重复执行（幂等），不会覆盖已有数据。

-- ---------------------------------------------------------------------------
-- daily_topics：每天一条主题
-- 同一个用户同一天只保留一条主题，改主题就是更新这一条。
-- ---------------------------------------------------------------------------
create table if not exists public.daily_topics (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  topic_date  date not null default current_date,
  title       text not null check (length(btrim(title)) > 0),
  note        text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create unique index if not exists daily_topics_user_date_uidx
  on public.daily_topics (user_id, topic_date);

create index if not exists daily_topics_user_date_idx
  on public.daily_topics (user_id, topic_date desc);

drop trigger if exists daily_topics_set_updated_at on public.daily_topics;
create trigger daily_topics_set_updated_at
  before update on public.daily_topics
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 行级安全：只能看到、改到自己的主题
-- ---------------------------------------------------------------------------
alter table public.daily_topics enable row level security;

drop policy if exists "own daily topics" on public.daily_topics;
create policy "own daily topics" on public.daily_topics
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- 已登录用户需要表的基本读写权限，RLS 再把范围限制到自己的行
grant select, insert, update, delete on public.daily_topics to authenticated;
