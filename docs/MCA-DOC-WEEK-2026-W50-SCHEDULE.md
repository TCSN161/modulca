# W50 (Lun 7 – Dum 13 dec 2026) — plan

Scris de **1.06 MAIN** la închiderea W49 (Sâm 5 dec). MAIN pentru W50: **1.07** (pornește luni de la nota de predare `side-session-notes/…/1.06-to-1.07-handover.md`).
Ritm: **max 2 sesiuni în paralel cât e Blender deschis, 3 fără**; MAIN verifică fiecare commit pe master. Sesiunile noi pe Sonnet unde e cercetare. Costin aprobă doar ce cere bani, texte juridice/preț, mesaje către utilizatori.

## 1. Obiectivele săptămânii

1. **Anexa < 20 m² se poate face cap-coadă de un om obișnuit**: buton „Vreau o anexă” → tip → modul (standard / jos) → amenajare → traseu de autorizare → randare → prezentare.
2. **Recomandări + downgrade nedistructiv pornite** în ordinea sigură (după Termeni + Confidențialitate aprobate).
3. **E1 din backlog-ul de utilizări** (Radar 4 dec, privat `2-noi\BACKLOG-ANEXE-UTILIZARI-ADDONURI-2026-12-04.md`).
4. Datele tehnice afișate = realitatea (lemn, R7, 2,5 m), plus vizualizatorul cu 4 vederi după răspunsurile lui Costin.

## 2. Zi cu zi (propunere)

| Zi | Sesiuni | Costin |
|---|---|---|
| **Lun 7** | **5.17** intrarea „Vreau o anexă” (Land/Choose: tip → modul standard/jos → preset, fără pictat pe hartă) · **2.19** ce utilizări pot fi „anexă” pe fiecare traseu (backlog §5, Chat 2) | Răspunde la cele 8 întrebări despre vizualizatorul 3D (§4) |
| **Mar 8** | **5.18** Technical → Specificații din date reale (lemn, R7 T1–T5, 2,5 m interior, înălțimi) · **3.18** modelele E1 lipsă + listă licențe | Aprobă Termenii (recomandări) + ciorna Confidențialitate |
| **Mie 9** | MAIN publică Termeni + Confidențialitate, aliniază `referral.rules.noCash`, pornește `REFERRAL_ENABLED=1` · **5.19** E1 tipuri/preseturi/add-onuri | Un OK pentru pornire |
| **Joi 10** | **5.20** vizualizatorul cu 4 vederi (după răspunsurile din §4) · **4.08** structura de preț pe add-on (fără sume) | Prețurile pe add-on (dacă vrei) |
| **Vin 11** | **1.08** test complet 3 (anexă cap-coadă, recomandare în modul test) · **9.04** Radar · **1.09** închidere W50 + plan W51 · `PLAN_LIMITS_ENFORCE=1` doar dacă testul 3 trece | Login pentru test |
| **Sâm–Dum** | **6.0x** texte pe utilizare E1 (RO/EN/NL, „concept”) · **A2** camere pe 2+ module + garaj pe 2 module (Chat 5) | — |

## 3. Lista lui Costin

| # | Ce | Termen |
|---|---|---|
| 1 | Cele 8 întrebări despre vizualizatorul 3D (§4) | Lun 7 |
| 2 | Termenii „Program de recomandări” (`docs/drafts/terms-referral-section-2026-12-04.md`) + ciorna Confidențialitate | Mar 8 |
| 3 | PR-uri de unit cu bypass din GitHub: **#18** paginile pe utilizare + /cookies publice (urgent) · **#19** site: link demo, Start pe desktop, capturi, randări pentru cele 12 utilizări · **#16** Next.js 16.5 (până pe 14 dec) · **#14** 5 preseturi „padureata” (fără conflicte, 48 preseturi, 1223 teste) | Lun 7 |
| 4 | Token Sentry (Settings → Auth Tokens) → Vercel Secret `SENTRY_AUTH_TOKEN` (source maps server) | W50 |
| 5 | Modelele ArchiCAD 25 în `modulca-private\1-inputuri\06-archicad` (IFC + OBJ + PDF) | când poți |
| 6 | Conturile Profitshare + 2Performant (rămas din W49) | W50 |
| 7 | Export manual al bazei Supabase (gardă Free) | **înainte de 15 dec** |

