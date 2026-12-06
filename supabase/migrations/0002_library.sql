-- My English Journey — 英语学习资料库（Library）
-- 在 Supabase 控制台 SQL Editor 里执行本文件即可。
-- 只新增一张表，不修改、不删除任何现有表和数据；可重复执行（幂等）。

-- ---------------------------------------------------------------------------
-- library_items：个人英语学习资料库
-- 通过 expression_id / practice_id 可选外键关联原有模块（引用，不复制内容）。
-- ---------------------------------------------------------------------------
create table if not exists public.library_items (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  text_en        text not null check (length(btrim(text_en)) > 0),
  meaning_zh     text not null check (length(btrim(meaning_zh)) > 0),
  example_en     text,
  example_zh     text,
  category       text not null default 'daily_english'
                 check (category in (
                   'daily_english','business_english','interview_english',
                   'vocabulary_phrases','grammar_patterns')),
  tags           text[] not null default '{}',
  source         text not null default 'manual'
                 check (source in ('manual','paste','csv','json','markdown','mistake','expression')),
  source_url     text,
  status         text not null default 'not_learned'
                 check (status in ('not_learned','learning','mastered')),
  is_favorite    boolean not null default false,
  -- 轻量复习字段（独立于原有 review_tasks，不改动原有复习系统）
  due_on         date not null default current_date,
  review_stage   smallint not null default 0 check (review_stage between 0 and 10),
  last_reviewed_at timestamptz,
  review_count   integer not null default 0 check (review_count >= 0),
  -- 与原有模块的关联
  expression_id  uuid references public.expressions (id) on delete set null,
  practice_id    uuid references public.practice_records (id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists library_items_user_category_idx
  on public.library_items (user_id, category);
create index if not exists library_items_user_status_idx
  on public.library_items (user_id, status);
create index if not exists library_items_user_due_idx
  on public.library_items (user_id, status, due_on);
create index if not exists library_items_user_recent_idx
  on public.library_items (user_id, created_at desc);
create index if not exists library_items_user_favorite_idx
  on public.library_items (user_id) where is_favorite;
create index if not exists library_items_tags_idx
  on public.library_items using gin (tags);
create index if not exists library_items_text_trgm_idx
  on public.library_items using gin (text_en gin_trgm_ops);
create index if not exists library_items_meaning_trgm_idx
  on public.library_items using gin (meaning_zh gin_trgm_ops);
-- 同一用户同一条英文表达不重复（导入去重 + 手动防重）
create unique index if not exists library_items_user_text_key
  on public.library_items (user_id, lower(btrim(text_en)));

drop trigger if exists library_items_set_updated_at on public.library_items;
create trigger library_items_set_updated_at
  before update on public.library_items
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS：只能读写自己的资料；关联对象也必须属于自己
-- ---------------------------------------------------------------------------
alter table public.library_items enable row level security;

drop policy if exists "own library items" on public.library_items;
create policy "own library items" on public.library_items
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and (expression_id is null or exists (
      select 1 from public.expressions e
      where e.id = expression_id and e.user_id = auth.uid()))
    and (practice_id is null or exists (
      select 1 from public.practice_records p
      where p.id = practice_id and p.user_id = auth.uid()))
  );

-- 已登录用户需要新表的基本读写权限（RLS 会进一步限制到"仅自己的行"）。
-- Supabase 新建表后可能未自动向 authenticated 授权，必须显式授予。
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to authenticated;
revoke all on all tables in schema public from anon;
