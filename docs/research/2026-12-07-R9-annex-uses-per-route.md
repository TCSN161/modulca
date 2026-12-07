# R9: Utilizări de anexă pe traseu de avizare (CATUC) / Annex uses per permit route

**Written:** 7 Dec 2026, session 2.19 · **For:** Chat 5 (session 5.19), MAIN · **Status:** draft, **not reviewed by an architect**.
Informare, nu consultanță juridică: certificatul de urbanism și primăria decid (art. 257). Information only, not legal advice.

**Sources:** `docs/references/catuc/` (art. 259, 264, 286, 294, 299, 367, Anexa nr. 1 and 3), R3 `2026-11-30-R3-annex-permits.md` (incl. §6d), `src/features/design/permits/route.ts`, KB `17-guides/annex-permit-routes`. Nothing here comes from outside these.

**Marks:** ✅ the article text says it · 🟡 our reading, the text does not settle it · ❓n open point n in §4.

## 1. Trasee și condiții / Routes and conditions

| Cod | Traseu / Route | Condiții (RO) | Conditions (EN) | Art. |
|---|---|---|---|---|
| **F1** | Fără formalități / No formalities | anexă nouă, exterioară unei locuințe unifamiliale · mediul rural · ≤ 20 mp cumulat · înălțime 2,5 m · fără fundație, provizorie, demontabilă · structură lemn sau metal · PUG, regulament local și Cod civil respectate | new annex outside a single-family house · rural · ≤ 20 m² cumulative · 2.5 m high · no foundation, provisional, demountable · wood or metal frame · urban plan, local rules and Civil Code respected | 299 (2) c) ✅ |
| **F2** | Fără formalități / No formalities | terasă exterioară demontabilă sau pergolă, în interiorul proprietății, în afara zonelor construite protejate; textul nu pune limită de suprafață, înălțime, mediu rural sau folosință ❓11 | demountable outdoor terrace or pergola inside the property, outside protected built zones; no area, height, rural or use limit in the text ❓11 | 299 (2) b) 4 ✅ |
| **N1** | Notificare / Notification | construcție nouă exterioară unei locuințe unifamiliale · rural, intravilan · în afara zonelor protejate și de protecție a monumentelor · ≤ 50 mp cumulat (inclusiv cele sub 20 mp cu fundație) · nu în localități rurale din zone metropolitane · conform urbanismului | new building outside a single-family house · rural, built-up area · outside protected / monument zones · ≤ 50 m² cumulative (incl. those under 20 m² with foundation) · not in rural places of metropolitan zones · urbanism rules respected | 294 (2) a) (i) ✅ |
| **N2** | Notificare / Notification | grup sanitar sau cameră tehnică ≤ 25 mp, ca extindere / schimbare de destinație a unor încăperi existente; în afara zonelor protejate; și în oraș | sanitary or technical room ≤ 25 m² as extension / change of use of existing rooms; outside protected zones; towns too | 294 (2) b) (x) ✅ · ❓14 |
| **AC** | Autorizație de construire / Building permit | regula pentru tot ce nu intră la excepții | the rule for everything outside the exceptions | 259 (6) ✅ |

- **„Autorizație simplificată” / "simplified permit":** textul nu are un traseu separat. Există conținutul-cadru **simplificat al proiectului** (Anexa nr. 3) pentru gospodării unifamiliale din mediul rural (art. 264 (4)); anexa nr. 3 este scrisă pentru locuința ≤ 150 mp. Dacă se aplică unei lucrări care e doar anexă: ❓16. The code has no separate simplified permit, only a simplified project content for rural homesteads.
- **Locuit / Habitation:** nici 299 (2) c), nici 294 (2) a) (i) nu spun „fără locuit”. Anexa nr. 1 definește anexele gospodărești prin „activități specifice și complementare locuirii”. Citim: dormitul regulat este locuire, nu complement 🟡 ❓2.
- **Distanța față de limite / Distance to limits:** F1 cere respectarea Codului civil și a regulamentului local ✅. Valorile (R3 §5: 60 cm; 2 m pentru vedere) vin doar din surse secundare ❓6.
- **F1 nu înseamnă fără obligații / F1 still has duties:** recepție obligatorie, cu proiect de execuție ❓15 (art. 299 (5)); declarare și impozit (299 (12)). Raportul cu regula construcțiilor temporare de max. 5 ani (art. 367 (2)): ❓13.
- **Autorie / Architect:** obligatoriu la AC și notificare (art. 264 (8)) ✅.

