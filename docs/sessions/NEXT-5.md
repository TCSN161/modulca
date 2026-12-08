# NEXT-5 — proposed next Chat 5 Design + Drawings session

# 5.21 — A2 rooms: walls that make sense, door side, rooms of 2+ modules (written by 5.21, 2026-12-08)

**Done** (master). Costin confirmed the point-4 UI on 8 Dec ("Da, așa"). MAIN told before `store.ts` / `moduleDefaults.ts` were touched.

- **Defaults per house** (`houseWalls.ts`, used by `computeWallConfigs(row, col, Map<key,type>)`, `landSync`, and the store load): rooms = neighbours of the same kind joined open (living, kitchen + living, office, hallway, annex types; never bedroom / bathroom / storage); different rooms = partition (`solid`, or `door` set on BOTH modules); interior doors toward circulation (hallway > living > kitchen > office > bedroom > storage; bathroom → hallway > living > bedroom > office, never the kitchen), kept only if both rooms still furnish clean (checker, any preset / turn; hallway always takes it); rooms without an interior door get the exterior door, access side first (south: the land has no access side yet). Bathroom closed + **new `WallType` "window-high"** (60 × 40, sill 170; 3D `components/shared/highWindow3d.ts` in module3d + WallBuilder, plans / section / walkthrough, +€350, letters RO Fs / EN HW / NL HR). Living / office / bedroom / kitchen windows on free exterior walls, bedroom / kitchen / living keep ≥ 1 solid (Costin (a); living added for the TV / sofa wall), chosen with the checker.
- **Saved designs** (`defaultLayout.ts upgradeAutomaticWalls`, on load): walls still equal to the pre-A2 automatic ones (`legacyWallConfigs`) or all solid / shared are moved to the A2 defaults; untouched layouts (first preset, 0°, no moves) get the best preset + turn. User-chosen walls / layouts are kept. **The demo house (12 modules) comes out with 0 findings in every room**, bedroom 1 first (test + `docs/research/rules/A2-demo-bedroom-clean-ro.jpg`).
- **Door side (b)**: `bestLayout` / `bestRotation` (`rules/suggestRotation.ts`); new modules and migrated ones get the best preset + turn; the Layouts picker turns a preset to the module's door when picked, shows the solid-wall note only when the preset is not clean at its best turn, and "Does not fit this module's doors" when no turn works. New hallway preset **Passage** (doors on 3 sides, coat hooks + shoe cabinet in a corner).
- **Rooms of 2+ modules (c)**: no new field; `rooms.ts` (groups = open walls on both sides, `withInteriorWall`, `joinModules`, `separateModules`), store actions `setInteriorWall` / `joinModules` / `separateModules`. Checker: `rules/houseRoom.ts` builds ONE `RoomInput` (union of interiors + the 50 cm wall gap, outline traced, openings of every outer side, items of every module, others' ids `row,col:id`); the Layout check panel gets `house` and shows "cameră din N module". Defaults furnish a joined room as one (`fitRoomLayouts`). Tests: 2 side by side, L of 3, 2 × 2, join / separate.
- **Configure UI** (All Modules, `RoomControls.tsx`): click the line between two modules → "Aceeași cameră (deschis)" / "Perete cu ușă" / "Perete plin" (both modules); Shift + click → "Unește în cameră" / "Separă" (separate = first wall gets a door); a joined room shows one name + "cameră · N module". Interior walls in the sidebar / single-module plan are also set on both modules; interior cycle = same room → door → solid (no more one-sided "none").
- **(c) "Make this wall solid"**: button under GEN-07 / GEN-13 rows (one-module rooms), warn only, never automatic.
- **Speed**: GEN-05 no longer rebuilds the room outline per grid cell (rectangles = bounds check): 12 → 4 ms per check; house defaults memoised (2-module house ~0.4 s cold in vitest).
- **Screenshots** (local, demo data, RO): `A2-demo-bedroom-clean-ro.jpg`, `A2-kitchen-living-2-module-room-ro.jpg`, `A2-wall-between-menu-ro.jpg`, `A2-two-bedrooms-joined-ro.jpg`, `A2-two-bedrooms-room-check-ro.jpg` (a joined room shows the real 50 cm joint path problem).
- **Gates**: tsc 0, `npm run test:run` 1267+ green (snapshot: bathroom presets lose 6 window findings with the high window, + `hallway/passage` clean).

## Not done / not verified (A2)

- Not checked on prod (the migration runs on Costin's saved demo on next load: walls still automatic → A2). Elevation drawing still shows only a normal south window; Inspector / Scene3D window counts ignore `window-high`.
- Checker room type of a mixed room (kitchen + living) = the active module's type, so kitchen rules run only from the kitchen tab.
- The Layouts picker scores presets on the module alone, not on the joined room; "make this wall solid" is offered only for one-module rooms.
- Wall thickness of partitions = 25 cm per module (2 × 25 between rooms), as before; Costin's ArchiCAD build-ups not applied.
- Access side from the land (street side) not modelled → south. `wizard/generator.ts` keeps its own pre-A2 wall copy (only the price key added).
- Next: presets spanning 2 modules (R8 P7–P10, garage GAR-01/02) on top of this; garage stub → active type.

# 5.17 — "Vreau o anexă" entry (written by 5.17, 2026-12-07)

**Done** (branch `claude/annex-entry-517-7361eb`, PR to master). W50 goal 1 / test-2 finding: an annex < 20 m² starts without painting modules on the map.

- **Where:** Choose step (`/project/[id]/choose`) has a card "Vreau o anexă / I want an annex / Ik wil een bijgebouw" above the three land options. `/project/new` has the same option (also `?start=annex`): it creates an empty project and opens `/project/<id>/choose?start=annex`.
- **Flow (3 steps):** annex type (the 5 with presets: gazebo, summer kitchen, sauna, shed/workshop, garden office; bathroom, technical room, garage, private gym shown "coming soon" with their notes) → module height (standard / low; low disabled where `lowModuleOk` is false: sauna, garden office) with the `HEIGHT_TEXT.note` → furnished preset (top-view thumbnail + RO/EN/NL name) → "Creează anexa" places one module and opens the Design step.
- **Placement:** no plot → one cell at 0,0; a drawn plot → its grid is kept, every module is cleared and the annex goes on the first (north-west) cell. The entry warns first when the project already has modules. Height and preset are written on the module (`heightVariant`, `layoutPreset`), so Configure, PermitTracker (`designAnnexDefaults`: annex, type, 9 m², 2.5 / 3.0 m), render and presentation continue as usual.
- **Code:** `features/design/annex/annexStart.ts` (logic, reuses `ANNEX_TYPES`, `MODULE_HEIGHTS`, `getPresetsForType`), `annex/annexEntryText.ts` (RO/EN/NL), `components/annexEntry/{AnnexEntryFlow,AnnexEntryCard,PresetPlanThumb}.tsx`; 13 lines in `MarketplacePage.tsx`, option in `app/(app)/project/new/page.tsx`. The 11 annex presets got RO/EN/NL `name` / `about`.
- **Tests:** `annexStart.test.ts` (types, heights, cells, store + PermitTracker defaults, every preset fits the auto walls, i18n), `AnnexEntryFlow.test.tsx`, `/project/new` page test (+2).
- **Browser** (local dev, demo mode, data cleared after): `docs/research/rules/5.17-1-choose-annex-card.jpg`, `5.17-2-annex-type.jpg`, `5.17-3-annex-preset.jpg`, `5.17-4-design-step.jpg`, `5.17-5-permit-tracker.jpg` (Anexă · Magazie/atelier · 9 mp · 2,5 m prefilled). No console errors.
- **Not done / for others:** soon types stay disabled (no presets / need 2 modules → A2). Low module + tall items (steel shelving 190 in 1.90 m clear) not re-checked here. Technical → Specifications still shows old data (2700 mm, steel/SIP) → 5.18. Not checked on prod or mobile width; hero / landing buttons not changed (hotspot files) — they reach the card through `/project/demo/choose`.

# 5.16 — small-space presets from R8 (written by 5.16, 2026-12-04)

**Done** (5749a37, 39c78e4, 8ba1a6a + docs). 8 new one-module presets in `features/design/smallSpaceLayouts.ts`, appended by `layouts.ts` to the room type of the same name (43 presets in total). Picker shows the new RO / EN / NL `name` / `about` (`presetText`, `ConfigPanel.tsx`); older presets stay English.

| Room type | id | RO name | R8 | needsSolidWall |
|---|---|---|---|---|
| bedroom | `alcove-guest` | Cameră de oaspeți cu pat în nișă | P1, PT-02/03/09 | east, south |
| bedroom | `bunk` | Cameră cu pat supraetajat | P4, PT-04/11 | east, north |
| bedroom | `twin-guest` | Cameră de oaspeți cu două paturi | PT-21 (new) | south |
| garden-office | `desk-daybed` | Birou de grădină cu pat de oaspeți | P2, PT-10/18 | north |
| garden-office | `writer` | Colțul scriitorului | P3 | north |
| garden-office | `yoga` | Studio de yoga / mișcare | P6 | north |
| living | `window-seat` | Cameră de lectură cu banchetă la fereastră | P5, PT-12/18 | east |
| living | `dining-nook` | Colț de masă cu banchetă | PT-13 (new) | — |

- **Rules:** `rules/check.small.test.ts` runs every rule with the standalone walls + the preset's solid sides: 0 block, 0 warn, 0 tips. No rule changed. `needsSolidWall.test` agrees with the derived sides. Snapshot (all-window standalone walls) only adds the GEN-07/13 lines those sides explain.
- **Changed against R8 to pass:** P1 single 90 instead of double 140 (a 140 bed facing a centred door in one module is always ≤ 110 cm from the door wall → GEN-04 warn, same as `bedroom/rest`). P2 desk 120 not 160 (160 left 65 cm for the chair, OFF-02) and desk/shelf moved 40 cm off the west window. P3 bookshelf → wall shelf over the desk (east/west are windows in a garden office, GEN-07). P4 bunk 40 cm off the west window, head on the solid east wall (a tall item needs a wall behind it, GEN-13). P6 mirror on the north solid wall; mats 24 cm apart.
- **Safety (B0/R8):** no sleeping loft (PT-06 needs 294 cm). Bunk upper mattress ~150, guard to 175: ≥ 90 cm above even at 240 clear. Bedroom / living have no low variant; garden office is `lowModuleOk: false`.
- **Left out:** R8 P7–P10 (sauna + rest room, guest studio with wet core, summer kitchen with big table, office suite with WC) need presets spanning 2 modules, internal walls and the 550 × 250 frame → **A2** (multi-module data model). P11 tiny house and P12 fold-away studio (two-state items) → after A2 / two-state data.
- Gates: tsc 0; `npm run test:run` 1171/1171 (before the commit split; design folder 601/601 after); `next build` ok.
- Browser (demo mode, local dev with Supabase env empty, data removed after, server stopped): `docs/research/rules/5.16-alcove-guest-ro.jpg`, `5.16-bunk-ro.jpg`, `5.16-writer-garden-office-ro.jpg`, `5.16-reading-room-living-ro.jpg` — "Nicio problemă găsită" with the real walls, RO names in the picker, no console errors. Not checked on prod or mobile width.

**For Chat 3 — models still missing** (now placeholders in `furniturePlaceholders.ts`, sizes there; R8 §4.1 order):
1. Storage bench, parametric 100–180 × 45 × 45 (bunk, writer, yoga, dining nook).
2. Bunk bed 2 × 90 × 200, upper mattress ~150, ladder + guard to 175.
3. Headboard shelf 30 × 90 × 90; fold-down table 70 × 60 open (two states later).
4. Window seat with storage 250 × 60 × 45.
5. Wall shelf 120 / 160 × 25 × 30 (hung at 140).
6. Armchair 75 × 75 × 80; Side Table 45 × 45 × 50; Sideboard 80 × 40 × 80 (old kit path today).
- Already real (no work): Single Bed 80/90, Wardrobe 80, Nightstand 40, Chair, Dining Table 120 × 75, desks 120/160, Office Chair, Drawer Unit, Bookshelf 100, Yoga Mat, Mirror 60, Coat Rack primitive.

**Open**
- Other screens still show `preset.label` (English): Review tab line in ConfigPanel uses the new name, but Render / Walkthrough / presentation slides do not.
- Raised bed on drawers (PT-01) and a double alcove wait for an off-centre door option (`doorSide` only picks the wall today).

# 5.15 — plan-limit messages in the editor, /terms referral draft (written by 5.15, 2026-12-04)

**Done**
- `features/plan-limits/errors.ts` maps the 017 hints (`project_locked`, `project_limit`) and ai-render 423 to `saveBlocked` / `createBlocked` / `renderBlocked`; `ProjectServiceError` now carries `hint`.
- Every editor save reports through `saveActiveProject` (autosave, Save buttons, Finalize, Express); `PlanBlockedNotice` (message + `/dashboard/active-projects` + `/pricing`) is mounted in `CloudSyncProvider` and `ExpressPage`; `/project/new` shows it inline.
- Render: POST body sends `projectId`; 423 shows the translated text in the status bar and the notice.
- Client-only limit checks (`/project/new`, Finalize) use the new text only when `/api/plan/projects` says enforced; otherwise unchanged. Under enforcement Finalize lets an existing project save (the database decides).
- Draft only: `docs/drafts/terms-referral-section-2026-12-04.md` (RO/EN/NL). `/terms` not edited.
- Checked in the browser: render 423 (simulated response, RO). Save and create refusals: unit tests only; nothing checked against a database with 017 enforcing.

**Open**
- `GET /api/ai-render` (Text → Image) has no `projectId` check, so a locked project can still render in that mode, and upscale is not checked either (Chat 3/4, server).
- Off enforcement (existing behaviour): Finalize "Save Project" at the plan limit shows the upgrade box even when updating an existing project.
- No UI calls `duplicateProject` today; its error would carry the hint.
- Before publishing the terms: see "De hotărât înainte de publicare" in the draft (Stripe credit only with a test key, month expiry, burst wording, beta wording).

# 5.14 — referral + downgrade UI (written by 5.14, 2026-12-04)

**Done** (d56ebe1, 193f1fc, 5388c30, a778425, 14b53ab). Everything hides itself unless `/api/plan/projects` says `enforced && schemaReady` (locks, banners, choose screen) or `/api/referral` says `enabled` (referral link + page).

1. **Dashboard** (`app/(app)/dashboard/page.tsx`): locked projects = `LockedProjectCard` (thumbnail with lock, name, date, "Blocat" badge, View + Delete; no editor link). With locks on, the project counter and "New project" count active projects only; at the limit `plan.limit.createBlocked` + links. Read-only view `/dashboard/locked?id=` (`LockedProjectView`): why it is locked + CTA (choose active / plans), modules, area (modules × 9 m²), saved renders (signed URLs), plan; export = JSON summary (summary + full project data), print-to-PDF, render download; delete (soft, to trash).
2. **Choose active projects** `/dashboard/active-projects` (`ChooseActiveProjects`): checkboxes up to `maxProjects`, default = current active set (most recent first), counter, POST `/api/plan/active` in recency order, 429 → next date, cooldown date shown after a save. `?before=1` = choose before a promo / bonus ends (Explorer limit, `lockedOnExplorer` preview) → **use this link in the 4.06 promo 7-day email** (decision 8).
3. **Referral** `/dashboard/referral` (`features/referral/components/ReferralPage`): link (copy, WhatsApp `wa.me/?text=`, `mailto:` — sent by the user), anonymous "Prieten N — status" rows from counts, months this year / cap, rules with numbers from the API, beta-invite note, Premium-until date, rewards-off note. Dashboard card "Invită un prieten" only when enabled.
4. **Banners** (`PlanBanners`): red while `paymentGraceUntil` runs (button = Stripe portal when the user has a customer id); amber when `lockedCount > 0` (+ "Planul tău s-a încheiat" on Explorer). `/api/plan/projects` now also returns `paymentGraceUntil` (additive).
- Copy: `plan.*` and `referral.*` in ro/en/nl.json (RO wording from the R10 §4 draft). **Costin must read the RO text before enforcement goes on.**
- Dev-only test hooks (never read in production builds): `localStorage.mca_plan_mock` (PlanProjectsResponse JSON, POST simulated), `mca_referral_mock`.
- Tests: 53 in plan-limits / referral / dashboard; full suite 1089/1089; tsc 0; `next build` ok. Screenshots (demo mode, local server with Supabase env empty, mocks; data removed after): `docs/research/billing/5.14-*.jpg`.

**Not done / open**
- In the editor: saving a locked project (`project_locked` hint) and rendering (423) still show the generic error; keys `plan.locked.saveBlocked` / `plan.locked.renderBlocked` exist but are not wired (design store / RenderPage are other folders). Opening `/project/<locked id>/…` directly still opens the editor (writes fail in the DB).
- `plan.limit.createBlocked` not wired into `canCreateProject()` reason / `/project/new` (auth store = hotspot).
- Referral "Termeni și condiții" links to `/terms`, which has no referral section yet (UCPD art. 7: terms must be published) → Chat 4 / legal.
- Choose screen: thumbnails show a placeholder when the project has no saved thumbnail; module counts are not in the plan response.
- Not checked on prod, NL/EN only via tests, no mobile-width screenshot.

## For Chat 5 (UI) — referral + non-destructive downgrade (from 4.07, 2026-12-03)

Server side is on master (spec `docs/research/2026-12-03-referral-downgrade-spec.md`, decisions §8). All of it is a no-op until MAIN applies migration 017 and turns the flags on, so the UI must handle `enabled:false` / `schemaReady:false` / `enforced:false` by hiding itself.

**Routes (Bearer auth via `authHeaders()`)**
| Route | Use | Shape |
|---|---|---|
| `GET /api/plan/projects` | dashboard locked cards, "choose active projects" screen, banner | `PlanProjectsResponse` in `src/features/plan-limits/api.ts`: `{ enforced, schemaReady, effectiveTier, maxProjects, explorerMaxProjects, activeCount, lockedCount, canCreate, swap: { cooldownDays, lastSwapAt, nextSwapAt, available }, projects: [{ id, name, thumbnail, createdAt, updatedAt, locked, lockedAt, chosen, lockedOnExplorer }] }` |
| `POST /api/plan/active` `{ activeIds: uuid[] }` (priority order) | save the choice | 200 → `{ ok, swapped, ...PlanProjectsResponse }`; 400 `empty` / `too_many` / `bad_body`; 404 `unknown_project`; 409 `migration`; 429 `cooldown` + `nextSwapAt` |
| `GET /api/referral` | referral page | `{ enabled:false }` or `{ enabled, rewardsEnabled, code, link, inBeta, rules: { friendTrialDays, activationWindowDays, activationHoldDays, paidHoldDays, maxMonthsPerYear, maxPending }, stats: { pending, activated, paid, rejected, monthsThisYear, monthsCap }, bonusPremiumUntil }` — counts only, never friends' data |
| `POST /api/beta/claim` (existing, store calls it) | now also returns `bonusPremiumUntil`, `bonusPremiumActive`, `paymentGraceUntil`, `maxProjects`, `lockedProjectCount`, `referral: { reason, consumed, friendGrant }` | |
| `POST /api/ai-render` | send `projectId` in the body so a locked project gets **423 `project_locked`** before quota is used | |

**DB behaviour the UI must expect (after 017)**: saving a locked project fails with Postgres error hint `project_locked` (projectService `saveProject` returns the error → show "read-only, upgrade or choose it as active"); creating/duplicating when the plan is full fails with hint `project_limit`; restoring a project from the trash while full brings it back locked; uploading a render into a locked project's Storage folder is refused by policy.

**Store** (`useAuthStore`): `bonusPremiumUntil`, `lockedProjectCount`; `canCreateProject()` counts active projects only and its reason now says locked projects stay saved (replace with an i18n key). `getEffectiveTier()` includes referral Premium. `?ref=CODE` on any page is kept 30 days (`REFERRAL_CODE_STORAGE_KEY`, `src/features/referral/client.ts`) and sent with the claim; the referral link is `/register?ref=CODE`.

**Screens to build**: locked card (thumbnail, name, date, lock badge; actions: view summary, export, delete — no edit / render / duplicate); read-only summary view + export (renders + JSON/PDF summary; data is readable, only writes are blocked); "choose active projects" (checkbox up to `maxProjects`, or `explorerMaxProjects` before a promo / bonus ends using `lockedOnExplorer` as preview; show `nextSwapAt`); banner when `lockedCount > 0` or `paymentGraceUntil` set; referral page (link copy/share, progress counts, months this year / cap, terms link); promo 7-day email link "choose your active projects" (decision 8 — new copy shown to Costin first, then 4.06 templates).

**Copy keys needed (RO / EN / NL, Costin approves the RO wording; private draft in modulca-private R10 file)**
`plan.locked.badge`, `plan.locked.cardHint`, `plan.locked.readOnlyNotice`, `plan.locked.saveBlocked` (for `project_locked`), `plan.limit.createBlocked` (for `project_limit` + canCreateProject), `plan.locked.renderBlocked` (423), `plan.choose.title`, `plan.choose.intro`, `plan.choose.counter` ("{n} / {max} active"), `plan.choose.save`, `plan.choose.cooldown` ("next change on {date}"), `plan.choose.tooMany`, `plan.choose.preDowngradeIntro`, `plan.banner.locked` ("{n} projects locked — upgrade or choose"), `plan.banner.grace` ("payment failed, plan kept until {date}"), `plan.export.locked`, `referral.title`, `referral.intro`, `referral.copyLink`, `referral.copied`, `referral.share`, `referral.stats.pending`, `referral.stats.activated`, `referral.stats.paid`, `referral.monthsThisYear` ("{n} / {cap} months this year"), `referral.rules.friend`, `referral.rules.activation`, `referral.rules.paid`, `referral.rules.cap`, `referral.rules.noCash`, `referral.betaNote` (link counts as beta invite), `referral.bonusUntil` ("Premium until {date}"), `referral.termsLink`.


# 5.13 — PT-2 card, route.ts fixes, R1b annex rules (written by 5.13, 2026-12-03)

**Read this first.** "From 2.15" below is done (PT-2 + the 4 route.ts points).

## Done (13779a2, fb044e9, e13da5d + docs)

1. **PT-2** (`components/technical/PermitTracker.tsx`): once the route card knows the route, the list is `ROUTE_STEPS[stepRouteKey(result)]` (F1 / F2 / N1 / N2 / NH / AC); while the route is unknown it is the generic `PERMIT_STEPS`. `ROUTE_STEPS_DISCLAIMER` is always shown, with "Pașii pentru ruta X" or "lista generală". Titles, text, documents, who, deadline, fee and articles come from the route data (so in N1 / N2 / NH `dtac` / `avize` / `ac` read "Proiect tehnic…", "Depunerea notificării", "Răspunsul primăriei"). Ticks, notes and DOC refs are saved per id, so they survive a route change. Progress counts the shown list. The card and the tracker share `useRouteResult()` (exported from `PermitRouteCard.tsx`). The rest of the tracker UI is RO / EN / NL in `permits/trackerText.ts` (kept out of the locale JSONs, like `rules/uiText.ts`). `steps.ts`: the old-law claims are gone (ISU "over 28 m", start notice "10 days", "occupancy permit"), replaced with the 2.15 AC wording. There were no literal `TODO(Chat 2)` markers left in code.
2. **route.ts** (R3 §6d), each with a test: (1) F2 only with `fixedRoof === false`; a covered terrace (any area) or an unanswered roof question goes F1 / N1 / AC; new card question "Acoperiș fix?" for terrace / pergola only; (2) note `cumulativeArea` on detached F1 / N1; (3) no `annexUseUnclear` for a garage on N1 (still on F1); (4) note `kitchenBathExtension` (art. 294 (2) b) (iv) 🟡) on attached bathroom > 25 m² or attached summer kitchen, route stays AC. New texts in `permitRoute` (RO / EN / NL JSONs, 3 keys + 1 reworded note).
3. **R1b §4.2 rules**, all `status: "draft"`, source = Neufert 4th page: SAU-02 (clear height 200 / 180), SAU-03 (bench depth < 50 warns), SAU-05 (door swings out; skipped when a partition splits the module, because then the module door opens into the changing area and the cabin door is not modelled), SUM-01 (≥ 30 counter beside the hob), SUM-02 (≥ 60 hob–sink), WSH-01 (90 / 70 in front of a workbench, work stool ignored like the OFF-02 chair), OFF-05 (≥ 1.5 m² = desk front width × free depth, recommend), BTH-10 (55 in front of a tub), BTH-11 (room ≥ 160 × 200, recommend), GAR-01 (≥ 250 × 500), GAR-02 (car needs ≥ 220 clear), SHP-01 (≥ 400 wide), SHP-02 (passage 120 / 90), SHP-03 (door ≥ 100). New checks in `check.ts`: `roomMinSize`, `ceilingGrade`, `doorSwingOut`, `adjacentRun`, `itemGap`, `freeArea`, `doorWidth`; rule-only room types `garage` / `gym` / `shop` (no module type yet); tag `car`. Unit tests `rules/check.r1b.test.ts`.
   - **Not coded** (`R1B_DEFERRED_RULE_IDS`): SAU-01 cabin footprint and SAU-04 headroom above the upper bench (need the cabin as its own room and the seat height of a bench set with a backrest; the bench-set item top 135 is the backrest), WSH-02 (no machine tag), OFF-04 (desk-side passage; GEN-05 covers the path to the desk), GYM-01/02 (item data), SUM-03 (= KIT-01).
   - **Presets run** (35 standard + annex low variants): SUM-01/02 never fire today (no hob in the summer-kitchen presets; the grill is outside). **Fixed** (clearly wrong): 5.12 `workshop/workbench` tool cabinet stood 35 cm in front of the bench → moved to z 1.75 (90 free). Low sauna module: SAU-02 warn (190) next to ANX-02 block, as expected.
   - **Flagged, not changed** (snapshot): `bathroom/spa` BTH-10 warn, 40 cm in front of the tub (layouts.ts is a hotspot, padureata session open); `sauna/lying` SAU-03 warn on `bench-low` 30 cm, which is the foot step (fix = relabel "Sauna Step", but the label drives the 3D model lookup owned by 3.x).
- Gates: tsc 0; `npm run test:run` 1009 passed, 3 failed, all in 3.17's uncommitted P2 furniture files at that moment (`furnitureVariants*.test.ts`), none in 5.13 files; after 3.17 committed (5255f80, 3b34c16) `components/shared` is 21/21 green; `next build` ok.
- Browser (demo, RO, local dev, data restored after): `docs/research/rules/5.13-permit-f1-sauna-ro.jpg` (F1 steps, saved tick on reception kept, cumulative note), `5.13-permit-n1-workshop-project-ro.jpg` + `-steps-ro.jpg` (N1 titles from the data), `5.13-permit-ac-house-ro.jpg` (13 AC steps, CU tick + DOC kept). No console errors. Not checked on prod or mobile width.

## For Costin: value changes (R1b §4.1) — NOT applied, need your OK

| Rule | Now | Proposed (Neufert p.) | Presets that would flag |
|---|---|---|---|
| KIT-01 work aisle | pass 100, block 90 | pass **120**, block 90 (p. 149) | 4 new warnings: `summer-kitchen/line` (counter-l, sink: 100), `summer-kitchen/galley` (counter-n, sink: 100), `kitchen/l-shape` (sink: 110), `kitchen/island` (counter-back: 100). In one 2.5 m module two 60-deep runs + 120 do not fit |
| BTH-01 in front of WC | pass 60, block 55 | pass **75**, block 55 (p. 161) | none |
| OFF-02 behind the desk | pass 80, block 70 | pass **100**, block **80** (p. 235) | 2 new warnings: `bedroom/workspace` (desk: 80), `office/dual` (desk1: 80) |
| BTH-04 shower | shortest side ≥ 80 | also accept a 90 × 75 tray (p. 160) | none (no 90 × 75 tray in the presets; showers are 90 × 90, 80 × 90, 120 × 120) |
| all | `source` | add "Neufert 4th p. N" to GEN-03 (113), BED-05 (159 🟡), KIT-01 (149), BTH-01 (161), BTH-04 (160), OFF-02 (235) | none (text only; left for the same OK) |

## Open / next

- SAU-03 on `sauna/lying`: relabel the step (needs the 3.x model owner) or exempt items ≤ 30 deep under a bench.
- BTH-10 on `bathroom/spa`: move the item in front of the tub when layouts.ts is free.
- Still to do from 5.12 "Next": A2 multi-module rooms, garage on 2 modules (GAR-01/02 are ready for it), low height in the other 3D views and drawings, PermitTracker on mobile width.
- The "Permit Tracker" button on the Technical page is still English (TechnicalPage.tsx, not touched).


# From 2.15 (Chat 2, 2026-12-02) — PT-2 texts delivered, route.ts to change (DONE in 5.13)

PT-2 is unblocked. Texts: `src/features/design/permits/routeSteps/` (F1, F2, N1, N2, NH = house notification, AC), RO/EN/NL, status draft.

**Card (PT-2):** `ROUTE_STEPS[stepRouteKey(result)]`; `null` = route unknown, keep the current list. Always show `ROUTE_STEPS_DISCLAIMER`. Step ids reuse `PERMIT_STEPS` ids where they match (cu, topo, geo, avize, mediu, isu, dtac, ac, diriginte, osb, receptie, intabulare; new: check, project, build, declaration, pte), so saved state survives. In N1 / N2 / NH the ids `dtac`, `avize`, `ac` mean project, filing, town hall decision: show the titles from the data, not from `PERMIT_STEPS`. This replaces the "TODO(Chat 2)" for ISU / mediu / start notice / reception (the old "28 m" and "10 days" claims are not in CATUC). `steps.ts` was not touched.

**route.ts changes** (reasons: R3 §6d; none made here):

1. **F2 too permissive (do first):** `terrace-pergola` + demountable gives F2 at any area, even with a fixed roof. Art. 299 (2) b) 4 names only demountable outdoor terraces and pergolas; covered terraces are named separately (art. 299 (2) c), 294 (2) a) (i)). Add a "fixed roof?" input; if yes, continue to F1 / N1 / AC.
2. **Cumulative area:** only the new annex is compared with 20 / 50 m². Add "area of existing annexes on the plot" or a note asking to add them up (🟡).
3. `annexUseUnclear`: drop it for `garage` on the notification route (garages are named in art. 294). A plain storage shed is named in art. 299; only the workshop use is unclear.
4. Optional note for an attached bathroom > 25 m² or kitchen extension: art. 294 (2) b) (iv) may allow notification (🟡, partner architect). Keep AC.


