# NEXT-2 — proposed next Chat 2 Neufert session

**Session:** `2.06.Neufert_Phase2-ArchitectEdits-F7_20261130` (Mon 30, or as soon as the partner architect's F2/F3 answers are in)
**Written by:** 2.05 (2026-11-27; 2.05 ran Fri 27 evening, pulled forward from Mon 30) · **Model:** Opus (legal content) · Keep it lean.

## Prompt

You are Chat 2 Neufert, session `2.06.Neufert_Phase2-ArchitectEdits-F7_20261130`. Talk to Costin in Romanian.

Read first:
- The §9 read-first files in `docs/MCA-DOC-CHAT-WORKFLOW-2026-11-22.md`. Write only in Chat 2 paths (§10).
- `docs/MCA-SPEC-CATUC-PHASE2-PLAN.md` §3 (F5, F7) and §4 (mapping table + F4/F6 review status).
- The partner review list `docs/research/2026-11-26-catuc-partner-review-list.md` (§2 questions, §5 the 2.07 addendum) and the architect's answers, if they are in (Chat 7 packages them; check `docs/` for `MCA-DOC-ARCHITECT-REVIEW-PACKAGE-2026-11-28.md` and any answers file). Never write the partner architect's name in content.
- Source of truth: `docs/references/catuc/catuc-169-2026-text.md` and `catuc-169-2026-articole.json`; Clarificări: `docs/references/catuc/catuc-clarificari-ocr.md`.

Task A — only if the architect's answers are in: integrate them into F2 `building-permit-process.new.md` and F3 `modular-prefab-regulations.new.md`.
- Key open point: CC1 / art. 440(3) (no technical checking) vs. art. 259(5) and F2 §3.2/§4.6. When answered, also align F6 Step A2 (`17-guides/building-permit-romania.new.md`) and `src/app/api/consultant/catucFacts.ts` (re-run `catucFacts.test.ts`).
- Other answers: 309(5)/309(6)/310(5) reading, metropolitan exclusion (294(2)(a)(ii)), arhitect-șef aviz scope, diriginte de șantier for CC1.
- Record each answer in the files' provenance sections; set `status` to the approved value the spec §8 deploy gate expects.
- If the answers are not in, skip Task A and say so in one line.

Task B — F7 `src/knowledge/17-guides/choosing-land-modular-home.md` → create `choosing-land-modular-home.new.md`:
- Same `id` as the live file. Chat 2 self-check (ITEM-5), RO first then EN.
- Rewrite the legal parts on CATUC, reusing F4 (CU for information art. 253(3)(a); POT/CUT Annex 1 + Clarificări pct. 7; PUD/PUZ triggers art. 82, 66, 257(9); several houses on one plot art. 240(7); parcelare art. 216, 218, 240) and F2 (notification only rural intravilan). Check NP 074 status before citing it.
- Mark `self-checked` in the spec §4 F4/F6 status table (add an F7 row).

Task C (small) — F5 `src/knowledge/06-regulations/RO/_meta.yaml`: sources → CATUC (spec §3 F5); fix "Legea 10/1995 — still in force" (mostly abrogated, art. 576(3)(c)).

Finish:
- Script check: every `art. N` cited exists in the JSON (0 missing). Art. 415/524 only in `text.md`. Script from 2.05 is easy to redo: extract `art. N` / lists / ranges, compare with the JSON article numbers.
- No TBD left. Run `node scripts/build-knowledge.mjs`, then `git checkout -- src/knowledge/_index.ts` (never commit it).
- `git status` first; commit with explicit paths; push (pre-push runs tsc when `src/` changes; if it fails on another session's file, wait and retry).
- One line in §6 of the current week's schedule doc.
- Write the next prompt into `docs/sessions/NEXT-2.md`. Candidates: separate `catuc-clarificari-2026.new.md` chapter (spec §1); F8–F10; RO blog `casa-modulara-romania` rewrite (after review).
- Do not start any other session.

## Context carried over from 2.18 (tiny houses research, 2026-12-03)
- `docs/research/2026-12-03-R8-tiny-houses.md`: library candidates, 30 example links, 25 layout patterns, presets P1–P12 with coordinates (§4: for Chat 5; §4.1: new models for Chat 3). Preset geometry was checked by a throwaway script, not by `rules/`.
- Open: clear height differs between docs (code 2.70 / 1.90, B0 and R7 about 2.40–2.50); R8 designs for 2.40. Books and several study figures not opened; no RO / EU tiny-house rule found.

## Context carried over from 2.17 (annex library articles, 2026-12-03)
- 4 articles x RO/EN/NL in `src/knowledge/17-guides/`: `annex-permit-routes`, `annex-notification-steps`, `annex-which-one`, `annex-distances-safety` (EN = no suffix, `.ro`, `.nl`). All end in `.new.md`: **not indexed, not visible on the site** until the partner architect reviews them (January).
- To publish: rename `*.new.md` -> `*.md`, remove the "draft, not reviewed" sentence in the top banner and the `status` line, run `npm run build:kb`. Tried on 2.17: 12 indexed, no broken `relatedArticles`, 1013 tests green. Screenshots: `docs/research/kb/2.17-*`.
- Architect / lawyer to confirm (marked in the texts): uses "and the like" (art. 299 (2) c)), what "cumulat" adds up, how 2.5 m is measured, who signs the F1 execution project, attached bathroom / kitchen (art. 294 (2) b) (iv)), Civil Code art. 612 / 615, P118, start-date wording of F-NOT_02.
- Garage: B0 says "2 modules in width", but an average car (about 4.4 m) needs 2 modules for **length** first, and one module of width is still tight for the car door. The article says so. Chat 5 should check this before a garage layout.
- UI (not changed): `/library/[articleId]` shows only the first 30% to visitors, so most safety notes sit behind the gate; page labels (Sources, Related Articles) are English in all languages. Decide before publishing.