## 4. Întrebări deschise (vizualizatorul 3D, plan `docs/research/2026-12-04-3d-views-plan.md`, ramura `claude/sleepy-edison-5f62a5`)

1. Vizitatorii unui proiect partajat văd și ei vizualizatorul?
2. Fațada implicită: lemn vertical, tencuială sau metal? Utilizatorul alege culoarea?
3. Structura schematică: montanți 45 × 100 mm la 62,5 cm, grinzi pardoseală 200 mm, acoperiș 160 mm — OK?
4. Laturi deschise între module: două cadre alăturate sau o deschidere cu grindă?
5. Pereții rămân 25 cm în cod sau trec la 30 cm (task separat, schimbă interioarele)?
6. Înălțimea totală corectă a modulului standard (cod ~3,0 m; straturile R7 dau ~3,25–3,45 m)?
7. Vederea interioară: pereți pe toată înălțimea sau tăiați la 1,2–1,5 m?
8. Toate cele 4 vederi gratuite, sau „Structura” doar pe plătit?

**✅ Răspuns Costin (8 dec): OK la recomandările MAIN**, cu ajustări după ce pune modelele ArchiCAD: 1 da (doar vizualizare) · 2 lemn vertical + paletă 4–6 culori · 3 montanți 45×100 la 62,5 cm, grinzi 200 / 160 mm, „orientativ” · 4 **două cadre alăturate** (confirmat și de capturile ArchiCAD: perete dublu între module) · 5 pereți 25 cm în cod acum; ArchiCAD are **30 cm = 10 + cadru 10 + 10**, stâlpi de colț 10×10, laturi de cadru 10×5 → de aliniat după modele · 6 **standard 3,30 m** total · 7 interior tăiat la ~1,2 m + buton înălțime întreagă · 8 plan / exterior / interior gratuite, „Structura” pe plătit. Notă sistem structural (privat): `modulca-private/1-inputuri/06-archicad/NOTA-SISTEM-STRUCTURAL-MODUL-2026-12-08.md`.

## 5. Poarta de luni 14 dec (început W51)

- [ ] O anexă se face cap-coadă fără pictat pe hartă (test 3 pe prod)
- [ ] Termeni + Confidențialitate publicate; `REFERRAL_ENABLED=1`; `PLAN_LIMITS_ENFORCE=1` (dacă test 3 trece)
- [ ] Specificațiile tehnice spun lemn / R7 / 2,5 m
- [ ] Export Supabase făcut; spațiul bazei notat
- [ ] Bugetul lunar sub €50

## 6. Jurnal