# 5.12 — first product "Anexă < 20 m²", lot 1 (written by 5.12, 2026-12-02)

**Read this section first.** It does not replace the prompts below (PT-2 at the top, A1/A2 further down); it updates them.

## Done (80452ec, 023d234, cfcba15 + docs)

1. **Annex room types + presets** (`src/features/design/annex/`): `annexTypes.ts` = catalogue, RO/EN/NL labels, R7 tier, `lowModuleOk`, B0 notes; 5 active room types in `MODULE_TYPES` (`gazebo`, `summer-kitchen`, `sauna`, `workshop`, `garden-office`), stubs `bathroom` / `technical` / `garage` / `gym` = `status: "soon"` (hidden from the palette, shown only in the permit question). `annexLayouts.ts` = 11 presets (gazebo 3, others 2) with B0 sizes, spread into `ROOM_LAYOUTS`. Smart-default walls per type (`ANNEX_DEFAULT_WALLS`, used by `store.ts computeWallConfigs` and `rules/adapt.ts standaloneWalls`): gazebo open, summer kitchen open south, sauna / workshop door south, garden office door south + windows E/W.
   - B0 findings: grill = `FurnitureItem.outside` (drawn 61 cm east of the module, not under the roof; excluded from the room checker and the interior test); sauna = cabin 2.5 × 1.5 × 2.1 m ≈ 7.9 m³ with a partition item (tag `partition`, skipped by GEN-13); garage = stub with the "2 modules" note.
   - New draft rules (`rules.ts`): **ANX-01** grill not inside a roofed module (all types except the open terrace deck; B0 §0 #2), **ANX-02** sauna heater needs ≥ 200 cm room height (Harvia manual, B0 §1.3). All 11 annex presets clean (snapshot).
   - 3.15's real GLBs are picked up when the footprint matches (sauna bench set 180, heater, grill, counters, workshop set seen in 3D). Labels without a matching size stay placeholders (`furniturePlaceholders.ts`).
2. **Low module** (`annex/moduleHeight.ts`): `ModuleConfig.heightVariant?: "standard" | "low"` (missing = standard, old projects unchanged). Low = ≤ 2.5 m total, 1.90 m clear (R7 §5), door 1.80. `components/configure/ModuleHeightPicker.tsx` in the Layouts tab of ConfigPanel, annex types only, always with the RO/EN/NL note (comfort → standard; standard = notification or AC steps). Checker ceiling 190 cm on low; single-module 3D (`WallBuilder` `heights`, `Ceiling height`) draws the lower walls.
3. **PermitTracker route** (`permits/route.ts`): `annexType`, `attached`, `commercialUse`; commercial → AC; **F2** art. 299 (2) b) 4 (demountable terrace / pergola, any setting, not in protected zones); attached → AC as extension (art. 259 (2) b), (3)) except **N2** art. 294 (2) b) (x) (bathroom / technical ≤ 25 m², any setting); metro exclusion on N1 only; notes `attachedAsk`, `annexUseUnclear`, `terracePergolaLimits`, `sanitaryTechnicalNewModule`, `lowModuleHeight`, `terracePergolaMaybeNone`. Card: annex type select (stubs "în curând"), attached, commercial; kind / type / height prefilled from an annex-only design (`designAnnexDefaults`, low = 2.5 m, standard ~3.0 m). Tests: 19 route + 6 card + 4 picker + 12 annex.
- Screenshots (local, demo data, RO): `docs/research/rules/5.12-summer-kitchen-grill-outside-ro.jpg`, `5.12-sauna-low-module-warnings-ro.jpg`, `5.12-sauna-cabin-standard-top-ro.jpg`, `5.12-workshop-low-module-ro.jpg`, `5.12-permit-card-workshop-low-f1-ro.jpg`, `5.12-permit-card-attached-ac-ro.jpg`.
- Gates: tsc 0, `npm run test:run` 853/853, `next build` ok.

