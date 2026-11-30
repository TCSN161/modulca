# R7: Wall, floor and roof build-ups for ModulCA modules (5 tiers)

**Written:** 30 Nov 2026, session 2.14 · **Status:** first broad pass, **not checked by an engineer**. Floor and roof are assumptions until Costin's ArchiCAD models arrive. No prices or partner names here (repo is public).
**Marks:** ✅ seen in source · 🟡 estimate / secondary source · ❓ unverified.

## 0. Module frame (Costin, 30 Nov)

- Module 3 × 3 m exterior. Thickest wall 30 cm = **10 cm inner layers | 10 cm timber frame | 10 cm outer layers**.
- Frame cavity takes insulation and services. Inner and outer layers can be **prefab panels fixed onto the frame**.
- **Code flag:** `src/features/design/components/technical/drawingConstants.ts:3` has `WALL_THICKNESS = 0.25` (interior 2.50 m). Costin's wall is 0.30 m (interior 2.40 m, as CLAUDE.md says). Not changed here.

**Main design proposal: one frame, panels per tier.** Put the airtight layer (OSB, taped joints) on the inner face of the frame and the wind/weather barrier on its outer face, both done in the factory. The inner and outer panels then carry no airtightness duty, so a module can move up a tier later (T2 → T4) by changing panels. If panels carry the airtight layer instead, the joints between panels become the weak point.

## 1. Tier ladder

| Tier | Use | Wall U (W/m²K) | Fits 30 cm? |
|---|---|---|---|
| T1 Summer | gazebo, shed, summer kitchen, carport | ≈ 1.6 (no insulation) | yes, about 18–20 cm |
| T2 Seasonal | workshop, storage, technical room, garage, garden office (spring to autumn) | ≈ 0.34 | yes, about 20 cm |
| T3 All-year | garden office, gym, bathroom, sauna shell, commercial | ≈ 0.23 | yes, about 28 cm |
| T4 nZEB level | all-year rooms, guest/office use, commercial | ≈ 0.18 | yes, 30 cm |
| T5 Near-passive + add-ons | showcase; PV, solar thermal, heat pump, MVHR, smart home | ≈ 0.14 | only with PIR outside; with wood fibre about 36 cm |

## 2. Calculation basis

- U = 1 / ΣR, using a parallel-path average: timber fraction 15 % in the frame, 10 % in service battens, 12 % in floor joists. Rsi/Rse 0.13/0.13 for a wall with ventilated cladding (cladding ignored), 0.17/0.17 for a ventilated floor underside, and 0.10/0.04 for a warm roof (ISO 6946 values 🟡).
- λ (W/mK, design 🟡): mineral wool 0.035–0.037 · wood fibre board 0.040–0.048 · PIR 0.022 · softwood/OSB 0.13 · gypsum fibre 0.32 · gypsum board 0.25 · still air layer R ≈ 0.18.
- Parallel-path is optimistic. **Add 10–15 %** for screws, corners and plates until a proper ISO 6946 / thermal-bridge check is done.

## 3. Walls (inside → outside)

**T1 Summer** — 18 mm boards or OSB (inner face) · 100 mm frame, empty or partly open · breather membrane (optional) · 24–30 mm battens (ventilated gap) · 20 mm cladding. U ≈ 1.6. No vapour control needed: the building is unheated and ventilated.

**T2 Seasonal** — 12.5 mm gypsum board or wood boards · 15 mm OSB/3 (taped, airtight) · 100 mm frame + mineral wool 0.037 · 16 mm wood fibre sheathing or a membrane · 24 mm battens · 20 mm cladding. U ≈ 0.34 (R ≈ 3.5).

**T3 All-year** — 12.5 mm gypsum fibre · 40 mm service cavity (empty) · 15 mm OSB (airtight) · 100 mm frame + mineral wool 0.035 · 60 mm wood fibre board (rendered or under cladding) · 24 mm battens · 20 mm cladding. U ≈ 0.23. Total about 28 cm.

**T4 nZEB** — 15 mm gypsum fibre · 60 mm service cavity **filled** with mineral wool · 15 mm OSB · 100 mm frame + mineral wool · 60 mm wood fibre · battens + cladding. U ≈ 0.18 (≈ 0.20 with margin). Total 30 cm.

**T5 Near-passive** — as T4, but outside either (a) 60 mm PIR 0.022: U ≈ 0.14, stays at 30 cm, but less vapour-open and less eco-friendly; or (b) 120 mm wood fibre: U ≈ 0.14, total about 36 cm, **over the 30 cm budget**. PHI also needs airtightness n50 ≤ 0.6 h⁻¹ and MVHR (§6).

