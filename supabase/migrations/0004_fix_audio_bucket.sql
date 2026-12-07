-- My English Journey — 修复录音存储桶缺失
-- 背景：0003_quiz_upgrade.sql 的表与字段已生效，但 library-audio 存储桶
-- 在某些项目里没有建成，导致录音上传报 "Bucket not found"。
-- 本文件只补建存储桶和三条隔离策略，不动任何数据，可重复执行。

-- 1. 私有存储桶：只有本人能读写自己目录下的文件
insert into storage.buckets (id, name, public, file_size_limit)
  values ('library-audio', 'library-audio', false, 5242880)
  on conflict (id) do update set public = false;

-- 2. 行级隔离：路径第一段必须是当前登录用户的 id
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