| Când | Eveniment |
|---|---|
| Sâm 5 | Plan scris de 1.06 la închiderea W49. |
| Lun 7 | **1.07 MAIN** preia de la 1.06. Resurse: C: 17 GB liberi (13,8 pe 5 dec); RAM / procese node + Blender necitite (comanda refuzată de verificatorul automat, de cerut lui Costin). `git pull` la zi, collision-check curat. **PR-uri**: #18 #19 #16 #14 încă deschise, toate verzi (Quality Gate + Vercel), fără conflicte, blocate doar de review → Costin le unește cu bypass. Ciornă Confidențialitate scrisă: `docs/drafts/privacy-referral-section-2026-12-07.md` (amprentă IP 30 zile, amprentă e-mail normalizat cât există contul; recomandare: sare secretă `REFERRAL_HASH_SALT` înainte de `REFERRAL_ENABLED=1`, prefixul de azi e public în repo). Harta sesiunilor §0 împrospătată. |
| Lun 7 (după-amiază) | **Costin a unit #18 #16 #19 #14** (08d6eec, bfca84e, 0a46709, 41af408). Verificat pe prod: Vercel success pe master (73b5ac3), `/`, `/cookies`, `/privacy`, `/api/health` = 200 (Stripe test, motoare ok); `/uses/sauna`, `/uses/garden-office` publice (200); homepage leagă toate 12 utilizările. (`/uses` fără slug → login: nu există pagină index, nu e o regresie.) **Ciorna Confidențialitate aprobată de Costin** + sare secretă: **PR #20** (HMAC cu `REFERRAL_HASH_SALT`, recomandările rămân oprite în producție fără sare; tsc 0, 1226 teste). De făcut de Costin înainte de `REFERRAL_ENABLED=1`: secret `REFERRAL_HASH_SALT` în Vercel Production. **2.19** a livrat R9 (73b5ac3). |
| Lun 7 (seara) | **2.19** R9: utilizări anexă pe trasee CATUC + propuneri `route.ts` pentru 5.19, 16 ❓ (ciornă, fără review arhitect). **5.17** „Vreau o anexă” → PR #21; **Costin a unit #20 (sarea, a87d13c) și #21 (f017a35)**. Verificat pe prod (Costin logat): `/project/new` → „I want an annex” → tip (Garden office; baie, spațiu tehnic, garaj, sală de sport = „în curând”) → înălțime (modulul jos blocat pentru birou, corect) → 5 amenajări → „Create the annex” → pasul Design cu modulul de 9 m² pus singur, fără hartă. Proiect de test rămas în contul lui Costin: „Test 5.17 anexa W50”. PermitTracker pre-completat (tip, 9 m², 2,5 m) văzut doar în capturile sesiunii. |
| Lun 7 (seara) | ⚠️ MAIN a golit din greșeală `node_modules` din checkout-ul principal (legătură junction + `git worktree remove`); refăcut cu `npm ci` (Next 16.5.0), apoi tsc 0, vitest 115 fișiere / 1239 teste. Lecție în memorie. **Costin: obiectiv nou până pe 31 dec** = pachetul complet de documentație pentru camere de grădină < 20 m², modular, primul MVP vândut → plan `MCA-DOC-MVP-PACHET-ANEXA-2026-12-07.md` **aprobat**. Scara de niveluri P0–P5 (`MCA-DOC-NIVELURI-AUTORIZARE-ANEXA-2026-12-07.md`): fără formalități (art. 299) nu cere semnătură; notificarea cere arhitect (art. 295 (4)). Prețuri pe niveluri propuse în privat (R3c), de aprobat. |
| Mar 8 | **Costin aprobă R3c** (prețuri pe niveluri P0–P5). Întrebările deschise lămurite din CATUC + web (171c30b): registrul = beneficiarul înscrie cartea tehnică (art. 530); asigurare RC profesională obligatorie pentru proiectanți (art. 556); agrement doar dacă vindem module fabricate; piloții înșurubați rămân ❓ → **păstrați ca variantă** (decis Costin), cu cerere de încadrare la primărie (art. 295 (9)). Găsit: notificarea acoperă anexe ≤ 50 m² cu fundație și **casă parter ≤ 150 m² rurală** (art. 294 (2) a) (ii)) → Costin o vrea pregătită. Lista completă de piese scrise / desenate / formulare / avize pe P0–P4 + P3-Casă: `MCA-DOC-PACHETE-CONTINUT-P0-P4-2026-12-08.md` (Anexele 2 și 3 CATUC, Ordinul 975), cu șabloanele de construit o singură dată. Sesiunea A2 (Chat 5) lucrează pe `store.ts` + `moduleDefaults.ts` — nimic altceva pe ele azi. |
| Mar 8 (după-amiază) | **5.21 A2 camere** (Chat 5): Costin confirmă UI-ul pentru camere din 2+ module. Pereți impliciți pe toată casa: băi închise cu ușă spre hol/living/dormitor + fereastră mică sus (tip nou `window-high`), perete despărțitor între camere diferite (plin sau cu ușă, pe ambele module), ușa exterioară doar la camerele fără drum prin interior, pe latura de acces (sud). Presetul se rotește spre ușă; preset nou hol „Passage”. Camerele din 2+ module verificate ca una (un singur contur, toate piesele); în Configure → Toate modulele: clic pe linia dintre module (Aceeași cameră / Perete cu ușă / Perete plin), Shift+clic → Unește / Separă. **Casa demo: 0 probleme în toate camerele**, primul dormitor inclusiv. Proiectele salvate cu pereți încă automați trec la noile reguli la încărcare. tsc 0, teste verzi; neverificat pe prod. |
| Mar 8 (seara) | **Costin: OK la A (vizualizatorul 3D, cu ajustări după modelele ArchiCAD) și B (Termenii recomandărilor)**. Termeni actualizați (creditul pentru plătitori scos până la Stripe live; luni fără expirare; înscrieri în serie = verificare) → se publică Mie 9 cu Confidențialitatea. Modulul standard = **3,30 m** (trimis la 5.18). Costin a trimis 8 capturi ArchiCAD + descrierea sistemului (perete 30 cm = 10 + cadru 10 + 10, stâlpi colț 10×10, laturi cadru 10×5) → notă privată în `06-archicad`. Opțiune nouă pe listă: modul jos cu 2,5 m la cornișă + acoperiș în pantă (după MVP; întrebare juridică: „înălțime 2,5 m” la art. 299 = totală sau la cornișă?). PR #22 unit; PR #23 verde, de unit. 5.18 pornit. |
| Mar 8 (noaptea) | PR #23 unit de Costin; **PR #24** (5.18 Specificații: lemn C24, R7, interior 2,5 m, standard 3,30 m) verde, de unit. **Costin a dat modelele ArchiCAD** (IFC, OBJ, PLN, 2 PDF) → copiate în privat `06-archicad/2026-12-08-cornetu-legacy-module/`, analizate (secțiuni 100×50, 100×100, șipci 50×25, căpriori 120×80). Dimensiuni Costin: cadru 2,60 + stâlpi → 2,80 + 10 cm exterior → 3,00 m. ⚠️ Cu strat interior de 10 cm, **interiorul liber ar fi 2,40 m, nu 2,50 m** ca în cod → de confirmat de Costin înainte de orice schimbare. Idee nouă pentru după MVP: categorie **rulote / remorci** (randări în privat). ⚠️ C: liber **8,7 GB** (17 GB dimineața) → curățenie worktree-uri cu OK-ul lui Costin. |
| Mar 8 (noaptea) | Curățenie cu OK-ul lui Costin (nedistructivă): 5 worktree-uri cu PR unit și totul pe master, fără modificări (517, 521, 522, `blissful-jepsen` #16, `site-redesign-uses` #19) → șterse; ramurile rămân. Junction-ul `node_modules` din 517 șters întâi separat (lecția din 7 dec). C: 8,7 → **18 GB** liberi; `node_modules` principal verificat. Rămân 3 foldere goale blocate (se șterg la repornire). Păstrate: `gifted-cray` (plan 3D), `tech-specs-518` (PR #24), `blissful-chandrasekhar` + `angry-chatelet` + `nice-chandrasekhar` (modificări necomise), `lucid-hodgkin` (nu e pe master). |
| Mar 8 (noaptea) | **Decis Costin: pereții rămân 25 cm acum** (interior 2,50 m, cadru 10 cm mai aproape de interior: ≈ 5 cm spre interior, ≈ 10 cm spre exterior); **varianta 30 cm simetrică** (mai multă izolație, interior 2,40 m) vine după MVP. Codul nu se schimbă acum. |
| Mie 9 (devreme) | **2.20** R10 straturi reale după furnizori (ff78490): perete 25 cm intră exact; scutire Mc 001 sub 50 m²; panta nu încape în 3,30 m. **Decizii Costin**: acoperiș **plat în MVP** (jos + standard), într-o apă după, 2/4 ape la final, „fluture” ca alternativă; R10 adoptat ca straturi MVP; modul jos = același sistem mai scurt; familii de pereți (plin / deschis, cu fereastră în mai multe modele, aliniate la grila de șipci). Totul în `MCA-DOC-SISTEM-MODUL-DECIZII-2026-12-09.md`. Înălțimi: MAIN recomandă 2 variante în MVP (2,50 / 3,30), 3,00 ca opțiune pentru transport. |
| Mie 9 (după-amiaza) | **Costin a unit #26 (Termeni + Confidențialitate), #27 (5.19 tipuri E1), #28 (5.24 vânzare P2)**. Prețurile P2: decis MAIN la cererea lui Costin („cum e mai sigur și recuperabil”): **rămân în cod** ca sursă de adevăr + suprascriere opțională `P2_PRICES_EUR_OVERRIDE` folosită doar dacă e completă și validă (PR #29, cu cardul P2 pe Finalize). **SQL 018 aplicat** în Supabase (coloana `client_dossier`, tabelul `package_orders`, RLS + politica de citire; 0 comenzi). Rămân: pornirea `REFERRAL_ENABLED=1`, testul plății P2 pe prod după #29. |
| Mie 9 (seara) | #29 unit și pe prod; **recomandările pornite** (`REFERRAL_ENABLED=1`, recompensele rămân oprite): pagina „Invită un prieten” verificată pe prod. **Testul plății P2 cap-coadă trecut** (local, cheie Stripe TEST, cardul 4242): modul jos → dosar → 97,30 € (grupa B, lansare, −30 % Premium) → Stripe Checkout sandbox → înapoi „Plătit” → buton de descărcare; rândul din `package_orders` = paid, livemode false. Găsit și reparat: plățile de test ar fi consumat locurile de lansare (PR #30). Descărcarea PDF-ului după plată: de deschis de Costin. |
| Mie 9 (noaptea) | #31 (5.25 exemple P0–P5), #32/#34 (5.26 randări AI gratuite: Cloudflare klein face fotomontaj, interior și variații în 3–7 s, 0 €), #33 (5.27 corecturi P2 după feedback-ul unui arhitect: straturi, cote, jgheab, ușă la colț, treaptă, copertă 3D, cost), #35 (5.28 varianta **„jos îngropat”**: ≈ 2,20 m liber la ≤ 2,50 m peste teren, cuvă drenată fără beton, listă de verificare a terenului obligatorie; reazemele ating caseta, nu mai par beton) unite. **Decizii Costin**: modulul jos rămâne ca rezervă, aplicația recomandă mereu varianta mai înaltă; juridic „fără beton = fără fundație”; perete „sandviș” (cadru + panou exterior 7,5 + panou interior subțire 2,5 → interior 2,50); atica de jur împrejur = de discutat; banana-claude (Gemini) amânat pentru ianuarie. Structura de bază în Blender (`scripts/blender/module_structure.py`, 4 înălțimi, fișiere în privat). R11 (baza îngropată) scris. Rămân: B2 izolație acoperiș, B4 reazem din mijloc, atica, factură / e-Factura înainte de Stripe live. |
| Joi 10 | Sesiunea de design (5.10) a pornit, în ordinea ei: 9.04 Radar, 3.18 modele E1 + licențe (folosește Blender), 4.08 structura de preț pe add-on-uri. **5.20 (vizualizatorul cu 4 vederi) pornește după 3.18**: limita de sesiuni cu Blender deschis, aceleași fișiere 3D, iar 5.20 folosește modelele din 3.18. |