## 4. Floor (assumption: raised timber cassette on screw piles or pads, no slab)

Joists span about 2.4–2.7 m, depth to be set by an engineer (160–240 mm 🟡).

| Tier | Build-up (top → bottom) | U |
|---|---|---|
| T1 | 28 mm decking/boards on joists, open underside with insect/rodent mesh | ≈ 1.8 |
| T2 | 22 mm OSB/floorboards · 160 joists + mineral wool · 16 mm wood fibre or cement-bonded board + mesh | ≈ 0.23 |
| T3 | 22 mm · 200 joists + mineral wool · 16 mm board | ≈ 0.18 |
| T4 | 22 mm · 200 joists + mineral wool · 60 mm wood fibre | ≈ 0.15 |
| T5 | 22 mm · 240 I-joists + insulation · 100 mm wood fibre | ≈ 0.11 |

Finishes (vinyl, parquet, tiles on a screed board for a bathroom) come on top. A gym needs a rubber layer for impact.

## 5. Roof (assumption: flat roof, 1.5–2 % fall)

| Tier | Build-up (inside → outside) | U |
|---|---|---|
| T1 | 22 mm boards on joists · bitumen or EPDM membrane, or metal sheet | ≈ 3.2 |
| T2 | ventilated **cold roof**: lining · vapour retarder · 160 joists + mineral wool · ≥ 50 mm vented gap · deck · membrane | ≈ 0.26 |
| T3 | **warm roof**: joists (empty) · 22 mm deck · vapour control · 100 mm PIR, tapered · EPDM/TPO | ≈ 0.21 |
| T4 | warm roof with 140 mm PIR (or about 200 mm mineral wool) | ≈ 0.15 |
| T5 | hybrid: 160 mm insulated joists + deck + 140 mm PIR | ≈ 0.09 |

A warm roof (all insulation above the deck) is the safe choice for flat timber roofs. Filling the joists under a closed deck needs a hygrothermal check (WUFI or EN 15026) and a variable vapour retarder.

**Low ≤ 2.5 m variant** (rural no-formalities route, CATUC art. 299; see R3): 2.50 − about 0.15 clearance − about 0.25 floor − 0.15…0.35 roof leaves **about 1.75–1.95 m clear inside**. That only suits T1/T2 and non-habitable uses (shed, gazebo, storage, technical room). Thin T1 roofs and a ground-hugging floor help, but even then a T3+ room cannot reach a normal ceiling height.

## 6. Moisture, airtightness, ventilation

- Rule: the inside layer must be **5–10× tighter to vapour than the outside** (sd values 🟡). OSB/3 15 mm (sd about 2–4 m) inside with wood fibre (sd < 0.2 m) outside works; PIR outside (T5a) is vapour-tight, so use a variable retarder inside and get a hygrothermal check.
- Ventilated cladding gap of 20–30 mm at every tier; insect mesh top and bottom.
- T4/T5: airtightness test (blower door). PHI target n50 ≤ 0.6 h⁻¹ ✅. At 9 m², a small room needs mechanical ventilation (a single-room heat-recovery unit) to avoid condensation.
- Bathroom: waterproofing under the tiles, cement or gypsum-fibre boards, an extract fan.

## 7. Fire

- Reaction classes (EN 13501-1): solid wood panelling ≥ 390 kg/m³, ≥ 12 mm, no gap or an open gap behind → **D-s2,d0** ✅ (Delegated Reg. (EU) 2024/1399, which lists this panelling). Mineral wool A1/A2 🟡 · gypsum board/fibre A2-s1,d0 🟡 · wood fibre and EPS typically E 🟡 · PIR depends on the facer (from B to E) 🟡.
- Romanian fire code P118 was revised in 2024/2025 (sources disagree on its designation and date) ❓. Check its distance and spread rules for annexes and façades.
- **Sauna:** aluminium-foil vapour barrier, 20–25 mm ventilated gap, low-density lining (aspen, alder, thermo-treated spruce), **mineral wool only** (no PIR/EPS behind the heater), heater clearances as the manufacturer states. A wood-fired sauna stove or a stove in a garden office needs a chimney certified for it, a non-combustible floor plate and wall shields, and a check of distances to the house and the property line ❓.

## 8. Acoustics

