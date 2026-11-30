# Plan săptămânal — W49 (Lun 30 nov – Dum 6 dec 2026)

**Scris de**: 1.05.MAIN_Week-Wrap-W48-Plan-W49_20261127 (vineri seara)
**Faza**: finalul Fazei 2 (conținut CATUC) + start Faza 3 (platformă CATUC, Express). Beta pe invitație: **15 dec** (peste 2 săptămâni).
**Intrări**: [[MCA-DOC-WEEK-2026-W48-SCHEDULE]] §9 (închiderea W48) · [[MCA-DOC-ROADMAP-ALL-CHATS-2026-11-26]] §2 W49 · [[MCA-DOC-SESSION-MAP]] §4 · [[MCA-DOC-BETA-SMOKE-TEST]] §5 · `docs/sessions/NEXT-*.md`
**Verificare dată ↔ zi**: 30 nov 2026 = luni ✅ · 6 dec = duminică ✅ · 10 dec (poarta €10) = joi.

**Reguli pentru săptămâna asta** (din lecțiile W48): max **2 sesiuni deodată, max 3 pe zi** · sesiunile mecanice (link-uri, benchmark-uri, Radar) pe Sonnet · fiecare raport spune explicit ce e „neverificat pe prod” · tabele mari: editare pe un singur rând, nu `sed` pe rânduri lipite.

---

## 1. Obiectivele săptămânii

1. **Faza 2 închisă pe conținut**: F4 + F6 scrise; pachetul F2+F3(+F4/F6) la arhitectul partener; acordul + DPA în draft.
2. **Express MVP** merge cap-coadă (8.02) — baza testelor automate din W50.
3. **Testul complet 2** pe prod, cu contul logat: confirmă cele 26 de reparații din W48.
4. **Decizii luate**: €10 pe motoare (până pe 10 dec), poarta de upscale, brandul Google trimis la verificare.

---

## 2. Zi cu zi