## Not done / not verified

- Not checked on prod. Only the single-module 3D (Visualize) draws the low height; "All Modules", walkthrough, render and the drawings (Section / Elevation) still draw 2.70 m.
- The standard module "~3.0 m total" is an estimate (R3 §6 #4, R7 §4–§5): replace with the ArchiCAD total height when it arrives.
- Legal points still ❓ for **Chat 2** (all results say "probabil" + art. 257): R3 §6 #1 (sauna / workshop / office / gym / garage as "and the like"), #4 (2.5 m measured to the ridge — we use total height), #5 + #6 (attached modules; does a new module count for N2), #7 (F2 area / height limits; attached pergola), extravilan rural annexes (we answer AC), heritage in F1. Fire rules for sauna / grill (P118) not checked.
- B0 items not modelled as presets: sauna glass door (a closed door blocks the GEN-05 path; drawn as a 75 cm opening), guard rail, gym, garage.
- Terrace/dining keeps its BBQ inside: ANX-01 skips the open terrace deck. If terraces ever get a roof, move it out like the summer kitchen.
- Annex labels in MODULE_TYPES are English like the other room types (RO/EN/NL live in `annexTypes.ts`); the palette in `features/land` was not touched.

## Next (prompt)

You are Chat 5 Design + Drawings, session `5.13.Drawings_A2-Garage-PT2_YYYYMMDD`. Talk to Costin in Romanian. Read this 5.12 section, then the A2 section below.

1. **A2 multi-module rooms** (A2 section below, points 3–4): one `RoomInput` from connected modules of the same room; needed for the garage.
2. **Garage on 2 modules**: two modules side by side as one room (shared wall open), car 182 × 440 (B0 §1.8), door 250 × 210 on the short side; turn the `garage` stub into an active type with 1–2 presets; GEN-05 to the driver door (60–75 cm). Same pattern for the gym (rower 274 × 122) if time.
3. **PermitTracker PT-2** (prompt at the top): i18n of the rest of `PermitTracker.tsx`, then the route-aware step list (notification / none / AC), now with F2 and N2.
4. Low height in the other 3D views and the Section / Elevation drawings (`heightSpec()` from `annex/moduleHeight.ts`).

Gate: tsc 0, vitest green, browser check (demo), screenshots in `docs/research/rules/`.

---

**Session:** `5.09.DesignDrawings_PermitTracker-PT2-PT4_2026XXXX` (date = day MAIN starts it; 5.08 = A0 layout rules, run in parallel)
**Written by:** 5.07 (2026-11-30) · **Model:** Sonnet for PT-2 / route-aware steps; Opus for PT-4

## Prompt

You are Chat 5 Design + Drawings, session `5.09.DesignDrawings_PermitTracker-PT2-PT4`. Talk to Costin in Romanian.

Read first:
- The §9 read-first files in `docs/MCA-DOC-CHAT-WORKFLOW-2026-11-22.md`. Write only in Chat 5 paths.
- `docs/MCA-SPEC-PERMITTRACKER-v1.md` §2, §3, §8 and the 5.07 handover below.
- Code: `src/features/design/permits/` (steps, cityContacts, storage, route) and `components/technical/Permit*.tsx`.

Do, each step its own commit + push:
1. **Route-aware step list**: use `checkPermitRoute()` (already in the tracker) to adapt `PERMIT_STEPS`: notification route → no AC step, show "notification documentation" + "submission, tacit approval after 15 working days (art. 296)", geo + topo stay required (art. 298 (3)); "none" → only the reception step + a note (art. 299 (5)); "unknown"/"ac" → current list. Keep the saved step states (ids stay stable). Tests.
2. **PT-2**: move every remaining hard-coded English string of `PermitTracker.tsx` (header, labels, step labels/descriptions, footer) into next-intl (`permits` namespace, RO/EN/NL). Step descriptions for ISU / mediu / start notice / reception: use Chat 2's CATUC texts **only if delivered** (ask MAIN); otherwise keep today's text and leave a `TODO(Chat 2)` marker, do not invent law.
3. **PT-4** (if time): multi-page drawing set PDF from `technical/drawings/*` (reuse `exportDrawing.ts`), one "Download drawing set" button in the tracker's PAC step.

Finish: tsc + vitest, one §6 row in the current week's schedule doc, next prompt into this file. Do not start other sessions.

## Handover from 5.07 PermitTracker PT-1 + PT-3 (cf32d76, ae705d0)
Done:
- **PT-1** storage per project: `permits/storage.ts` key `modulca-permit-tracker-{id}`; id = `getActiveProject().id`, else the URL id (not `demo`), else `-draft` (the tracker then says "save the project"). The old global key moves once into the first tracker opened, then is deleted. Draft data does **not** follow the project when it is saved later (small gap; fix in PT-5 or on save).
- City contacts moved to `permits/cityContacts.ts`, all `verified: false`; `PermitCityContact.tsx` shows only the office name + a "check the official city-hall site" note while unverified. Chat 2 sets `verified: true` row by row (the details branch is kept).
- **PT-3** `permits/route.ts` `checkPermitRoute(Partial<RouteInputs>)` → `{ route, articles, reasons, notes, missing }` with reason/note **codes** (texts in `permitRoute` namespace, RO/EN/NL). A known disqualifier gives AC even when other answers are missing. `PermitRouteCard.tsx` is the first item of the step list; area defaults to `useDesignStats().totalArea` (modules × 9 m²; P+1 projects do not exist in the configurator yet, so `levels` is asked, not derived). Answers saved with the tracker (`routeInputs`).
- Tests: `permits/storage.test.ts` 6, `permits/route.test.ts` 22, `technical/PermitTracker.test.tsx` 5. Full vitest 674/674.

Not done / open:
- Nothing checked in a browser (no dev server, RAM) and nothing on prod: look at the card on mobile width (the question grid is 2 columns).
- Route rules come from the KB draft (`catuc-169-2026.new.md`, `building-permit-process.new.md`), not yet reviewed by the partner architect. Open legal points: annexes in protected zones under art. 299 (law text does not exclude them; we show "none" + heritage note), rural **extravilan** (we answer AC), metropolitan-zone houses (notification + note, KB §3.1).
- Article strings are in Romanian legal notation in all three languages (`art. 294 alin. (2) lit. a) pct. (ii)`).
- Contacts: Chat 2 to verify or drop (spec §6).

## Context carried over from 5.05 (2266499, 5074ff1, ec96dcb, c307613 + docs)
- **ST20 hydration**: root cause = the design store loads localStorage in a module-load microtask, before React hydrates; render-time `getStats()` / `useXStore.getState()` read the live store, so hydration differs from the server HTML. Rule for all new code: **in render use selectors or `useDesignStats()`, never `getState()` / `getStats()`**. Proof test `design/components/finalize/hydration.test.tsx` (renderToString → hydrateRoot); add pages to it when they show store-derived text. Not verified on prod: watch Sentry MODULCA-WEB-2 for 24–48 h after deploy. `/render` was fixed by the same change (stats + quota) but has no SSR test (Three.js).
- **ST38**: dashboard header/stats wait for `useAuthReady()` (test `app/(app)/dashboard/page.test.tsx`).
- **ST39**: architect store `setProjectName()`; page resolves the name from the active project, else `loadProject()`.
- **B2**: superseded by 5.06 below.
- Still open from 5.04: bake-off B3 (no partition walls in All Modules); inline FeatureGates may flash on a direct load (wrap with `useAuthReady()`).


## Handover from 5.06 Furniture layouts (d85d1be, 468fd6f)
Done: all **24/24 presets re-authored** on the real interior (0.25–2.75 m, walls 0.25 m); default south door swing zone (x 1.05–1.95, 0.9 m deep) free except terrace; beds/desks long side on a wall; aisles ≥ 0.6 m (by hand, not tested). New optional `FurnitureItem.facing` (front direction: model rotated, w/d swapped) and `mountY` (wall-mounted: mirrors, wall TV, screen, whiteboard, tool wall, coat rack, grab bar, water heater). `layouts.modelFrame()` is the one place both renderers use (`FurnitureRenderer.tsx` + `module3d.tsx`: 3 lines each + 1-line placeholder guard; reported to Chat 3). `furniturePlaceholders.ts` = 30 labels drawn as sized primitives until Blender (3.11+/W50): kitchen counters/island, fridge, stove, shelves, tall cabinet, washer/dryer, water heater, wall items, benches, lounger, BBQ. `layouts.overlap.test.ts`: rendered 3D box (after facing/scale), wall bounds, door zone, overlap > 2 cm, mapping guard: 95 tests green; tsc + full vitest (592) green.

Not done / open:
- **Step 5 screenshots**: after-only, top view (default camera only sees outer walls, audit #5), all 8 room types, default presets: `docs/research/blender-3d/5.06-<room>-after-top.png`. Before = the 3.10 images. Checked visually: nothing in walls, mirror/TV/coat rack on the wall, toilet and sofa rotated correctly.
- Only default presets were looked at live; rotated kit models (east/west/north) assume the model's front is +Z; if one faces the wrong way, flip that item's `facing` in `layouts.ts`, nothing else.
- Users with saved `furnitureOverrides` keep their old positions (0–3 m); no migration.
- 2.5 m rooms are tight: bedroom now has a 1.4 m double bed (was 1.8 king), the island preset is an island bar against the west wall, meeting table 0.8 m.
- Aisle ≥ 0.6 m is not machine-checked; a free-path test (door → front of each item) would be the next guard.
- Inset assumes walls ≤ 0.25 m (store max today); thicker walls would need the per-wall thickness as inset.
- Wardrobe / hall wardrobe stay procedural (3.10); the 3.11 bedroom remodel covers them.

---

# A1 — layout-rule warnings in the UI + presets fix list (written by 5.08, 2026-11-30)

**Model:** Opus · Chat 5 paths only · does not replace the PermitTracker prompt (5.09) at the top.

## What 5.08 built (6e00956)

- `src/features/design/rules/types.ts` — `RoomInput` (polygon in cm + openings per side: door / window / open, sill, head, swing), `RuleItem` (cm footprint, base/top, tags, `front`; beds: head = back), `LayoutRule`, `CheckSpec`, `Violation`.
- `rules.ts` — 13 R1 rules as data, order from the A0 hand-over. All `status: "draft"`. NL is our own draft translation. Header lists the coding interpretations (floor obstacle = not flat and base < 100; item rules run wherever the tagged item appears; GEN-13 on a window counts only sill–head as open; KIT-01 work faces = counters, sink, hob, island is an obstacle).
- `geometry.ts` — axis-aligned helpers (sides + inward normal, free depth in front of a face, depth profile).
- `check.ts` — `checkLayout(room, items, rules?)` → `Violation[]`. GEN-05 = 5 cm grid flood fill with a square body (60 pass, 55 block; reports the widest body that gets through).
- `adapt.ts` — preset → checker input; `defaultModuleRoom(type)` = one standalone module as `store.ts` smart defaults build it (south door 90 swinging in; windows N/E/W for bedroom, living, office, kitchen; north window for bathroom; none for storage, hallway; terrace open). Window = 70 % of the 3 m wall → interior 20–230, sill 90, head 210 (module3d.tsx).
- `check.test.ts` — unit cases + GEN-01..03 clean on all 24 + snapshot of every other violation. `layouts.overlap.test.ts` left untouched (still guards the rendered size).

## Violations on the 24 presets (snapshot, nothing loosened or moved)

12 presets clean: bathroom/accessible, bedroom/social, all 3 hallway, living/dining, all 3 storage, all 3 terrace.

**Geometry (9), independent of windows:**

| Preset | Rule | Sev | Finding |
|---|---|---|---|
| kitchen/l-shape | KIT-01 | B | stove front faces the side counter: 0 cm |
| kitchen/l-shape | GEN-05 | B | stove front not reachable (same cause) |
| kitchen/l-shape | KIT-01 | B | sink: 60 cm to the dining table |
| kitchen/island | KIT-01 | B | back counter: 60 cm to the bar stools |
| bathroom/spa | GEN-05 | B | rain-shower entry: widest path 40 cm (45 cm gap to the toilet) |
| bedroom/rest | GEN-04 | W | bed reaches 10 cm into the 90–120 cm door corridor |
| bedroom/rest | BED-05 | W | wardrobe 60 cm free (swing doors assumed; sliding = pass) |
| office/dual | OFF-02 | B | desk 1: 60 cm to the shared shelf |
| bedroom/workspace | OFF-02 | W | desk: 75 cm to the bookshelf |

**Windows (30), GEN-07 + GEN-13** — all from the standalone-module default (three window walls): fridge on a window wall (galley, island, l-shape), shower 210 high and mirror on the bathroom north window (standard, spa), wardrobe within 40 cm of the east window (rest), tall shelves / bookshelf on a window wall (workspace, office single + dual), TV / projector screen / whiteboard on the west window (lounge, media, meeting), office/dual chair 100 high near the east window (W).

## Questions for Costin (ask first, in Romanian)

1. Windows: should presets assume the standalone module (3 windows), or should the checker use the real wall config of the module (most walls are shared or solid in a house)? Recommended: real wall config in the UI, and per-preset "needs a solid wall on side X" metadata so the picker hides presets that cannot fit.
2. Which geometry fixes to make in `layouts.ts` (list above). Each fix must keep `layouts.overlap.test.ts` green and update the snapshot in the same commit.
3. Wardrobes: swing or sliding doors by default? (BED-05 60 vs 80.)
4. Movable seats (stools, chairs) count as obstacles for KIT-01, GEN-05, GEN-07. Keep?

## Prompt

You are Chat 5 Design + Drawings, session `5.NN.Drawings_A1-RuleWarnings_YYYYMMDD`. Talk to Costin in Romanian.

Read first: `src/features/design/rules/*` (A0), the snapshot in `rules/__snapshots__/`, R1 §0, §10, §12 (`docs/research/2026-11-30-R1-layout-rules.md`) and this section.

1. Get Costin's answers to the 4 questions above; apply only the preset fixes he approves (one commit per preset type, snapshot updated with it).
2. Build the room input from the real module: polygon from the module, openings from `wallConfigs` (door / window / none = open / shared = open), so the checker sees the same walls as the 3D.
3. UI (no blocking yet): in the furnishing step, a small panel listing violations for the active module, RO/EN/NL from `rule.text`, severity colour, item highlighted on hover; "draft" badge until the architect reviews. Run the checker on furniture overrides too (user-moved items).
4. Then the next rules from R1 §12 only if time is left.

Gate: `npx tsc --noEmit` 0, design vitest green, check in the browser on one bedroom and one kitchen, screenshots. Do not touch the PermitTracker files.

---

# A2 — rooms of 2+ modules, presets vs. real walls, open decisions (written by 5.10, 2026-11-30)

**Model:** Opus · Chat 5 paths only · does not replace the PermitTracker prompt (5.09) at the top.

## What 5.10 built (A1: c1c53cb, c27a3a2, cc00023, de58dfb, ef89311 + UI commit)

- `rules/adapt.ts`: `moduleRoom(type, wallConfigs)` (door 90 centred swinging in / window 20–230, sill 90, head 210 / shared + none = open / solid), `standaloneWalls()` = the A0 module, only when there is no house; `applyOverride()` = user move (x/z, rotation about the centre, non-quarter turns as bounding box); `moduleCheckInput(mod)`; `presetFitsWalls()` (south may be the door).
- `check.ts` GEN-05: no door → entered from the open sides (one entry, any side is enough).
- `layouts.ts`: `needsSolidWall` on 19 presets, guarded by `rules/needsSolidWall.test.ts` (derived from GEN-07 / GEN-13 with the side as window or open); `FurnitureItem.doorType` (wardrobes default sliding, Costin 30 Nov). Seats stay obstacles.
- `ConfigPanel.tsx`: hides presets that do not fit the walls (active one stays), note RO/EN/NL; none fits → shows all + note.
- `components/visualize/RuleWarningsPanel.tsx` in step 7 Visualize (desktop + mobile left panel): violations of the active module, one row per rule + items, severity colour, "draft" badge, hover highlights the items in 3D (`ModuleScene3D highlightIds`), recalculated on every move (`useDeferredValue`). Texts in `rules/uiText.ts`.
- Geometry fixes: kitchen L (blind Corner Cabinet, stove on the north run, table 80×80), island (back counter 55 cm, 15 cm filler by the fridge), bathroom spa (toilet z 1.80), bedroom workspace (bookshelf z 1.65), office dual (shared shelf 1.10 m). Snapshot: only window findings + 1 warn left.
- Screenshots: `docs/research/rules/5.10-bedroom-rest-hover-ro.jpg`, `5.10-bedroom-rest-wardrobe-moved-ro.jpg`, `5.10-kitchen-lshape-ro.jpg` (local, demo data).

## Open (decide / do next)

1. **bedroom/rest GEN-04 warn** (bed 10 cm into the 90–120 cm door corridor): a 140×200 bed cannot avoid it in 250 cm, any orientation. Options for Costin: keep the warn (recommended: it is W, 10 cm), or a 120×200 variant (none in `furnitureVariants.ts` yet; Chat 3 would model it).
2. **Smart defaults vs presets**: `store.ts computeWallConfigs` puts a window on every exterior wall of bedroom / living / office / kitchen, so in a standalone or corner module **no kitchen preset fits** (all need north + west solid) and most bedroom / office presets are hidden. Options: (a) defaults leave one exterior wall solid (the one opposite the door) for kitchen / bedroom; (b) presets mirrored per wall config; (c) a "make this wall solid" button next to the GEN-07 / GEN-13 warning. Recommended (a) + (c). `store.ts` is not Chat 5-only: agree with MAIN first.
3. **Door not on the south**: presets assume the centred south door (DOOR_ZONE). A module with its door east / west / north shows GEN-03 / GEN-04 warnings in the panel, but the picker does not hide those presets. Next: `presetFitsWalls` also checks the door side, or presets get rotated to the door.
4. **Rooms of 2+ modules (R1 §10)**: adjacent modules with a shared (open) wall are one room; today each module is checked alone with the shared side open (so a fridge cannot back onto it, correct, but a path through the neighbour is not seen). Build the room polygon from the connected modules (same check input, bigger polygon, `modules: n` → `severityMultiModule`).
5. Next rules from R1 §12 (`DEFERRED_RULE_IDS`) only after 2–4.

## Costin's decisions (8 Dec 2026, given to 5.10)

1. **Done, both** (13f3694): `rest` keeps the 140 bed and its GEN-04 warn; new preset `rest-120` "Rest Compact" with the real `bed-double-120.glb` (3.12 recipe + 1.10 AO re-bake), clears GEN-04.
2. **Walls, windows, doors must make sense per room**, still editable. (a) + (c) approved, plus:
   - **new window type: small high window** (bathroom; e.g. 60×40 cm, sill ~1.70 m). New `WallType` value → touches `module3d.tsx`, floor plans, drawings, thickness, cost.
   - **bathrooms are closed rooms**: every wall solid, one **door toward the inside** (hallway / living / bedroom, not kitchen), one high window on an exterior wall. Today `shared` = open (no geometry), so a bathroom next to a bedroom is open to it: wrong.
   - general rule: a wall **between two different rooms** is a partition (solid or door), never open by default; open only inside one room.
3. **Door side**: the picker hides presets that do not fit the door, **and the door goes on the wall that makes most sense**: an interior door toward circulation (hallway > living > other); the exterior door on hallway / living, on the access side (land data if available, else south). Bedroom / bathroom get no exterior door when an interior route exists. `layoutRotation.ts` ("Rotate 90°") already exists: use it to turn a preset to the door.
4. **Rooms of 2+ modules: Costin asked how to choose it in the configurator.** Proposal (5.10, confirm with Costin before building):
   - **Data: no new field.** A room = modules connected by open walls (`shared` / `none`). The wall between two modules *is* the decision. Checker: one `RoomInput` per connected group.
   - **Default when modules are placed:** same room type that is usually one space (living, kitchen + living, office, garage, sauna + rest) → open; different rooms → partition with door (per 3) or solid.
   - **UI in Configure** (floor plan): click the line between two modules → three choices: "Aceeași cameră (deschis)" / "Perete cu ușă" / "Perete plin" (today `SHARED_WALL_CYCLE` = shared / door / none, no solid). Plus: select 2+ modules → "Unește în cameră" / "Separă". A joined room shows one outline and one name.
   - Presets that span 2 modules (R8 P7–P10, garage GAR-01/02) come after this.
   - Points 2–4 edit `store.ts` / `moduleDefaults.ts` (shared with other chats): tell MAIN first.
5. **Prod check (8 Dec, www.modulca.eu/project/demo/visualize):** the panel shows on desktop and mobile, hover highlights the item in 3D (`docs/research/rules/5.10b-prod-demo-bedroom-*.jpg`). But the **demo's first bedroom shows 6 red "Problem" rows** (GEN-03/04/05/13): the preset does not match that module's door/walls (point 3). The first room a visitor sees should be clean, so point 3 (and the Rotate 90° "Apply" suggestion, not tried on prod so the demo state stays untouched) comes first.

## Prompt

You are Chat 5 Design + Drawings, session `5.NN.Drawings_A2-Rooms_YYYYMMDD`. Talk to Costin in Romanian.

Read first: `src/features/design/rules/*`, `components/visualize/RuleWarningsPanel.tsx`, R1 §10 (`docs/research/2026-11-30-R1-layout-rules.md`) and this section.

1. Points 1–3 are decided ("Costin's decisions (8 Dec 2026)" above). Confirm the point 4 UI proposal with Costin (Romanian, short), then tell MAIN before editing `store.ts` / `moduleDefaults.ts`. Do 2 (defaults: closed bathrooms, high window, partitions between rooms, sensible door side) before 3–4.
2. Door side: extend `presetFitsWalls` (or a rotated preset) so a preset whose door zone is not the module's door is hidden or rotated; test + snapshot.
3. Multi-module rooms: build one `RoomInput` from connected modules of the same room (shared walls open), run the panel on the room, items from every module in it; test on 2 modules side by side and in L.
4. UI: if he chose (c), the warning row gets "make this wall solid" (calls `updateWallConfig`), warn only, never automatic.

Gate: `npx tsc --noEmit` 0, design vitest green, browser check on a 2-module room, screenshots in `docs/research/rules/`. Do not touch the PermitTracker files.