## 2. Tabel pe utilizare / Table per use

Assumption for every row: detached module(s), next to a single-family house, private household use, outside protected zones.
**Light** = F1 conditions all met (rural, ≤ 20 m², ≤ 2.5 m, no foundation, demountable). **Bigger** = rural intravilan, non-metro, ≤ 50 m², permanent or > 2.5 m. **Town** = urban, or a metro-zone village for a permanent / high annex. A metro-zone village keeps F1 for a light annex (the exclusion closes only 294 (2) a) (i) ✅).

| Utilizare / Use | Anexă? / Annex? | Light | Bigger | Town | Low module (≤ 2.5 m) in app |
|---|---|---|---|---|---|
| Bucătărie de vară / Summer kitchen | ✅ numită / named | F1 ✅ | N1 ✅ | AC | yes |
| Terasă acoperită (și prispă) / Covered terrace, porch | ✅ named | F1 ✅ ❓4 | N1 ✅ | AC (F2 only without fixed roof 🟡) | yes |
| Pergolă, terasă demontabilă neacoperită / Pergola, open demountable terrace | ✅ named | F2 ✅ | F2 if demountable, else N1 | F2 if demountable, else AC | yes |
| Foișor / Gazebo | 🟡 ❓3 | F1 ❓3 | N1 ❓3 | AC | yes |
| Magazie / Shed, storage | ✅ named (299, Anexa 1) | F1 ✅ | N1 🟡 (not named in 294) | AC | yes |
| Duș, grup sanitar / Shower, sanitary room | ✅ named | F1 ✅ | N1 ✅ | AC; attached: N2 ❓14 | no |
| Lounge de grădină deschis / Open garden lounge | ✅ as covered terrace 🟡 | F1 🟡 | N1 🟡 | AC | yes |
| Lounge închis (cameră) / Enclosed lounge | 🟡 ❓1 | F1 ❓1 | N1 ❓1 | AC | not recommended |
| Atelier, atelier creativ / Workshop, craft room | 🟡 ❓1 | F1 ❓1 | N1 ❓1 | AC | yes (as shed / workshop) |
| Atelier de artist / Artist studio | 🟡 ❓1 ❓10 | F1 ❓1 | N1 ❓1 | AC | 🟡 (height, light) |
| Birou de grădină / Garden office | 🟡 ❓1 ❓10 | F1 ❓1 | N1 ❓1 | AC | not recommended |
| Saună / Sauna | 🟡 ❓1 ❓7 | not in our module (needs > 2.5 m) | N1 ❓1 | AC | **no** |
| Wellness (saună + duș) / Wellness | 🟡 ❓8 | not in our module | N1 ❓8 | AC | **no** |
| Sală de sport privată (2 module) / Home gym | 🟡 ❓1 | not in our module | N1 ❓1 | AC | **no** |
| Pool house, bar de grădină (privat) / Pool house, private garden bar | 🟡 ❓8 | F1 🟡 if open kitchen + terrace + sanitary | N1 🟡 | AC | open version: yes |
| Cameră de muzică / Music room | 🟡 ❓1 | F1 ❓1 | N1 ❓1 | AC | not recommended |
| Hobby, gaming, bibliotecă, meditație / Hobby, gaming, library, meditation | 🟡 ❓1 | F1 ❓1 | N1 ❓1 | AC | not recommended |
| Casă / cameră de oaspeți (cu dormit) / Guest room or house | ❌ not an annex 🟡 ❓2 | AC 🟡 | AC 🟡 | AC | no |
| Sală de clasă în aer liber, cu public / Outdoor classroom, public | ❌ not a household annex 🟡 ❓9 | AC 🟡 (open demountable pergola: F2 for the structure only ❓11) | AC 🟡 | AC 🟡 | — |
| Orice utilizare comercială sau închiriere / Any commercial or rental use | ❌ 🟡 ❓10 | AC 🟡 | AC 🟡 | AC | — |

