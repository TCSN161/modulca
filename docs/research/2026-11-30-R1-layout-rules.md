# R1 — Layout rules for furnishing rooms (3 × 3 m modules)

**Session**: 2.12 Neufert · **Date**: 2026-11-30 · **Status**: research draft, NOT reviewed by an architect · **Feeds**: Chat 5 "A0: layout rules as data"

## 0. How to read this

**Geometry used** (from code): interior 250 × 250 cm (`MODULE_INTERIOR_AREA = 6.25`, walls 25 cm), ceiling 270, default door 90 × 210 centred on the south wall (swing zone: x 80–170, z 160–250 from the interior north-west corner), window sill 90, window head 210. The "2.4 m / 0.3 m" in `CLAUDE.md` and the "~7 m² usable" in several library articles are stale.

**Severity**: `B` block (layout rejected) · `W` warn (allowed, user sees why) · `R` recommend (scores or sorts layouts).

**Fits 2.5**: `Y` achievable in one module · `C` only with a specific arrangement or compact item · `N` not achievable in one module.

**M** (in the Fits column): the requirement changes when the room spans 2+ modules.

**Sources** (key; every number is a paraphrase):

| Key | Source | How reliable here |
|---|---|---|
| KB:x | `src/knowledge/04-neufert-standards/x.md`, which cites Neufert generically | Not checked against the book |
| CODE | `src/features/design/layouts.ts`, `layouts.overlap.test.ts`, scene constants | Current product behaviour |
| NKBA | NKBA kitchen / bath planning guidelines (US) | Search summaries only; the official PDF refused the fetch |
| IRC-AQ | International Residential Code, tiny-house appendix (US) | Search summaries only; editions differ |
| L114 | Law 114/1996, Annex 1 (RO dwelling minimums) | Third-party consolidated text (2011), not checked in M.Of. |
| I7 | Normativ I7-2011, bathroom zones | Search summaries only |
| NEC | NFPA 70 §110.26 (US panel working space) | Secondary sources; RO equivalent not found |
| MFR | Manufacturer installation manual | Value depends on the product |
| MCA | Our own design judgement | Proposal, no external source |

## 1. General (all rooms)