---

## Context carried over from 2.16 (Neufert page refs, 2026-12-03)
- `docs/research/2026-12-02-R1b-neufert-page-refs.md`: R1's 60 rules and rules.ts mapped to Neufert 4th ed. printed pages (19 found, 20 close, 21 not found), annex figures, and "For Chat 5" rule updates (KIT-01 120, BTH-01 75, OFF-02 100, new SAU/GAR/SHP rules). rules.ts not edited.
- Private TOC of the book (chapter -> pages) is in the private folder's Neufert `_INDEX.md`. Printed page = PDF page - 13.

## Context carried over from 2.05 (F4 + F6, 2026-11-27)
- F4 `06-regulations/RO/urban-planning-pug-puz.new.md` (id `ro-urban-planning`, proOnly kept `true` like the live file) and F6 `17-guides/building-permit-romania.new.md` (id `building-permit-romania`) are written and self-checked. F4 cites 30 CATUC articles, F6 29 (+ Cod fiscal 474/476); 0 missing.
- No fact changed vs F2/F3; `catucFacts.ts` not touched. New verified facts in F6: art. 143(4)–(6) (0.1% state control contribution, half for notification, paid at the start notice) and art. 352(1)–(3) (0.5% ISC contribution, 50% at start, balance by acceptance). The old guide's "CSC 0.5%" is dropped (not in CATUC).
- F6 Step A2 mirrors F3 on technical checking (open with the architect). F2 left unchanged.
- Open in F4 provenance: Annex 1 POT definition — the consolidated text lists items 1–8 (uncovered terraces, alleys, parking, pools, pergolas, PV…) without saying whether they count or are excluded. Check the official M.Of. text before using the list (useful for F7).
- On swap `.new.md` → `.md`: remove the ST22 banner from the live F4 and F6 files.
- `build-knowledge` raised `articleCount` 16 → 17 in `_index.ts` (another session's `15-books` work, not F4/F6); restored, not committed.

## Context carried over from 2.08 (consultant CATUC awareness, ST13 + ST22)
- `src/app/api/consultant/catucFacts.ts` = the verified CATUC facts the consultant uses until F2/F3 go live (cached system block, all tiers). If F4/F6 or the architect's review changes a fact (e.g. CC1 / art. 440(3) technical checking, metropolitan exclusion), update this block in the same session and re-run `catucFacts.test.ts`.
- Retrieval: articles tagged `catuc` / `legea-169-2026` rank first on permit/CATUC questions, so the `.new.md` → `.md` swaps must keep those tags. Articles that still cite Legea 50/1991 / 350/2001 / DTAC get a PRE-CATUC note in the RAG context.
- ST22 banners ("Actualizare în curs …", RO+EN) are in 4 live library files (building-permit-process, modular-prefab-regulations, urban-planning-pug-puz, 17-guides/building-permit-romania) and 4 blog posts (`src/features/blog/catucBanner.ts`; RO casa-modulara-romania, permis-constructie-romania; EN building-regulations-romania-2026, choosing-architect-romania). **Remove each banner when its CATUC version goes live.** F6 replaces `building-permit-romania.md` → drop its banner then.
- RO blog `casa-modulara-romania` still says "Nu exista procedura simplificata" and AC valid 12 luni — wrong under CATUC; needs a content rewrite (after review).
- Golden test (5 questions, $0.15): `docs/research/2026-11-26-consultant-catuc-golden-test.md`.

## Context carried over from 2.07 (Q11–Q25, OCR, CATUC chapter)
- MDLPA Clarificări transcribed: `docs/references/catuc/catuc-clarificari-ocr.md` (pct. 3 = PUD via mayor's order for pre-CATUC PUDs; pct. 7 = new POT definition does not apply to PUG/PUZ approved before 25.08.2026; pct. 9 = PUZ intentions list, art. 66(3)–(6); pct. 11 = dezlipire 2 lots / PUD 3–12 lots / PUZ > 12 lots, art. 216–219, 240). Useful for F4.
- Ord. 975/2026 and Ord. 1.022/2026 confirmed. Q11–Q25 verification + errata: `docs/research/2026-11-26-catuc-answers-q11-q25.md` (Q14 errata: urgent-permit fee is art. 273(2), not 272(2)).
- New overview chapter `src/knowledge/06-regulations/RO/catuc-169-2026.new.md` (id `ro-catuc-169-2026`) — link to it from F4/F6 via `relatedArticles`.
- `src/knowledge/06-regulations/RO/_meta.yaml` still lists "Legea 10/1995 — still in force"; most of it is abrogated (art. 576(3)(c)). Fix when touching RO metadata.

## Context carried over from 2.04
- F3 done. The review list for the partner architect (F2 + F3, 12 questions) is in `docs/research/2026-11-26-catuc-partner-review-list.md`, and Chat 7 packages it for Sat 28.
- Open question that may change F2: Annex 6 puts P/P+1 single-family houses in **CC1**, and art. 440(3) says CC1 projects need no technical checking. F2 §3.2/§4.6 say checking is required for a permit. Wait for the architect's answer and don't edit F2 before then.
- Legea 10/1995 is mostly repealed (art. 576(3)(c)). If F4/F6 or the live files cite it as in force, correct it.

---

# Hand-over to Chat 5 — "A0: layout rules as data" (written by 2.12, 2026-11-30)

**Model:** Opus or Sonnet · code, Chat 5 paths only · does not replace the 2.06 prompt above.

## Prompt

You are Chat 5 Design + Drawings, session `5.NN.Drawings_A0-LayoutRules_YYYYMMDD`. Talk to Costin in Romanian.

Read first: the §9 files in `docs/MCA-DOC-CHAT-WORKFLOW-2026-11-22.md`, `docs/research/2026-11-30-R1-layout-rules.md` (§0, §1–§4, §6, §10, §12, §13), `src/features/design/layouts.ts` and `layouts.overlap.test.ts`.

Task: turn rules into typed data plus a pure checker (no UI yet). Interior 2.5 × 2.5 m; every rule keeps its R1 id, severity, cm values, RO+EN+NL text, source and `status: "draft"` (no architect review yet). Suggested files: `src/features/design/rules/{types,rules,check}.ts`, each under 500 lines.

Code in this order (block level, fits one module):
1. GEN-01, GEN-02, GEN-03 (move from the overlap test; the 24 presets must stay green).
2. GEN-04, GEN-05, BED-02, BED-05, KIT-01, BTH-01, BTH-04, OFF-02. Needs item tags and a front/head side per item; `path` = grid flood fill.
3. GEN-07, GEN-13 (need wall type per side).

Run the checker on all 24 presets and report every violation. Do not silently loosen a rule or move furniture to make it pass: list the failures and ask Costin which to fix. Leave GEN-11, GEN-12, BTH-05, BTH-06, KIT-06, KIT-09 for later (data missing in the model). Design the room input as a polygon with doors per side, so 2+ modules (R1 §10) need no rewrite.

---

## Context carried over from 2.15 (annex permits: text check + PT-2 texts, 2026-12-02)

- R3 note §6d: open points 1, 3, 5–8, 10–15 checked against the code text and the MDLPA clarifications (the clarifications say nothing about annexes). ✅ named uses, under-20 m² with foundation → N1, N2 in towns, no area limit in the F2 item, reception for F1; the rest 🟡 / ❓ for the partner architect (not before 15 Jan 2027) or a lawyer.
- PT-2 texts: `src/features/design/permits/routeSteps/` (draft, RO/EN/NL, test). When a fact changes, update them together with R3 §6d.
- Found: the state-control share is in art. 143 (4)–(6) (halved for notification); R3 §6c step 2 corrected in §6d. Payment moment for notification is unclear (no start notice).
- Not checked: Civil Code art. 612/615, P118, firearms rules, dwelling / tourism rules, price-announcement law, operating approvals. NL texts are our own draft translation.
- For the partner architect list: who signs the F1 / F2 execution project; is a site supervisor mandatory for a small permitted annex; covered terrace / roofed gazebo and F2; what "cumulat" adds up; art. 294 (2) b) (iv) for houses.