"Not in our module" and the last column come from the app data (`annexTypes.ts`, `lowModuleOk`) and R7, not from the law: a lower product could qualify.

## 3. Note scurte / Short notes

**RO**
- Numite de lege: terase acoperite, pergole, bucătării de vară, chioșcuri, grupuri sanitare (F1 și N1); magazii (F1); garaje și piscine (N1). Tot restul stă pe „și altele asemenea”.
- Două module au 18 mp. O prispă acoperită sau un al treilea modul poate trece de 20 mp ❓4; atunci F1 cade.
- Atașat de casă = extindere → AC (art. 259 (2) b), (3)) 🟡, cu excepția N2.
- Zonă protejată: N1, N2, F2 nu se aplică (F2 exclude textual doar zonele construite protejate). F1 nu are excluderea în text, dar regulile de patrimoniu rămân (299 (3)).
- Fotovoltaice pe anexe gospodărești: fără formalități, cu înștiințarea primăriei, pentru prosumatori (299 (2) a) 13), în afara zonelor protejate ✅.
- Add-onurile care schimbă traseul: prispă / terasă acoperită (suprafață), luminator și panouri pe acoperiș (înălțime ❓5), grătar și sobă (siguranță la foc ❓7), vitrare spre vecin (distanțe ❓6). Coșurile de fum nu intră în înălțimea totală (Anexa 1) ✅.

**EN**
- Named by the law: covered terraces, pergolas, summer kitchens, kiosks, sanitary rooms (F1 and N1); sheds (F1); garages and pools (N1). Everything else relies on "and the like".
- Two modules are 18 m². A covered porch or a third module can exceed 20 m² ❓4, which ends F1.
- Attached to the house = extension → AC (art. 259 (2) b), (3)) 🟡, except N2.
- Protected zones: N1, N2, F2 do not apply (F2's text excludes protected built zones only). F1 has no such exclusion in its text, but heritage rules apply (299 (3)).
- PV on household annexes: no formalities with prior notice, for prosumers, outside protected zones (299 (2) a) 13) ✅.
- Add-ons that can change the route: covered porch / terrace (area), skylight and rooftop panels (height ❓5), grill and stove (fire safety ❓7), glazing towards a neighbour (distances ❓6). Chimneys do not count in total height (Annex 1) ✅.

## 4. Puncte neclare / Open points (16)

