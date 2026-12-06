-- My English Journey — 初始数据库结构
-- 在 Supabase 控制台的 SQL Editor 里完整执行本文件即可。
-- 本文件可重复执行（幂等），不会覆盖已有数据。

create extension if not exists pg_trgm;

-- ---------------------------------------------------------------------------
-- 通用：更新时间戳
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles：用户资料
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  display_name  text,
  learning_stage text not null default '基础巩固期',
  weekly_goal   smallint not null default 5 check (weekly_goal between 1 and 7),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- 新用户注册后自动建立资料行
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, split_part(coalesce(new.email, ''), '@', 1))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- practice_records：每日练习档案
-- ---------------------------------------------------------------------------
create table if not exists public.practice_records (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  practice_date   date not null default current_date,
  topic           text,
  scenario        text,
  practice_type   text not null default 'daily_conversation'
                  check (practice_type in (
                    'daily_conversation','college_life','personal_opinions',
                    'internship_experience','job_interview','workplace_communication',
                    'business_meeting','logistics_management','customer_communication')),
  original_text   text not null check (length(btrim(original_text)) > 0),
  corrected_text  text,
  retold_text     text,
  key_mistake_note text,
  new_expression_note text,
  reflection      text,
  status          text not null default 'completed'
                  check (status in ('draft','completed')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists practice_records_user_date_idx
  on public.practice_records (user_id, practice_date desc, created_at desc);
create index if not exists practice_records_user_type_idx
  on public.practice_records (user_id, practice_type);

drop trigger if exists practice_records_set_updated_at on public.practice_records;
create trigger practice_records_set_updated_at
  before update on public.practice_records
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- mistakes：个人错误档案
-- ---------------------------------------------------------------------------
create table if not exists public.mistakes (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  wrong_text    text not null check (length(btrim(wrong_text)) > 0),
  correct_text  text not null check (length(btrim(correct_text)) > 0),
  explanation_zh text,
  category      text not null default 'grammar'
                check (category in ('grammar','vocabulary','collocation',
                  'sentence_structure','chinese_translation','repetition','fluency')),
  tags          text[] not null default '{}',
  first_seen_on date not null default current_date,
  last_seen_on  date not null default current_date,
  occurrence_count integer not null default 1 check (occurrence_count >= 1),
  mastery       text not null default 'to_learn'
                check (mastery in ('to_learn','reviewing','mostly','mastered')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists mistakes_user_category_idx
  on public.mistakes (user_id, category);
create index if not exists mistakes_user_mastery_idx
  on public.mistakes (user_id, mastery);
create index if not exists mistakes_user_recent_idx
  on public.mistakes (user_id, last_seen_on desc);
create index if not exists mistakes_tags_idx
  on public.mistakes using gin (tags);
create index if not exists mistakes_wrong_text_trgm_idx
  on public.mistakes using gin (wrong_text gin_trgm_ops);

drop trigger if exists mistakes_set_updated_at on public.mistakes;
create trigger mistakes_set_updated_at
  before update on public.mistakes
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- expressions：个人表达素材库
-- ---------------------------------------------------------------------------
create table if not exists public.expressions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  text_en     text not null check (length(btrim(text_en)) > 0),
  meaning_zh  text,
  scenario    text,
  example_en  text,
  source_date date not null default current_date,
  tags        text[] not null default '{}',
  mastery     text not null default 'not_learned'
              check (mastery in ('not_learned','understood','practiced','fluent','transferable')),
  is_favorite boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists expressions_user_mastery_idx
  on public.expressions (user_id, mastery);
create index if not exists expressions_user_recent_idx
  on public.expressions (user_id, source_date desc, created_at desc);
create index if not exists expressions_user_favorite_idx
  on public.expressions (user_id) where is_favorite;
create index if not exists expressions_tags_idx
  on public.expressions using gin (tags);
create index if not exists expressions_text_trgm_idx
  on public.expressions using gin (text_en gin_trgm_ops);

drop trigger if exists expressions_set_updated_at on public.expressions;
create trigger expressions_set_updated_at
  before update on public.expressions
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- review_tasks：复习任务
-- item_type 决定挂在表达还是错误上；两个外键只能有一个非空。
-- ---------------------------------------------------------------------------
create table if not exists public.review_tasks (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  item_type     text not null check (item_type in ('expression','mistake')),
  expression_id uuid references public.expressions (id) on delete cascade,
  mistake_id    uuid references public.mistakes (id) on delete cascade,
  due_on        date not null default current_date,
  stage         smallint not null default 0 check (stage between 0 and 10),
  status        text not null default 'pending'
                check (status in ('pending','done','skipped')),
  last_result   text check (last_result in ('again','hard','good','easy')),
  completed_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint review_tasks_one_target check (
    (item_type = 'expression' and expression_id is not null and mistake_id is null)
    or (item_type = 'mistake' and mistake_id is not null and expression_id is null)
  )
);

create index if not exists review_tasks_user_due_idx
  on public.review_tasks (user_id, status, due_on);
-- 同一条素材同一天只保留一个待复习任务，便于反复生成而不产生重复
create unique index if not exists review_tasks_pending_expression_idx
  on public.review_tasks (expression_id, due_on)
  where status = 'pending' and expression_id is not null;
create unique index if not exists review_tasks_pending_mistake_idx
  on public.review_tasks (mistake_id, due_on)
  where status = 'pending' and mistake_id is not null;

drop trigger if exists review_tasks_set_updated_at on public.review_tasks;
create trigger review_tasks_set_updated_at
  before update on public.review_tasks
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 关联表
-- 删除练习记录时只删掉关联关系，错误档案和表达素材本身保留。
-- ---------------------------------------------------------------------------
create table if not exists public.practice_mistake_links (
  practice_id uuid not null references public.practice_records (id) on delete cascade,
  mistake_id  uuid not null references public.mistakes (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (practice_id, mistake_id)
);
create index if not exists practice_mistake_links_mistake_idx
  on public.practice_mistake_links (mistake_id);
create index if not exists practice_mistake_links_user_idx
  on public.practice_mistake_links (user_id);

create table if not exists public.practice_expression_links (
  practice_id   uuid not null references public.practice_records (id) on delete cascade,
  expression_id uuid not null references public.expressions (id) on delete cascade,
  user_id       uuid not null references auth.users (id) on delete cascade,
  created_at    timestamptz not null default now(),
  primary key (practice_id, expression_id)
);
create index if not exists practice_expression_links_expression_idx
  on public.practice_expression_links (expression_id);
create index if not exists practice_expression_links_user_idx
  on public.practice_expression_links (user_id);

-- ---------------------------------------------------------------------------
-- 行级安全策略（RLS）
-- 每个人只能读写自己的数据；判断在数据库里完成，不依赖前端。
-- ---------------------------------------------------------------------------
alter table public.profiles                  enable row level security;
alter table public.practice_records          enable row level security;
alter table public.mistakes                  enable row level security;
alter table public.expressions               enable row level security;
alter table public.review_tasks              enable row level security;
alter table public.practice_mistake_links    enable row level security;
alter table public.practice_expression_links enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "own practice records" on public.practice_records;
create policy "own practice records" on public.practice_records
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "own mistakes" on public.mistakes;
create policy "own mistakes" on public.mistakes
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "own expressions" on public.expressions;
create policy "own expressions" on public.expressions
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "own review tasks" on public.review_tasks;
create policy "own review tasks" on public.review_tasks
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and (expression_id is null or exists (
      select 1 from public.expressions e
      where e.id = expression_id and e.user_id = auth.uid()))
    and (mistake_id is null or exists (
      select 1 from public.mistakes m
      where m.id = mistake_id and m.user_id = auth.uid()))
  );

drop policy if exists "own practice mistake links" on public.practice_mistake_links;
create policy "own practice mistake links" on public.practice_mistake_links
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.practice_records p
                where p.id = practice_id and p.user_id = auth.uid())
    and exists (select 1 from public.mistakes m
                where m.id = mistake_id and m.user_id = auth.uid())
  );

drop policy if exists "own practice expression links" on public.practice_expression_links;
create policy "own practice expression links" on public.practice_expression_links
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.practice_records p
                where p.id = practice_id and p.user_id = auth.uid())
    and exists (select 1 from public.expressions e
                where e.id = expression_id and e.user_id = auth.uid())
  );

-- 已登录用户需要表的基本读写权限（RLS 策略会进一步限制到"仅自己的行"）。
-- Supabase 新建项目的 public schema 默认可能未向 authenticated 授权，必须显式授予。
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- 函数执行权限（触发器函数等）
grant execute on all functions in schema public to authenticated;

-- 匿名角色不授予任何表权限
revoke all on all tables in schema public from anon;

-- 触发器函数需要 security definer 权限写入 profiles
grant execute on function public.handle_new_user() to authenticated;
