-- ════════════════════════════════════════════════════════════════════
-- 015 — Private Storage bucket for project AI renders (session 5.11, W49)
-- ════════════════════════════════════════════════════════════════════
-- Why: saved renders were JPEG data URIs inside projects.data (JSONB),
-- ~80–200 KB each, up to 40 per project → the main growth risk for the
-- 500 MB Supabase Free database. The images now live in Storage
-- (1 GB on Free, not counted in the DB size); the project row keeps
-- only { storagePath, meta }.
--
-- Object path:  {auth.uid()}/{projectId}/{renderId}.jpg
-- Rule:         a signed-in user can read/write/delete ONLY objects whose
--               first folder is their own user id. No public access;
--               the app shows images through signed URLs (24 h).
--
-- Safe to run more than once. Apply in Supabase → SQL Editor.
-- The app keeps working before this runs: uploads fail with
-- "Bucket not found" and renders stay inline (old behaviour).
-- ════════════════════════════════════════════════════════════════════

-- 1. Bucket (private, 2 MB per file, images only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-renders',
  'project-renders',
  false,
  2097152,
  array['image/jpeg', 'image/webp', 'image/png']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 2. Policies on storage.objects (RLS is already enabled there by Supabase)
drop policy if exists "project_renders_select_own" on storage.objects;
drop policy if exists "project_renders_insert_own" on storage.objects;
drop policy if exists "project_renders_update_own" on storage.objects;
drop policy if exists "project_renders_delete_own" on storage.objects;

create policy "project_renders_select_own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'project-renders'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "project_renders_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'project-renders'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- upsert (re-upload of the same render id) needs UPDATE as well
create policy "project_renders_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'project-renders'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'project-renders'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "project_renders_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'project-renders'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- 3. Check (optional): should return 1 row with public = false
-- select id, public, file_size_limit from storage.buckets where id = 'project-renders';