| Zi | Sesiuni (max 3, max 2 deodată) | Model | Costin |
|---|---|---|---|
| **Lun 30** | **2.05** F4+F6 (urbanism PUG/PUZ + ghidul de autorizare; NEXT-2) · **7.02** acord arhitect partener + emailuri DPA (draft) + pachetul F2+F3 · (5.04 img2img se termină, dacă n-a terminat în weekend) | Opus · Opus | Verificare pe site (§3 #1) · Google branding (§3 #4) · aprobi emailurile DPA |
| **Lun 30** (în plus) | **5.05** începe cu **ST36** (randarea nu rămâne salvată, high) + ST37–ST39, apoi auditul PermitTracker | Opus | — |
| **Mar 1** | **3.08** PDF în română: ST32 (RO+EN) + ST30 legende + ST31 costuri din `computeProjectCost` + ST29 header `X-AI-Fallback-From` · **2.09** verificarea link-urilor din bibliotecă (ST28) | Opus · Sonnet | Citești F4+F6 (seara) |
| **Mie 2** | **8.02** Express MVP, partea 1 · **1.07** upgrade securitate B15 (sharp 0.34→0.35) | Opus · Sonnet | OK pentru B15 · **decizia €10** (de preferat azi, după verificarea klein) |
| **Joi 3** | **8.02** Express MVP, partea 2 · **4.05** poartă de invitație + promo ancorat + plafon lunar de cost (30% din preț) + `ENGINE_LIMITS` după decizia €10 | Opus · Opus | Conturi de afiliat Profitshare + 2Performant (§3 #8) |
| **Vin 4** | **1.08** test complet 2 (dimineața, după deploy-uri; cont logat, retest ST-uri) · **9.02** raport Radar · seara **1.09** închiderea W49 (+ prima verificare a spațiului din baza Supabase) | Opus · Sonnet · Opus | La login, te autentifici tu în panoul de browser (~5 min) · 10 min rezumatul |
| **Sâm 28 / Dum 29** (tras înainte) | **5.06** așezarea mobilierului în toate cele 24 de presetări + modelele greșite (blat = chiuvetă de baie, frigider = dulăpior) — decis de Costin după capturile din 28 nov · apoi **3.11** dormitorul în Blender | Opus | Blender deschis pentru 3.11 |
| **Sâm 5** | **3.10** audit 3D (decis de Costin 27 nov): ce arată rău pe fiecare tip de modul (neclar, puțin detaliu, mobilier suprapus), inventarul celor 20 GLB, legătura cu Blender verificată pe o copie · **2.10** corecturile arhitectului partener (⏳ doar dacă a trimis review-ul) | Opus · Opus | Aprobi emailul către cei 10 utilizatori (7.03) |
| **Dum 6** | **3.11** Blender pipeline v0: un modul (dormitorul) refăcut în Blender (materiale, texturi, muchii teșite, lumină coaptă) → GLB comprimat → comparat cu cel vechi · **7.03** email către cei 10 utilizatori (draft) · **2.11** publicare Faza 2 (⏳ după semnătură) | Opus · Sonnet · Opus | Ești lângă PC pentru Blender (conectorul rulează local) |

### 2b. Plan revizuit (Lun 30, 1.06 MAIN, aprobat de Costin): W49 tras înainte → aducem W50

| Zi | Sesiuni | Costin |
|---|---|---|
| **Lun 30** | **2.12** R1 reguli de amenajare + R2 cărți bibliotecă (Sonnet) · **3.12** mobilier pe variante S/M/L în Blender (Opus) · MAIN: retro noiembrie (`MCA-DOC-RETRO-2026-11.md`) | Aprobi ciornele 7.02 (`modulca-private\partners\`) |
| **Mar 1** | **5.07** PermitTracker PT-1…PT-3 · ⚡ **5.08 A0** regulile ca date (din R1) | Decizia €10 (rec. e + a) · upscale doar pe cotă |
| **Mie 2** | Randări → **Supabase Storage** (5 + 3) · **10.02** R3 anexe + B0 surse mobilier real (Sonnet) | FPS pe telefon (2 min) |
| **Joi 3** | **8.03** teste automate Express · **4.06** plafon de cost (SQL 014 aplicat de Costin) | Conturi Profitshare + 2Performant |
| **Vin 4** | **1.08** test complet 2 · **9.03** Radar · **1.09** închidere W49 + plan W50 | Login în panou (~5 min) |
| **Sâm 5** | ⚡ materiale pe pereți / podea după stil (CC0) · **2.10** doar dacă arhitectul a răspuns | — |
| **Dum 6** | ⚡ pat tiny-house cu sertare + tăblie cu rafturi (Blender) · rezervă | Blender deschis |

⚡ = pas mic, modular, cu valoare mare (decizia lui Costin din 29 nov). Viziunea completă (trasee A–F) e privată: `modulca-private\strategie\MCA-STRAT-VISION-BACKLOG-2026-11-29.md`.

**Rezervă**: dacă 8.02 nu se termină joi, partea 3 intră sâmbătă în locul lui 10.02 (care se mută în W50). Dacă arhitectul partener nu răspunde până miercuri → planul B (alt arhitect din rețeaua OAR), Chat 7.

**Supabase Free (decis de Costin 27 nov)**: rămânem pe Free; Pro ($25/lună) doar peste ~400 utilizatori sau ~400 MB în bază. Gărzile: (1) export manual al bazei înainte de 15 dec, (2) verificarea spațiului în fiecare închidere de vineri, (3) **randările mutate din rândul proiectului în Supabase Storage în W50**, nu după beta, (4) o accesare automată pe zi de sărbători, ca proiectul să nu intre în pauză.

**Mutat în W50**: 10.02 benchmark-uri (loc pentru 3D; NEXT-10 zice oricum „după primele răspunsuri beta”) · 3.09 capacitate gratuită + compresie GLB (NEXT-3, task B) · 5.05 audit export → spec PermitTracker (dacă vineri nu e loc) · `/catuc-check` · insignă BETA.

---

## 3. Lista lui Costin (tot ce poți face doar tu)

| # | Ce | Când | Timp | Cum / unde |
|---|---|---|---|---|
| ~~1~~ | ✅ **Făcut (27 nov seara, cu MAIN)**: run 2 în `MCA-DOC-BETA-SMOKE-TEST.md` §6 — totul OK în afară de **ST36** (randarea nu rămâne salvată). ~~Verifici reparațiile pe site~~ (logat): randare „3D + Text” (trebuie „Randat cu cloudflare-klein”), PDF nou (pagini, randări curate), consultantul la o întrebare CATUC, `/pricing` + „Manage” pe contul comp | Lun 30 | 45 min | modulca.eu; scrii în chat-ul MAIN ce nu merge |
| 2 | Te uiți pe contact sheet-ul bake-off (klein vs randările vechi din PDF #8) | Lun 30 | 10 min | `docs/research/render-bakeoff-2026-11/index.html` |
| 3 | Citești F3 (+ nota CC1 / art. 440(3) care poate schimba F2) | până Lun 30 | 40 min | `src/knowledge/06-regulations/RO/modular-prefab-regulations.new.md` |
| ~~4~~ | ✅ **Făcut (27 nov)**: brand verificat de Google, ecranul arată „ModulCA” + logo. ~~Login Google cu numele ModulCA~~ (ST18): brand în Google Cloud Console, trimis la verificare (2–3 zile lucrătoare la Google) | **Lun 30** (ca să fie aprobat înainte de 15 dec) | 15 min + așteptare | `docs/MCA-DOC-GOOGLE-LOGIN-BRANDING.md` varianta A (gratuită) |
| ~~5~~ | ✅ **Făcut (27 nov)**: ~~Stripe, textele produselor~~, toate cele 6 produse TEST (lunar + anual); la LIVE (ian) se refac la fel | — | — | Stripe → Product catalog; textele exacte în `docs/sessions/NEXT-4.md` |
| ~~6~~ | ✅ **Făcut (27 nov)**: `CF_KLEIN_MAX_SIDE=768` (Production+Preview) și `POLLINATIONS_API_KEY` (Production, cheie „Quest balance only” = €0) în Vercel, redeploy, `/api/health` = ok | — | — | — |
| 7 | **Decizia €10 pe motoare**: (a) nimic, rămânem pe klein + Horde gratuit · (b) Replicate €10 ≈ 430 randări depth/canny · (c) Stability €10 ≈ 220 · (d) Cloudflare Workers Paid (≈ $5/lună + neuroni peste plafon, preț de verificat) · (e) OK pentru Leonardo Depth din creditul prepaid rămas (~240 randări, €0 nou) | **până pe 10 dec** (ideal Mie 2) | 10 min | Recomandarea MAIN: **(e) acum** (bani deja plătiți) + **(a)**; (b) doar dacă testul 2 arată randări nefidele |
| 8 | **Upscale: rămâne doar pe cotă, sau doar pentru planurile plătite?** | Mie 2 | 2 min | Recomandarea MAIN: doar pe cotă în beta (toți sunt Premium promo), poartă de plan la lansare |
| 9 | Conturi de afiliat **Profitshare** și **2Performant** (gratuite) + citești comisioanele reale | Joi 3 | 30 min | Sursa de venit R5; cifrele merg la 10.02 |
| 10 | **Apel cu arhitectul partener** + trimiți pachetul F2+F3 (pregătit de 7.02) | când răspunde (ideal Lun 30 – Mar 1) | 45 min | Întrebările din handoff-ul Chat 7 + lista `research/2026-11-26-catuc-partner-review-list.md` |
| 11 | Aprobări: emailurile DPA (Lun 30) · upgrade B15 (Mie 2) · emailul către utilizatori (Sâm 5) | W49 | 15 min total | un „OK” în chat-ul MAIN |
| ~~11b~~ | ✅ **OK B15 dat de Costin (27 nov seara)**: upgrade sharp 0.34.5 → 0.35.5 (1 high + 5 moderate vulnerabilități) → sesiunea 1.07, după 4.05/5.05 | — | — | — |
| ~~11c~~ | ✅ **SQL 013 aplicat pe prod (28 nov, MAIN 1.05 din SQL Editor, cu OK Costin)**: tabel `beta_invites` + coloana `profiles.beta_invited_at` + garda 011 extinsă; verificare true/true/true. Pas 5 + 4 (Costin: „păstrează promo-ul”): cele 10 conturi free existente sunt pe listă cu invited_at = 15 dec 2026, promo activ (view `beta_promo_users` = 10). Notă: până pe 15 dec zilele rămase arată > 90 (ancora e în viitor) | — | — | — |
| ~~12~~ | ✅ **Făcut (27 nov)**: sitemap-ul (240 URL, 200 OK) retrimis în Search Console (cont `uiiacgsauto`); „Couldn’t fetch” era statusul vechi. Recitim vineri 4 dec. Contul `costin.telefon` e acum și el proprietar (DNS) | — | — | — |
| 13 | Rezervi conturile **@modulca** pe rețelele sociale | când ai timp, până pe 13 dec | 20 min | Instagram, TikTok, YouTube, Facebook, LinkedIn |
| ~~14~~ | ✅ **Făcut (27 nov)**: costuri fixe confirmate ≈ €40/lună, sub plafon (bugetul §1) | — | — | — |
| ~~16~~ | ✅ **Făcut (27 nov)**: ~~spațiul din baza Supabase~~ = 50 / 500 MB, detalii în bugetul §6 | — | — | — |
| ~~17~~ | ✅ **Blender gata (28 nov)**: driver NVIDIA 621.40 + OptiX pe RTX 3060 · add-on oficial Blender Lab MCP 1.0.3 în Blender 5.3, server `localhost:9876`, Auto Start · **plan B ales de Costin**: serverul oficial instalat cu `uv tool install git+https://projects.blender.org/lab/blender_mcp.git#subdirectory=mcp` → `%USERPROFILE%.localinlender-mcp.exe` (pywin32 312 s-a instalat fără eroare) · `.mcp.json` local în proiect (ignorat de git) · rămas: prima sesiune Claude Code (3.10) aprobă serverul „blender” și testează „listează obiectele din scenă”. Extensia din aplicația Claude nu mai e necesară; dacă o activezi, ține activ un singur server „blender” | — | — | — |
| 15 | Lista de invitați beta (10–20, nume + email, fișier privat, nu în repo) | până pe 10 dec | 1 h | — |
| ~~—~~ | ~~NotebookLM Q11–Q25~~ | — | — | **Nu mai e nevoie**: Q11–Q25 au fost răspunse și verificate de Chat 2 (2.07) din textul legii |

---

## 4. Dependențe și riscuri

| Risc | Efect | Ce facem |
|---|---|---|
| Arhitectul partener nu răspunde până miercuri | Faza 2 nu se publică; Shorts blocate | Planul B: alt arhitect OAR (Chat 7); conținutul rămâne `.new.md`, consultantul are deja faptele CATUC |
| Cota Cloudflare (10k neuroni/zi) se termină în test sau demo | Randări 503 până la 00:00 UTC | Testul 2 dimineața; max 2–3 randări pe run; decizia €10 |
| Google nu aprobă brandul la timp | Ecranul Google arată supabase.co la beta | Trimis luni; varianta B (Supabase Custom Domain, ~$10/lună) doar ca rezervă |
| 8.02 Express e mai mare decât 2 sesiuni | Testele automate din W50 întârzie | Partea 3 sâmbătă (§2 rezervă) |
| Sesiuni paralele în același folder | `tsc` roșu din fișierul altcuiva, dev server blocat | Max 2 deodată; commit cu căi explicite |

---

## 5. Poarta de luni 7 dec (început W50)

- [ ] F4 + F6 scrise, 0 TBD · pachetul la arhitectul partener
- [ ] Express MVP: un brief → proiect complet → 3 randări → prezentare
- [ ] Testul 2: toate ST ✅ confirmate pe prod, ST28/ST32 reparate
- [ ] Decizia €10 luată · brandul Google ✅ verificat (27 nov) · textele Stripe actualizate ✅ (27 nov)
- [ ] Bugetul lunar confirmat sub €50 (sau decizie explicită de depășire)
- [x] Spațiul din baza Supabase notat (prima valoare de referință): 50 / 500 MB, 27 nov

---

## 6. Jurnal (se completează în timpul săptămânii)

| Când | Eveniment |
|---|---|
| Vin 27 | Planul scris de 1.05. 5.04 img2img automat rulează din W48. |
| Vin 27 (seara) | **2.05** adus din Lun 30: F4 `urban-planning-pug-puz.new.md` + F6 `building-permit-romania.new.md` scrise (RO+EN), self-check Chat 2 marcat în spec §4, 0 articole lipsă, 0 TBD. Niciun fapt schimbat față de F2/F3. NEXT-2 = 2.06. |
| Vin 27 (seara) | **9.02 Radar**: eroarea Blender diagnosticată (uv nu șterge `pywin32-311.data`; serverul instalat totuși pornește, 26 unelte). Plan B pentru 3.10 = server din Claude Code, `docs/radar/2026-11-26-blender-connector.md` §3. ⚠️ La §3 #17: **nu șterge folderul extensiei** înainte de pasul 1 din plan B; add-on-ul Blender încă nu răspunde; driverul era 511.65. |
| Vin 27 (seara) | **2.09** (adus din Mar 1): ST28 reparat în Library → Books: 6 linkuri moarte înlocuite (Internet Archive, PHI), ASIN Neufert corectat, cele 2 cărți Le Corbusier trecute la sursă Wikipedia (fără „Read Free”). Neverificate: butoanele „Open Library” (site-ul refuza conexiunile) și paginile Amazon (blochează agenții AI). Fără test în browser. |
| Vin 27 (seara) | **3.08 Engines** (adus din W49): ST29–ST32 rezolvate în cod (7d2ac43, d27fac2). **ST32**: slide-urile și PDF-ul urmează limba utilizatorului (RO/EN/NL, plus selector „Limba prezentării”); PDF-ul încorporează fontul Inter, deci ă â î ș ț apar corect. **ST31**: produsele și totalul vin din `computeProjectCost` (m² pe suprafața utilă, total = Finalize). **ST30**: legendele se taie la cuvânt, cu „…”. **ST29**: `/api/ai-render` trimite `X-AI-Fallback-From`; prezentarea arată „(alternativă: X indisponibil)” doar când lista nu e goală. `PdfGenerator.tsx` 733 → 113 linii. Verificat: tsc 0, vitest prezentare + ai-render 140/140, PDF RO generat offline și citit pagină cu pagină, slide-urile RO/NL în browser local. 0 randări live. Neverificat: descărcarea PDF din browser cu cont logat și pe prod. |
| Vin 27 (seara) | **7.02 Partners** (adus din Lun 30): drafturi în `docs/partners/` (acord arhitect partener, pachet review F2+F3, DPA furnizori, e-mail beta). Nimic trimis; Costin aprobă Lun 30. ⚠️ DPA-ul Vercel nu acoperă Hobby; `/privacy` nu numește mai mulți furnizori AI. NEXT-7 = 7.03. |
| Sâm 28 (noaptea) | **4.05 Billing** (adus din Joi 3): **B2-03** poartă de invitație = allowlist `beta_invites` + cod opțional `BETA_INVITE_CODE`, verificat pe server (`POST /api/beta/claim`) după înregistrare și la fiecare login; restul rămân Explorer fără promo. **B2-02** promo-ul pornește din `beta_invited_at`, nu din data contului (b84540a). Plafonul de cost per user = doar spec (`docs/MCA-SPEC-USER-COST-CAP.md`, e088db7), are nevoie de migrația 014 și de rutele Chat 3/2. Dashboard: portal inline, fără „Upgrade” la Constructor (6e85ddb). ⚠️ **Costin: rulează `docs/MCA-SQL-013-APPLY.sql`** în SQL Editor; până atunci nimeni nu are promo. Neverificat live. NEXT-4 = 4.06. |
| Sâm 28 (noaptea) | **5.05 Design + Drawings**: **ST20** cauza reală găsită: store-ul de design se umple din localStorage într-un microtask înainte de hidratare, iar Finalize/Products/Render apelau `getStats()` în render (citește starea vie) → HTML-ul serverului (proiect gol) ≠ client. Nou `useDesignStats()` (din selectori, snapshot de server la hidratare); cota de randări din selector; `toLocaleString()` → `formatNumber` (2266499). Test SSR→`hydrateRoot` reproduce exact mesajul Sentry pe codul vechi. **ST38** skeleton neutru în antetul `/dashboard` până la `useAuthReady()` (5074ff1). **ST39** antetul arhitect arată numele proiectului (proiect activ sau `loadProject`), repară vechile „Project <id>” (ec96dcb). **B2** frigiderul nu mai stă în blat (L-shape, galley) + alte 6 preseturi reparate; `layouts.overlap.test.ts` verifică toate preseturile (c307613). Neverificat pe prod: Sentry MODULCA-WEB-2 trebuie urmărit 24–48 h după deploy. Mobila încă intră ~10–25 cm în pereți în 3D (coordonate 0–3 m vs interior 2,4 m) → 3.10/3.11. **PermitTracker** audit + spec `docs/MCA-SPEC-PERMITTRACKER-v1.md` (build list PT-1…PT-7; texte CU/PAC/AC corectate după CATUC). NEXT-5 = 5.06 PT-1 + PT-3. |
| Sâm 28 (noaptea) | **8.02 Express MVP, partea 1**: `src/features/express/` (brief → `WizardInput` cu `targetModuleCount`/`bedroomsRequested`, plafon pe tier + 40% din teren; produse alese automat; teren pătrat pe centrul județului; salvare proiect nou prin `saveActiveProject`; 3 randări img2img din camerele preset prin `buildImg2ImgBody`, fără tier trimis de client) + ruta `/express` ascunsă de flag-ul `EXPRESS_ENABLED`, texte RO/EN/NL. 25 teste unitare (motoare mock), 0 randări live. Lipsește (partea 2): captura scenei 3D pentru img2img (acum randările apar ✗ „scena 3D indisponibilă”), test manual pe local. Detalii: `docs/sessions/NEXT-8.md`. |
| Sâm 28 (noaptea) | **1.07 B15 sharp**: `sharp ^0.34.5 → ^0.35.5` (aprobat Vin 27, §3 #11b). Audit: 6 (1 high + 5 moderate) → **5 moderate, 0 high**. Nicio schimbare de cod: singurul utilizator, `gallery/processor.ts`, nu folosește API-urile eliminate în 0.35; `/og` folosește `next/og`, nu sharp. Verificat: tsc 0, vitest 543/543, `next build` OK, test local `processRenderImage` (WebP 1600×1200 + QR + thumbnail 400×300). Cele 5 moderate (glob/minimatch prin Sentry) se rezolvă doar cu `@sentry/nextjs` 11 (major); apar doar la build, deci lăsate pentru o sesiune separată. Neverificat pe prod: publicarea în galerie după deploy. |
| Sâm 28 (noaptea) | **3.10 Engines 3D audit + Blender** (adus din Sâm 5): „neclar” = mobilă **unlit** (20/20 GLB `KHR_materials_unlit`, fără lumină/umbră), nu DPR/antialias (verificat: buffer = CSS × DPR, MSAA 4×). Reparat în cod: GLB-urile devin materiale luminate + umbre (`shared/glbMaterials.ts`), dulapul nu mai e un sertar de 27 cm întins ×9 (d1fcdc7). Audit + capturi înainte/după: `docs/research/blender-3d/` (3286b75). Blender prin MCP pe o copie `bedDouble.glb`: 264 tri, 4 materiale, unlit, dimensiune reală **0,96 × 1,13 m** (kitul e la ~½ scară, întins pe axe) (3fa1562). Nerezolvat: toate preseturile intră 5–23 cm în pereți și nu încap fizic în 2,5 m (redesign, nu clamp); `cabinetBedDrawer.glb` ține locul a 16 obiecte (frigider, mașină de spălat…). Planul 3.11 (dormitor refăcut în Blender, buget 30k tri / 1,5 MB, FPS telefon) în `NEXT-3.md`. 0 randări AI. |
| Sâm 28 (noaptea, târziu) | **5.06 Design + Drawings — mobilier 24 preseturi**: toate **24/24** rescrise pe interiorul real (0,25–2,75 m), zona ușii (sud, centru) liberă, paturi/birouri cu latura lungă pe perete. Nou: orientare (`facing`) și montaj pe perete (`mountY`) — oglinda stă pe perete deasupra lavoarului, TV/ecran/tablă/cuier/bară/boiler agățate (d85d1be). Blaturile nu mai sunt chiuvete de baie, frigiderul nu mai e sertar: 30 de obiecte desenate ca primitive la dimensiunea corectă până la Blender, lista în `furniturePlaceholders.ts` (468fd6f). Testul verifică dimensiunea randată 3D, pereții, ușa, suprapuneri > 2 cm; tsc + 592 teste verzi. Verificat în 3D live (preseturile implicite, vedere de sus): capturi `docs/research/blender-3d/5.06-*-after-top.png` pentru cele 8 tipuri; „înainte” = capturile 3.10. Dormitorul are acum pat dublu 1,4 m (2,5 m nu încap king + dulap + ușă). 0 randări AI. NEXT-5 = 5.07 PermitTracker. |
| Sâm 28 (noaptea, târziu) | **3.11 Engines — dormitor refăcut în Blender (MCP)**: pat `bed-double-140` (1,40×2,00 m, tăblie 0,95 m), noptieră `nightstand-45`, dulap `wardrobe-80` (2 uși, fibră verticală), modelate la **dimensiunea reală** din presetul 5.06, PBR (lemn 1024 px, AO copt pe UV2 în Cycles OptiX), bevel + weighted normals; sursă reproductibilă `docs/research/blender-3d/3.11/build_bedroom.py` + `.blend` (7ff18b7, 933365a). **Înainte → după:** kit 264 + 118 tri, ½ scară întins pe axe, fără textură → **2 468 tri** set (1 556 + 456 + 456), **212 KB** total după meshopt + webp (buget 30k / 1,5 MB). În cod, în spatele `?real3d=1` (implicit oprit): modelele noi în `public/models/real/` (nimic suprascris), scară uniformă 1 când amprenta e în ±5 %, fără nuanța presetului (bf3262d); după OK-ul lui Costin sunt **implicite**, `?real3d=0` le oprește (09673aa). **3.11b**: + frigider `fridge-60`, mașină de spălat `washer-60`, bibliotecă `bookshelf-100` / `-160` (cu cărți), lemn mai deschis; modelul se alege după etichetă + mărimea slotului (c1feccb). Total 7 modele = 10 084 tri, 501 KB; tsc + 596 teste verzi. Capturi `3.11-bedroom-before-kit.png` / `-after-real.png`. FPS: 30 în panoul browser în ambele moduri (plafonul panoului, fără regresie); **FPS pe telefon nemăsurat**. CLAUDE.md „2,4 m / 0,3 m” e depășit (codul: pereți 0,25 → 2,5 m). 0 randări AI. |
| Sâm 28 (după-amiază) | **1.06 MAIN** preia de la 1.05. Resurse PC: C: 38 GB liberi, RAM liber doar 0,9/16 GB (serverul `next` :3000 ≈ 2 GB). Pornit **8.02 partea 2**. **Verificare pe prod (Costin logat, cont comp Constructor)**: `/api/health` ok (Stripe test, 20 motoare) · modelele 3.11 se încarcă pe prod (`/models/real/bed-double-140`, `nightstand-45`, `wardrobe-80`, `fridge-60` → 200) · `POST /api/beta/claim` fără login → 401 (corect) · dashboard fără „Upgrade” la Constructor (4.05) · prezentarea în RO cu diacritice (3.08 ST32) · „Sumar costuri” 82.997 € = dashboard (ST31). Observații: `/presentation` deschis direct arată ~1 s „No modules configured yet” până se încarcă proiectul; dulapul are partea de jos mult mai închisă (AO prea tare?). Neverificat: descărcarea PDF, consultantul, preseturile 5.06 pe toate tipurile (rămân pentru testul 2, Vin 4). **Sentry nou**: „Error creating WebGL context” pe `/project/:id/output` (Chrome Linux fără GPU; Costin l-a marcat resolved): `features/preview/components/Scene3D.tsx` nu are fallback fără WebGL → MAIN repară după 8.02 (OK Costin). |
| Dum 29 | **1.06 MAIN**: 8.02 partea 2 verificat pe master (5be445b, pushed). Supabase → Redirect URLs + `http://localhost:3000/**` (completat de MAIN, Save apăsat de Costin; nereverificat de MAIN). **/output fără WebGL** reparat (0312c47): `shared/lib/webgl.ts` (`hasWebGL` + `WebGLBoundary`) în `preview/Scene3D.tsx`; verificat local cu `getContext('webgl*')` = null → mesaj, fără pagină de eroare; tsc 0. Costin a trimis viziunea mare (layouturi adaptive, camere pe mai multe module, tiny-house, decor, funcțiuni anexă, niveluri Express/Standard/Arhitect, bibliotecă, branduri noi + criză) → `MCA-STRAT-VISION-BACKLOG-2026-11-29.md` v0, ținut **privat** în `Documents\modulca-private\strategie\` (decis de Costin: planurile de business stau în afara repo-ului public). Referințele lui Costin (poze, planuri) → `modulca-private\referinte\`. |
| Sâm 28 (seara) | **8.02 Express MVP, partea 2**: captura scenei 3D pentru img2img = canvas R3F ascuns (`ExpressCaptureScene.tsx`, piese publice Chat 5, niciun fișier Chat 5 modificat) → imagine JPEG + hartă de adâncime PNG pe cele 3 camere. **Fără WebGL** (cazul Sentry „Error creating WebGL context”), context pierdut sau eroare în canvas → randare **text2img**, fără crash; randările text sunt marcate în UI. Test manual local cu flag-ul pornit, Costin logat: G1 → proiect salvat (12 module, 10 produse, 122.874 €), **3 randări reale CF** (vedere de sus + interior img2img din scenă, exterior text2img pentru că scena încă se încărca → reparat: așteptare + preîncărcare; a 2-a rulare cu randare simulată: toate 3 img2img), prezentarea se deschide cu cele 3 randări. tsc 0, vitest express 26/26, `next build` OK. **Neverificat pe prod** (flag-ul rămâne oprit în Vercel, decizia lui Costin); browser real fără WebGL nerulat. 2 proiecte de test în contul lui Costin. NEXT-8 = 8.03 golden briefs + Playwright. |
| Lun 30 | **7.02 (continuare)**: decizie Costin: termenii cu arhitectul partener și folosirea numelui se amână la **15 ian 2027**; numele scos din 39 de documente (2 fișiere redenumite). Rămâne în istoricul git. |
| Lun 30 | **2.12 Neufert** (cercetare, fără cod; pornit de 1.06): **R1** `docs/research/2026-11-30-R1-layout-rules.md` = 60 de reguli de mobilare (RO+EN, cm, B/W/R, sursă, încape în 2,5 m), 8 tipare tiny-house, ce se schimbă pe 2+ module, primul lot de cod. **R2** `…-R2-library-books.md` = 26 cărți/ghiduri + propunerea „Ghidul de proiectare ModulCA” (13 capitole). Neverificat: nicio carte deschisă (cifrele Neufert vin din articolele noastre, fără capitol/pagină), NKBA a refuzat PDF-ul (403), I7 și Legea 114/1996 de confirmat cu arhitectul partener; preseturile nu au fost rulate pe reguli. Erori în bibliotecă notate în R1 §14 (ex. „RO P100” la suprafețe de camere). NEXT-2 are promptul Chat 5 „A0 reguli ca date”. |