| ❓ | RO | EN |
|---|---|---|
| 1 | Ce intră la „și altele asemenea”: saună, atelier, birou, sport, muzică, hobby, cameră închisă | What "and the like" covers: sauna, workshop, office, gym, music, hobby, enclosed room |
| 2 | Dormit ocazional (canapea extensibilă) sau cameră de oaspeți: mai e anexă? | Occasional sleeping (daybed) or a guest room: still an annex? |
| 3 | Foișorul este „chioșc”? (cuvântul nu apare în cod) | Is a gazebo a "kiosk"? (the Romanian word *foișor* is not in the code) |
| 4 | „Cumulat”: ce suprafață se adună (anexe existente, prispă, piscină) | "Cumulative": which areas are added up (existing annexes, porch, pool) |
| 5 | 2,5 m la coamă sau la streașină; luminator, panouri | 2.5 m to ridge or eaves; skylight, panels |
| 6 | Distanțe față de limită și ferestre (Cod civil: text necitit) | Boundary and window distances (Civil Code text not read) |
| 7 | Siguranță la foc: saună, sobă, grătar | Fire safety: sauna, stove, grill |
| 8 | Anexă cu mai multe funcțiuni (wellness, pool house): decide cea nenumită? | Mixed-use annex: does the unnamed function decide? |
| 9 | Utilizare cu public: traseu și avize de funcționare | Public use: route and operating approvals |
| 10 | Unde se oprește uzul privat (birou cu clienți, atelier care vinde, închiriere) | Where private use ends (office with clients, studio that sells, rental) |
| 11 | F2: alte limite; ce poate adăposti o pergolă demontabilă | F2: other limits; what a demountable pergola may host |
| 12 | F1 în extravilan rural (textul spune „mediul rural”, nu „intravilan”) | F1 outside the built-up area (text says "rural", not "intravilan") |
| 13 | Anexă F1 „temporară” și limita de 5 ani din art. 367 (2) | F1 "temporary" annex versus the 5-year limit of art. 367 (2) |
| 14 | Un modul nou lipit de casă este „extindere de încăperi” (N2)? | Is a new attached module an "extension of rooms" (N2)? |
| 15 | Cine semnează proiectul de execuție la F1 / F2 | Who signs the execution project for F1 / F2 |
| 16 | Conținutul simplificat (Anexa 3) se aplică unei AC doar pentru anexă? | Does the simplified content (Annex 3) apply to an annex-only permit? |

## 5. For Chat 5: proposed changes (no code edited)

Findings come from reading `route.ts` and `PermitRouteCard.tsx`, not from running the app. In order of importance:

1. **Mixed designs lose the warning.** `designAnnexDefaults` sets `annexType` only when all modules share one kind, so sauna + gazebo gets no `annexUseUnclear`. Pass all kinds (or the "weakest" one) and show the note if any is unnamed.
2. **`other` is silent.** It is not in `USE_UNCLEAR`; add it, and any new hobby / studio / lounge kind.
3. **Non-annex room types fall to the house route.** If one module is `living` or `bedroom` (music, library, playroom, guest concepts), the helper returns `{}` and `kind` defaults to `house`. An annex entry (5.17) should set `kind: "annex"` and the use explicitly.
4. **Ask "will someone sleep there?"** New input → AC with a reason such as `habitation` (🟡 ❓2). Guest room / house always AC.
5. **Widen `commercialUse`** label (RO/EN/NL) to "commercial or open to the public (clients, classes, rental)" → AC (🟡 ❓9, ❓10).
6. **Ask "is there a single-family house on the plot?"** F1 and N1 are written for constructions *exterior to single-family houses* ✅; without one → not an annex.
7. **`lowModuleHeight` note** also appears for sauna, bathroom, gym, garage, which have `lowModuleOk: false`. Hide it for them.
8. **Area:** add covered porch / terrace add-ons to `grossAreaM2`, or warn near 20 m²; keep `cumulativeArea` (❓4).
9. **Height add-ons:** warn when a skylight or roof panels are chosen on the low module (❓5).
10. **New uses, mapping (keeps the type list small):** summer kitchen / open bar → `summer-kitchen`; open lounge, porch → `gazebo` or `terrace-pergola` (+ `fixedRoof`); creative and artist studio → `shed-workshop`; garden office → `garden-office`; wellness → `sauna` + `bathroom`; gym → `gym`; music, hobby, gaming, library, meditation, enclosed lounge → one new unnamed kind (e.g. `free-room`); guest and classroom → no annex kind, AC.
11. **Public use pages:** the sauna concept is marked "unclear" for the no-formalities route, but the app's sauna cannot use the low module; consider wording that says so (`showcase/uses.ts`).
12. **No change:** extravilan stays AC (conservative, ❓12); no distance input until a source is read (❓6).
