-- Migration 018: P2 package sales — client dossier per project (session 5.24, 2026-12-09).
--
-- Spec: docs/MCA-DOC-PACHETE-CONTINUT-P0-P4-2026-12-08.md §1 (A. dosarul clientului), §2 P2.
-- Safe to run twice. Apply in Supabase → SQL Editor (MAIN / Costin). NOT applied by the session that wrote it.
--
-- 1. projects.client_dossier (jsonb): the P2 dossier — name, site address, cadastral no., land book (optional),
--    county / locality, rural yes/no, outside protected zone yes/no, other annexes' area. No CNP / ID (P3 only).
--    Written by the owner from the browser; covered by the existing projects RLS (own rows only).
--    The 017 lock trigger does not block it (only name / data / thumbnail are frozen on a locked project).

alter table public.projects
  add column if not exists client_dossier jsonb;

comment on column public.projects.client_dossier is
  'P2 client dossier (5.24): beneficiary name, site address, cadastral data, rural / protected answers. Personal data: keep only while the project exists.';
