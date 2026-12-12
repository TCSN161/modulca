-- Migration 021: public_renders_scored respects the RLS of public_renders (1.07 MAIN, 2026-12-12).
-- Applied on production 2026-12-12 with Costin's OK. Safe to run twice.
-- Before: the view ran with its owner's rights, so archived renders were readable by anyone.
-- Undo: alter view public.public_renders_scored reset (security_invoker);

alter view public.public_renders_scored set (security_invoker = on);