A single lightweight timber wall gives about Rw 35–45 dB 🟡. To do better, add mass (two boards) and decouple (resilient battens in the service cavity). Rain noise on metal roofs is loud; EPDM over a deck is quieter. Gym: impact layer on the floor. Romanian acoustic norm C125 ❓.

## 9. Prefab panels, weight, transport

- Panels: (1) frame with OSB and membrane (structural core); (2) outer "climate" panel (insulation board + battens + cladding); (3) inner "service" panel (battens, insulation, lining, wiring). Sizes of about 1.2 × 2.7 m fit two people and a van.
- Weight 🟡: wall about 25 (T1) to 55 (T5) kg/m²; floor 40–70; roof 40–80. A whole T3 module about 2.5–3.5 t without furniture.
- Transport: a 3.0 m wide module is over the **2.55 m EU/RO road width limit** (Dir. 96/53/EC 🟡), so it needs an oversize permit and escort. Flat panels go on a normal truck. On a low-loader, total height about 3.6–4.0 m is close to the 4.0 m limit.

## 10. Rules checked

| Rule | Value | Mark |
|---|---|---|
| Mc 001-2022 Table 2.4, new residential nZEB | walls R'min 4.00 → U' 0.25; flat roof 6.67 → 0.15 (recommended, not mandatory) | 🟡 [cpeproiect](https://www.cpeproiect.ro/rezistente-termice-minime-mc-001-2022/), [Rockwool nZEB](https://www.rockwool.com/contentassets/cdeb190c2df145a18e51b1e392fec46a/prezentare-solutii-de-proiectare-verificate-pentru-cladiri-nzeb_rockwool.pdf) |
| Mc 001-2022 Table 2.7, non-residential nZEB | walls R' 3.00 → U' 0.33 | 🟡 same |
| nZEB in Romania | binding part = primary energy + CO₂ limits + **≥ 30 % renewables** (Law 372/2005, Mc 001-2022 Table 2.10a) | 🟡 |
| Law 372/2005 exemption for stand-alone buildings < 50 m² | if it applies, annexes under 20 m² have no legal energy minimum, and T3–T5 become a comfort choice | ❓ **check the law text** |
| C107 climate zones | 5 zones; zone II = −15 °C; I −12 / III −18 / IV −21 / V −25 | 🟡. KB `src/knowledge/06-regulations/RO/thermal-c107.md` wrongly lists 3 zones (follow-up) |
| PHI Passive House | heating ≤ 15 kWh/m²a or load ≤ 10 W/m²; n50 ≤ 0.6 h⁻¹ | ✅ [PHI criteria](https://passiv.de/downloads/03_building_certification_criteria_archive_2015_08_res_en.pdf); PER ≤ 60 🟡; opaque U ≈ 0.15 is a rule of thumb ❓ |
| Wood panelling fire class | D-s2,d0 (with conditions) | ✅ [EUR-Lex 2024/1399](https://eur-lex.europa.eu/eli/reg_del/2024/1399/oj) |
| P118 fire code revision | 2024/2025 | ❓ [Rockwool news](https://www.rockwool.com/ro/despre-noi/stiri/rockwool-saluta-noile-modificari-legislative-privind-siguranta-la-incendiu-introduse-prin-normativul-p118/) |

## 11. Annex functions → tier

Gazebo, carport T1 · summer kitchen T1–T2 · shed/workshop T1–T2 (T3 if heated) · technical room T2–T3 · garage T1–T2 · garden office T3–T4 · private gym T3 · bathroom T3 (frost-free all year) · sauna T3 shell + sauna lining · commercial T3–T4 (non-residential rules).

## 12. Open questions for Costin

1. Wood species, strength class and stud section/spacing (for example 45 or 60 × 100 mm at 62.5 cm)?
2. Floor and roof thickness: is the floor raised on piles? What fall and drainage does the flat roof have?
3. Transport: a whole volumetric module (needs an oversize permit) or flat panels assembled on site?
4. Target climate zones (I–V) and snow zones?
5. Is a wall over 30 cm acceptable for T5, or should T5 use PIR?
6. Should the frame carry the airtight layer (so panels can be upgraded later), as proposed in §0?

**Check in the ArchiCAD files** (`modulca-private/1-inputuri/06-archicad`, empty today): composite/profile layer list and thickness per wall/floor/roof · frame section and spacing · total height from ground (for the 2.5 m route) · panel joint positions · window sizes and positions (for openings and heat loss) · corner and base details (thermal bridges) · services zone.
