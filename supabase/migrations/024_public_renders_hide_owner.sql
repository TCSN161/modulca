-- Migration 024: visitors cannot read who published a gallery image (1.10 MAIN, 2026-12-29).
-- Applied on production 2026-12-29 with Costin's OK, after the site code of the same PR
-- (src/features/gallery/service.ts reads named columns; an older `select *` would fail).
-- Before: the "anyone can view" policy opens whole rows, so the public key could read
-- user_id (the account id) and user_tier of every published render.
-- The server keeps full access (service_role). Safe to run twice.
-- After applying: /gallery opens, and the public key gets "permission denied" for user_id.
-- Undo: grant select on public.public_renders to anon, authenticated;

begin;

revoke select on public.public_renders from anon, authenticated;

grant select (
  id, slug, image_url, thumb_url, file_size_kb, engine_id, prompt_excerpt, latency_ms,
  room_type, style_direction, finish_level, module_count, area_sqm, estimated_cost_eur,
  show_price, is_admin, status, rating_sum, rating_count, view_count, score_weighted,
  country, created_at, updated_at
) on public.public_renders to anon, authenticated;

commit;
