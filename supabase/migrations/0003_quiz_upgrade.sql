-- My English Journey — 随机测试 / 主动复习升级
-- 在 Supabase SQL Editor 执行本文件即可。幂等，可重复执行。
-- 只做三件事：给 library_items 增加 2 个字段、新建 1 张复习历史表、
-- 新建 1 个私有录音存储桶。不删除、不修改任何现有数据。

-- ---------------------------------------------------------------------------
-- 1. library_items 增加字段：重要程度（1-5 星，默认 3）、正确回忆次数
--    已有的 review_count(复习次数) / last_reviewed_at / due_on 直接复用，不重复建。
-- ---------------------------------------------------------------------------
alter table public.library_items
  add column if not exists importance smallint not null default 3
    check (importance between 1 and 5);

alter table public.library_items
  add column if not exists correct_count integer not null default 0
    check (correct_count >= 0);

-- ---------------------------------------------------------------------------
-- 2. library_review_history：每次测试/复习留下一条真实历史
--    删除资料时由外键级联清理，不留无主数据。
-- ---------------------------------------------------------------------------
create table if not exists public.library_review_history (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users (id) on delete cascade,
  item_id           uuid not null references public.library_items (id) on delete cascade,
  quiz_mode         text not null default 'zh_to_en'
                      check (quiz_mode in ('zh_to_en', 'en_to_zh', 'scenario')),
  answer_text       text,
  answer_audio_path text,
  self_rating       text not null
                      check (self_rating in ('again', 'hard', 'good', 'easy')),
  next_due_on       date,
  reviewed_at       timestamptz not null default now()
);

create index if not exists library_review_history_user_item_idx
  on public.library_review_history (user_id, item_id, reviewed_at desc);
create index if not exists library_review_history_user_recent_idx
  on public.library_review_history (user_id, reviewed_at desc);

alter table public.library_review_history enable row level security;

drop policy if exists "own library review history" on public.library_review_history;
create policy "own library review history" on public.library_review_history
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.library_items i
      where i.id = item_id and i.user_id = auth.uid())
  );

-- ---------------------------------------------------------------------------
-- 3. 录音存储桶：私有桶，按用户目录隔离（文件路径第一段 = 用户 id）
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
  values ('library-audio', 'library-audio', false)
  on conflict (id) do nothing;

drop policy if exists "own library audio insert" on storage.objects;
create policy "own library audio insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'library-audio'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "own library audio select" on storage.objects;
create policy "own library audio select" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'library-audio'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "own library audio delete" on storage.objects;
create policy "own library audio delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'library-audio'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------------------------------------------------------------------------
-- 4. 显式授权（RLS 会进一步限制到自己的行）
-- ---------------------------------------------------------------------------
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to authenticated;
revoke all on all tables in schema public from anon;