| ID | Regula (RO) | Rule (EN) | Check (cm) | Sev | Source | Fits 2.5 |
|---|---|---|---|---|---|---|
| GEN-01 | Mobila stă în interiorul pereților. | Furniture stays inside the walls. | footprint within 0–250 on both axes; height ≤ 270 | B | CODE | Y |
| GEN-02 | Obiectele nu se suprapun. | Items do not overlap. | 3D overlap ≤ 2 (flat items ≤ 5 high exempt) | B | CODE | Y |
| GEN-03 | Nimic în raza de deschidere a ușii. | Door swing area stays free. | zone door width × door width on the hinge/opening side; no item with base < 210 | B | CODE; KB:doors-windows | Y · M (each door) |
| GEN-04 | Patul nu stă în traseul ușii. | A bed never sits in the door path. | bed outside a corridor of door width × 120 straight in from any door (90 = swing, 30 extra) | B in swing, W in the extra 30 | MCA (Costin's rule) | C · M |
| GEN-05 | Există un traseu liber de la ușă la fiecare loc de folosire. | A clear path links the door to every use side. | continuous path ≥ 60 wide from each door to bed side, desk chair, wardrobe front, fixtures, other doors | B < 55, W 55–59 | KB:bedrooms (60 side); MCA | Y · M |
| GEN-06 | Circulația principală este confortabilă. | Main circulation is comfortable. | path between doors ≥ 90 | R | KB:living-rooms, corridors; NKBA (91) | C · M (becomes W in 2+ modules) |
| GEN-07 | Nimic înalt în fața ferestrei. | Nothing tall in front of a window. | within 40 of the window wall, over the window width: item top ≤ 90 (sill) | B if top > 120, W 91–120 | CODE (sill 90); MCA | Y |
| GEN-08 | Fereastra se poate deschide. | The window can be reached. | standing or reach access: free depth ≥ 50, or low item ≤ 60 deep in front | W | MCA | Y |
| GEN-09 | Lumină naturală suficientă în camerele de locuit. | Habitable rooms get enough daylight. | glazed area ≥ 1/8 floor area (0.78 m² per module) | W | KB:natural-light-ventilation | Y · M (sum over modules) |
| GEN-10 | Radiatorul nu este acoperit. | Heat emitters are not covered. | ≥ 15 free in front of a radiator; tall furniture not in front | W | MCA (no source found) | Y |
| GEN-11 | Tabloul electric rămâne accesibil. | The electrical panel stays accessible. | free box 76 wide × 90 deep × up to 200 high in front | B | NEC; KB:laundry-utility (80 deep) | C |
| GEN-12 | Sursele de căldură au distanțele producătorului. | Stoves and heaters keep manufacturer clearances. | per product data; if unknown: block placement | B | MFR | C |
| GEN-13 | Mobila care cere perete și obiectele suspendate stau doar pe perete plin. | Wall-backed and wall-mounted items need a solid wall segment. | items needing a wall (wardrobe, tall unit, TV, headboard, wall-mounted) only on `solid` walls; `mountY > 0` never on window / door / open segments; items ≥ 150 high anchored | B | CODE (`mountY`); MCA | Y · M |
| GEN-14 | Înălțimea liberă respectă minimul legal. | Clear height meets the legal minimum. | habitable room ≥ 255 | B | L114; the library says 250 | Y |
| GEN-15 | Dulapurile și sertarele se deschid complet. | Doors and drawers open fully. | swing doors: door leaf width + 20 free; drawers: drawer depth + 40 free; sliding: 60 free | W | MCA; KB:clearances (80 wardrobe) | C |

## 2. Bedroom

| ID | Regula (RO) | Rule (EN) | Check (cm) | Sev | Source | Fits 2.5 |
|---|---|---|---|---|---|---|
| BED-01 | Tăblia stă pe un perete plin, nu sub fereastră. | The headboard sits on a solid wall, not under a window. | head edge ≤ 5 from a `solid` wall | W | MCA | Y |
| BED-02 | Cel puțin o latură lungă este accesibilă. | At least one long side is accessible. | ≥ 60 along ≥ 120 of the bed length; adult bed ≥ 80 × 200 (≥ 140 wide for two) | B | KB:bedrooms, clearances | Y |
| BED-03 | Patul dublu are acces pe ambele părți. | A double bed is accessible from both sides. | width ≥ 140 → ≥ 60 on both long sides | R in 1 module, W in 2+ | KB:clearances | N with head on a side wall and the bed centred (140+120 = 260) · M |
| BED-04 | Loc la picioarele patului. | Clearance at the foot of the bed. | ≥ 75 (KB says 80); in 1 module accept 0 (alcove) or ≥ 50 | R in 1 module, W in 2+ | KB:bedrooms; MCA | N for 75 along a 200 bed (max 50) · M |
| BED-05 | Spațiu în fața dulapului. | Clear space in front of the wardrobe. | ≥ 60 (sliding doors), ≥ 80 (swing doors) | B < 60, W 60–79 with swing doors | KB:bedrooms; MCA | C |
| BED-06 | Adâncimea dulapului ajunge pentru umerașe. | Wardrobe deep enough for hangers. | depth ≥ 55 (standard 60) | W | KB:bedrooms | Y |
| BED-07 | Depozitare minimă pe persoană. | Minimum wardrobe length per adult. | ≥ 100 per adult, ≥ 60 guest (bed drawers count at 50 %, MCA) | R | KB:bedrooms | C · M (≥ 200 for two) |
| BED-08 | Suficient aer deasupra saltelei la pat înălțat. | Sit-up headroom over a raised bed. | ceiling − mattress top ≥ 90 | B < 76, W 76–89 | secondary guides (76–100) | Y (mattress top ≤ 180) |

## 3. Kitchen

| ID | Regula (RO) | Rule (EN) | Check (cm) | Sev | Source | Fits 2.5 |
|---|---|---|---|---|---|---|
| KIT-01 | Culoarul de lucru este suficient de lat. | Work aisle wide enough. | ≥ 100 one cook; ≥ 120 two cooks | B < 90, W 90–99 | KB:kitchens (120), clearances (90); NKBA (107 / 122) | Y (galley leaves 130) · M (≥ 120) |
| KIT-02 | Triunghiul de lucru nu este nici prea mic, nici prea mare. | Work triangle within limits. | legs 120–270; sum ≤ 660 | R (short legs), W (sum) | KB:kitchens; NKBA | C · M (W for both) |
| KIT-03 | Traseul de circulație nu taie triunghiul. | Through traffic does not cross the triangle. | door-to-door path does not intersect sink–hob segment | W | NKBA | C · M |
| KIT-04 | Blat de pregătire continuu lângă chiuvetă. | Continuous prep counter next to the sink. | ≥ 60 wide in 1 module; ≥ 90 in 2+ | W | NKBA (91, from memory); MCA | C · M |
| KIT-05 | Blat de sprijin lângă chiuvetă. | Landing counter beside the sink. | one side ≥ 60, other ≥ 45 | R in 1 module, W in 2+ | NKBA | C (60+45+60 = 165 of one run) · M |
| KIT-06 | Blat de sprijin lângă plită și frigider. | Landing beside the hob and fridge. | one side ≥ 30, other ≥ 40; never 0; fridge: ≥ 40 on the handle side or opposite within 120 | B if 0 on both, W below values | NKBA | C |
| KIT-07 | Plita nu stă sub o fereastră care se deschide. | Hob not under an opening window; away from curtains. | horizontal distance to openable window ≥ 30 (gas: B) | W (B gas) | MFR; forum guidance only | Y |
| KIT-08 | Plita nu stă lipită de chiuvetă sau frigider. | Gap between hob and sink / fridge. | hob–sink ≥ 40; hob–tall unit ≥ 30 | W | MCA | C |
| KIT-09 | Spațiu și extracție deasupra plitei. | Clearance and extraction above the hob. | ≥ 65 to hood, ≥ 75 to unprotected combustibles; hood ≥ 60 l/s | B | MFR; KB:kitchens; MCA (typical values) | Y |
| KIT-10 | Electrocasnicele se deschid fără să blocheze trecerea. | Appliance doors open with a person standing. | ≥ 100 free in front of oven, dishwasher, fridge | W | MCA | C |
| KIT-11 | Loc de luat masa cu spațiu de scaun. | Dining seat has pull-out space. | table edge to obstacle ≥ 75; ≥ 90 if people pass behind; ≥ 60 table edge per seat | W | KB:dining-rooms | C · M |

## 4. Bathroom

| ID | Regula (RO) | Rule (EN) | Check (cm) | Sev | Source | Fits 2.5 |
|---|---|---|---|---|---|---|
| BTH-01 | Spațiu liber în fața vasului WC. | Clear space in front of the toilet. | ≥ 60 (comfort 75) | B < 55, W 55–59 | KB:bathrooms; NKBA (53 min, 76 recommended) | Y |
| BTH-02 | Axul WC-ului are loc lateral. | Side room around the toilet axis. | axis to wall / fixture ≥ 40 (comfort 45) | W | NKBA / IRC (38–46); KB says 20 beside the bowl | Y |
| BTH-03 | Spațiu în fața lavoarului și a dușului. | Clear space at basin and shower entry. | ≥ 60 (comfort 75); zones may overlap | W | NKBA (53–76) | Y |
| BTH-04 | Cabina de duș are dimensiune minimă. | Minimum shower size. | ≥ 80 × 80 (comfort 90 × 90) | B < 75, W 75–79 | KB:bathrooms; NKBA (76 / 91) | Y |
| BTH-05 | Fără prize sau aparate în zona apei. | No sockets or appliances in wet zones. | no socket inside tub/shower (zone 0/1), nor within 60 horizontally of zone 1 up to 225 high (zone 2) unless allowed type; washer / boiler outside zones 0–2 unless rated | B | I7 (verify conditions) | Y (needs plumbing/electrical data) |
| BTH-06 | Baia are ventilație. | Bathroom is ventilated. | openable window or mechanical extract (library: 40 l/s) | B | L114; KB:bathrooms | Y |
| BTH-07 | Există loc pentru mașina de spălat. | Room for a washing machine. | 60 × 60 slot + 60 front, in bathroom or utility | R | L114; KB:laundry-utility | C |
| BTH-08 | Ușa băii nu lovește obiecte sanitare. | Bathroom door clears all fixtures. | GEN-03; if impossible, door opens outward or slides | B | CODE; MCA | Y |
| BTH-09 | Baie accesibilă: loc de întoarcere. | Accessible bathroom: turning circle. | free circle ∅ 150; door clear ≥ 90; grab bar 80–90 high | B for `accessible` preset only | KB:accessibility | C |

## 5. Living and dining

| ID | Regula (RO) | Rule (EN) | Check (cm) | Sev | Source | Fits 2.5 |
|---|---|---|---|---|---|---|
| LIV-01 | Distanța canapea–măsuță. | Sofa to coffee table gap. | 35–50 | R | KB:living-rooms (45) | Y |
| LIV-02 | Distanța de privit la TV. | TV viewing distance matches screen. | distance ≥ 1.5 × diagonal | R | MCA (KB: 250 for 55″) | C (≈ 43″ max) · M |
| LIV-03 | TV-ul nu stă în fața ferestrei. | TV not against or opposite a window. | screen wall ≠ window wall; window preferably at 90° | R | MCA | Y |
| LIV-04 | Trecerea nu taie zona de conversație. | Traffic does not cross the seating group. | door path (≥ 60) does not pass between sofa and table | W | MCA | C · M |
| LIV-05 | Un singur modul nu ajunge pentru living-ul principal. | One module is too small for the main living room. | main living: ≥ 2 modules (12.5 m²); legal check ≥ 18 m² → 3 | W | KB:living-rooms (≥ 16 m²); L114 (18 m²) | N · M |
| LIV-06 | Zonă de masă declarată. | A dining place exists in the home. | at least one table ≥ 80 × 60 in kitchen or living | R | L114 | Y |

## 6. Office

| ID | Regula (RO) | Rule (EN) | Check (cm) | Sev | Source | Fits 2.5 |
|---|---|---|---|---|---|---|
| OFF-01 | Blatul biroului are adâncime suficientă. | Desk deep enough. | ≥ 60 (comfort 80); width ≥ 120 | W | KB:home-office (80); CODE uses 60–70 | Y |
| OFF-02 | Spațiu pentru scaun. | Chair movement zone. | ≥ 80 behind desk edge (comfort 100) | B < 70, W 70–79 | KB:home-office (100); MCA | Y |
| OFF-03 | Lumina vine din lateral. | Window beside the screen. | window wall at 90° to screen; not behind screen or user | R | KB:home-office | Y |

## 7. Storage and utility

| ID | Regula (RO) | Rule (EN) | Check (cm) | Sev | Source | Fits 2.5 |
|---|---|---|---|---|---|---|
| STO-01 | Culoar între rafturi. | Aisle between shelving. | ≥ 60 (comfort 80) | B < 55, W 55–59 | MCA | Y |
| STO-02 | Spațiu de serviciu în fața echipamentelor. | Service space for equipment. | ≥ 60 front of washer / boiler / pump; panel: GEN-11 | W | KB:laundry-utility; MFR | Y |
| STO-03 | Locuința are depozitare minimă. | The home has minimum storage. | ≥ 2 m² per dwelling | W | L114; KB:laundry-utility | Y · whole-house check |

## 8. Hallway

| ID | Regula (RO) | Rule (EN) | Check (cm) | Sev | Source | Fits 2.5 |
|---|---|---|---|---|---|---|
| HAL-01 | Lățime liberă a holului. | Clear hallway width. | ≥ 90 absolute; ≥ 120 flagged as legal reference | B < 90, W 90–119 | KB:corridors (90 / 110); L114 (120); legal reading unverified | Y · M |
| HAL-02 | Loc la intrare. | Landing space inside the entrance. | free 120 × 120 inside the front door | R | MCA | Y |

## 9. Terrace

| ID | Regula (RO) | Rule (EN) | Check (cm) | Sev | Source | Fits 2.5 |
|---|---|---|---|---|---|---|
| TER-01 | Trecere liberă spre ușa casei. | Clear way to the house door. | ≥ 90 from each door to the open edge; swing free | B on swing, W on path | CODE (no door zone today); MCA | Y · M |
| TER-02 | Grătarul stă departe de pereți și uși. | Grill away from walls and doors. | ≥ 100 from combustible wall, door, window | W | MFR; MCA | C · M |
| TER-03 | Terasă înălțată cu balustradă. | Raised terrace needs a guard. | drop > 50 → guard ≥ 100 | W | MCA, legal value not checked | Y |

**Total: 60 rules** (GEN 15, BED 8, KIT 11, BTH 9, LIV 6, OFF 3, STO 3, HAL 2, TER 3). The first coding batch is in §12.

## 10. What changes when a room spans 2+ modules

Build the room as one polygon (modules joined by `open` sides), then:

1. Run all checks on the joined polygon, not per module. Items may cross the module line.
2. No wall-backed item on an open side (GEN-13).
3. Upgrade: BED-03 and BED-04 `R → W`; GEN-06 `R → W`; KIT-04 minimum 90; KIT-05 `R → W`; KIT-02 enforced both ways (a long triangle is now possible).
4. Per-room totals: GEN-09 (daylight), BED-07 (two people), LIV-05.
5. New layouts become possible: centred double bed, kitchen island (aisle ≥ 100 on all working sides), separate dining zone. Single-module presets should not just be tiled.
6. Every door on every outer side gets its own GEN-03/04/05 check. `DOOR_ZONE` as one constant is not enough.

## 11. Tiny-house patterns (proposals, typical dimensions in cm)

| ID | Pattern | Typical dimensions | Fit in 250 × 250 × 270 | Rules to add |
|---|---|---|---|---|
| TH-01 | Raised bed on drawers (pat înălțat cu sertare) | platform 45–90 high; drawers 40–60 deep, 20–30 high; mattress 15–20 | Yes. Platform ≤ 160 keeps 90 sit-up room with a 20 mattress | drawer front clearance = depth + 40 (GEN-15); BED-08; step if platform > 70 |
| TH-02 | Bed wall-to-wall / alcove (pat din perete în perete) | 200 mattress + 40–50 ledge or shelf = 240–250 | Yes, lengthwise exactly fills one side | BED-03 waived (declare alcove); BED-02 still applies; make-up access |
| TH-03 | Headboard storage (tăblie cu rafturi) | 20–35 deep, 90–120 high | Yes with 200 bed (max 50) | serves as bedside surface; reduces foot space |
| TH-04 | Loft bed (pat la mansardă) | sit-up ≥ 90; IRC-AQ loft: area ≥ 3.25 m², side ≥ 152; guard ≥ 91 or half the loft height | **Not with standing room below**: 190 under + 10 deck + 20 mattress + 90 = 310 > 270. Only over storage, desk (seated) or wardrobe | block "standing under" in one module; guard and ladder required |
| TH-05 | Storage stairs (scară-depozit) | IRC-AQ: riser 18–30, tread ≥ 18 (formula-linked), width ≥ 51, headroom ≥ 188; drawers/cubes 40–60 deep. Much steeper than RO/EU house stairs (rise 17–19, going 26–29) | Yes, along one wall | US-only values; needs architect answer before offering |
| TH-06 | Fold-down table (masă rabatabilă) | depth 60 open / 15 folded, height 75, width 60–80 | Yes | check the open position for GEN-03/05; folded position for aisles |
| TH-07 | Wall bed (pat rabatabil) | closed depth 33–55; open reach about 205–235 | Yes if open reach ≤ 245 | two states: both must pass GEN-01/02/03; solid wall + anchoring |
| TH-08 | Bench with storage (banchetă-ladă) | seat 45 high, 45–55 deep | Yes | lid opening needs free height 100 |

Data-model note: TH-06 and TH-07 need an item with two footprints (`open` / `folded`).

## 12. First batch to code (block level, fits 2.5 m, data already in the model)

1. Already enforced by tests, move into data: **GEN-01, GEN-02, GEN-03**.
2. New, geometry only: **GEN-04, GEN-05, BED-02, BED-05, KIT-01, BTH-01, BTH-04, OFF-02**.
3. New, needs wall types per side: **GEN-07, GEN-13**.
4. Later, needs data the model does not have: GEN-11, GEN-12, BTH-05, BTH-06, KIT-06, KIT-09 (panel, appliance and socket positions, product clearances).

Suggested rule shape (data, not code): `id, rooms[], severity, severityMultiModule?, check { type, params in cm }, appliesTo { itemTags[] }, text { ro, en, nl }, source, status: draft|reviewed`. Checks reduce to about six types: `inside`, `overlap`, `clearZone` (relative to an item side or opening), `path` (grid flood fill), `wallType`, `distance`. Items need tags (`bed`, `wardrobe`, `toilet`, `hob`, …) and a declared front / head side; today the code relies on labels and `facing`. NL texts are not written here (design principle: RO + EN + NL from day 1).

## 13. Not verified

- **No book was opened.** Neufert numbers come from our library articles, which cite Neufert without chapter or page. Chapter references are therefore missing.
- NKBA: official PDF returned 403; numbers are search summaries; the 91 cm prep counter is from memory.
- I7-2011 zone conditions, L114 current consolidated text and whether its minimums (18 m² living, corridor 120, height 255) bind a private modular house under CATUC 169/2026: ask the partner architect.
- Not found: NP 057-02 values, radiator clearance, RO electrical panel working space, terrace guard height, hood heights.
- US-only values: IRC-AQ, NEC.
- The current 24 presets were **not** run against these rules. Expect failures (for example `bathroom/*` clearances and `living/dining` chair space).

## 14. Library errors noticed (follow-up, not fixed here)

- `room-dimensions.md` cites "RO P100" for room widths; P100 is the seismic design code.
- Several articles say "~7 m² usable"; code says 6.25 m².
- `ceiling-heights.md` gives 2.50 as the RO minimum; L114 Annex 1 text says 2.55.
- `kitchens.md` (1.20 m between counters) and `clearances.md` (≥ 900 aisle) disagree.
- `parking-garages.md` calls one 3 × 3 module a minimum single garage, while its own table gives 3.00 × 6.00.

## Sources (web, read 2026-11-30 through search summaries unless noted)

- Law 114/1996 Annex 1 (page fetched): https://legeaz.net/legea-114-1996-locuintei/anexa-nr-1
- NKBA kitchen guidelines (search only): https://kb.nkba.org/uploads/2022/05/Kitchen-Planning-Guidelines.pdf
- NKBA bathroom summaries: https://supplyht.com/articles/92491-nkba-placement-of-bath-fixtures · https://www.hunker.com/13725105/what-are-the-nkba-guidelines-for-bathrooms/
- I7-2011: https://legislatie.just.ro/Public/DetaliiDocumentAfis/287132 · https://electricalc.ro/instalatii-electrice-in-bai
- IRC tiny-house appendix: https://seattle.gov/documents/departments/sdci/codes/seattleresidentialcode/2018srcappendixq.pdf · https://iccsafe.org/building-safety-journal//the-international-residential-code-has-a-big-vision-for-tiny-houses
- NEC 110.26: https://iaeimagazine.org/issue/july-august-2020/working-space-requirements-for-electrical-panelboards/
- Bed clearances: https://umebluje.pl/gb/blog/how-much-space-should-you-leave-around-a-bed-minimum-clearance-in-the-bedroom.html
- Loft headroom: https://home.lazada.com.ph/adult-loft-beds-for-small-rooms-dimensions-weight-capacity-and-space-planning-ph/
- Fold-down table (product): https://www.ikea.com/de/en/p/norberg-wall-mounted-drop-leaf-table-white-30180504
- Wall bed sizes: https://amerisleep.com/blog/murphy-bed-sizes-and-dimensions-guide/
- Stove clearances (product-specific): https://woodheat.org/clearances
- Hob near window (forum): https://forums.diydoctor.org.uk/post57112.html
