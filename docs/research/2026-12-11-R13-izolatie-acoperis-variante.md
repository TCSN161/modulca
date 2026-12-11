# R13 — Izolația acoperișului: variante și efectul asupra înălțimii (decizia B2)

**Sesiune 2.21 · 11 dec 2026 · pentru Costin și inginerul de structuri.** Doar cercetare, fără cod. Nimic de aici nu este verificat de inginer sau arhitect: toate valorile sunt **orientative, de confirmat**.

Legendă: ✅ citit pe sursă · 🟡 doar din rezumat de căutare · ❓ presupunere / de confirmat.

> **Despre U.** Anexele sub 50 m² sunt scutite de cerințele minime Mc 001 (Legea 372/2005 art. 8). Valorile U de mai jos sunt **de confort și de energie**, nu o cerință legală.

---

## 0. Pe scurt

- Acoperișul de azi: EPDM 1,14 · PIR 60 + barieră de vapori · OSB 18 · grinzi 80×120 (gol neventilat) = **199 mm**, **U ≈ 0,31**. Modulul jos are exact 2,50 m (0,15 + 0,25 + 1,90 + 0,199): **nu are rezervă**.
- „15–20 cm de izolație” în vată (λ 0,035) înseamnă R ≈ 4,3–5,7. Același R se obține cu **PIR 100–120 mm** (λ 0,022). Deci arhitectul vizează în fond **U ≈ 0,17–0,20**, iar PIR de 10–12 cm ajunge, cu 4–6 cm în plus față de azi.
- **Fiecare mm de acoperiș în plus se scade din înălțimea liberă** (sau din podea) la modulul jos. **Modulul jos îngropat** are cea mai mare toleranță: pierde 4–6 cm dintr-un liber de 2,20 m.
- Singura variantă care aduce U ≈ 0,19 **fără nicio grosime în plus** (vată în golul de 120 + PIR 60) are **risc de condens** și nu se poate alege fără calcul higrotermic. Rămâne întrebare pentru inginer.

---

## 1. Ipoteze comune ale calculului

Metodă: EN ISO 6946 simplificat, la fel ca în R10 §8, **fără punți termice** (coloana „× 1,15” = marjă pentru șuruburi, colțuri, ancore).

| Element | Valoare | Notă |
|---|---|---|
| Rsi / Rse | 0,10 / 0,04 m²K/W | acoperiș cald, flux ascendent (R10) |
| Rse la acoperiș ventilat | 0,10 | stratul de deasupra golului ventilat nu se numără |
| λ PIR | 0,022 W/mK 🟡 | Kingspan TR26, Bauder PIR FA-TE (R10) |
| λ vată minerală | 0,035 🟡 | |
| λ fibră de lemn (saltea) | 0,038 🟡 | fișe STEICO: 0,036–0,048 după produs |
| λ lemn / OSB | 0,13 🟡 | |
| Fracție de lemn în strat cu grinzi | 16 % | 80×120 la ≈ 50 cm axial ❓ (R10) |
| Gol neventilat 120 mm, flux ascendent | R ≈ 0,16 | EN ISO 6946 (valoare de tabel, 🟡) |
| OSB 18 | R = 0,018 / 0,13 = 0,138 | |
| EPDM 1,14 mm | R neglijabil, dar **sd ≈ 114 m** ✅ (fișa RubberGard, R10) | |

Strat cu grinzi și vată: media dintre limita de sus (căi paralele) și limita de jos (λ echivalent).
Exemplu, stratul 120 mm cu vată: sus R = 1 / (0,16 / 0,923 + 0,84 / 3,43) = 2,39 · jos R = 0,12 / (0,16·0,13 + 0,84·0,035) = 2,39 · **R ≈ 2,39**; U = 1 / (0,10 + 2,39 + 0,138 + 2,73 + 0,04) = **0,185** (varianta E1 de mai jos).

Calculul de bază (azi): 0,10 + 0,184 (grinzi 120 + gol) + 0,138 + 2,727 (PIR 60 = 0,06 / 0,022) + 0,04 = 3,19 → **U = 0,31** (× 1,15 = 0,36).

Aceeași formulă pentru PIR 100: R_PIR = 4,545 → R total 5,01 → **U = 0,20**. PIR 120: R_PIR = 5,455 → 5,92 → **U = 0,17**.

---

## 2. Variantele

Grosimi de la interior spre exterior. „Total” include EPDM 1,14. Cost: clasă relativă (fără prețuri). Toate sunt **fără pantă** în grosime: panta (≥ 1:80 ≈ 35 mm pe 2,75 m) trebuie făcută din structură, vezi întrebările din §6.

### V0 — referință, acoperișul de azi

Grinzi 80×120 (gol neventilat, gol) · OSB 18 · barieră de vapori · PIR 60 · EPDM. **Total 199 mm. U 0,31 (0,36 cu marjă).** Cost: mic. *Nu atinge ținta.*

### A — PIR 100 (acoperiș cald)

Grinzi 120 (gol) · OSB 18 · barieră de vapori pe platelaj · **PIR 100** · EPDM.
**Total 239 mm (+40). U ≈ 0,20 (0,23).** Cost: **mediu**.
Condens: sigur în calcul simplu (§4). Cea mai apropiată de ce deja descrie R10 §6.

### B — PIR 120 (acoperiș cald)

Ca A, cu **PIR 120**. **Total 259 mm (+60). U ≈ 0,17 (0,19).** Cost: **mediu spre mare**.
Este echivalentul a ≈ 15 cm de vată. Condens: sigur.

### C — vată minerală între grinzi mai înalte (acoperiș rece)

Sub-variante:

- **C1 — neventilat, vată 200 în grinzi 80×200:** grinzi 200 cu vată plină · barieră de vapori la tavan · OSB 18 · EPDM. **Total 219 mm (+20). U ≈ 0,24 (0,27).** Cost: **mic**. **Risc mare de condens**: OSB-ul rece sub un EPDM închis la vapori, fără uscare (§4). **Nu recomandată.**
- **C2 — ventilat, vată 200 + 50 mm gol de aer, grinzi 80×250:** barieră de vapori la tavan · vată 200 · gol ventilat 50 · OSB 18 · EPDM. **Total 269 mm (+70). U ≈ 0,24 (0,27).** Cost: **mic spre mediu** (lemn mai mult, vată ieftină). Ventilația unui acoperiș plat de 3 m cu grile pe două laturi este slabă; ghidurile britanice nu mai recomandă acoperișul rece plat (§4).
- Cu vată de **150** în grinzi 200 (50 mm gol ventilat): U ≈ 0,31, adică **nu mai e mai bun decât azi**; nu merită.

Avantaj ascuns la C: grinzile de 200–250 sunt mai rigide pentru zăpadă. Dar adâncimea este exact ce ne lipsește la modulul jos.

### D — fibră de lemn

STEICO publică pentru acoperiș plat o alcătuire **ventilată**: membrană deschisă la vapori peste fibra de lemn, **gol ventilat 80 mm**, OSB / placaj, apoi EPDM ([STEICO, acoperișuri](https://www.steico.com/eur/solutions/new-construction/roof-construction) 🟡).
Alcătuire: tavan · salteaua STEICOflex 200 între grinzi 200 (λ 0,038) · membrană deschisă la vapori · gol ventilat 80 · OSB 18 · EPDM.
**Total ≈ 300 mm (+100). U ≈ 0,25 (0,29).** Cost: **mare**. Fibra de lemn imediat sub un EPDM închis la vapori nu a putut fi confirmată în nicio fișă STEICO ❓. **Doar pentru modulul mediu / înalt**, mai ales cu acoperiș într-o pantă sau tablă.

### E — hibrid: vată între grinzi + PIR deasupra

- **E1 — vată în golul existent:** vată 120 între grinzile 80×120 · OSB 18 · PIR 60 · EPDM. **Total 199 mm (+0). U ≈ 0,19 (0,21).** Cost: **mediu**. Aceeași grosime ca azi.
- **E2 — vată 120 + PIR 80:** **Total 219 mm (+20). U ≈ 0,16 (0,18).**
- **E3 — grinzi 160 cu vată + PIR 60:** **Total 239 mm (+40). U ≈ 0,16 (0,19).**

E1 este singura variantă care atinge U ≈ 0,19 **fără să ia nimic din înălțime**. Problema: jumătate din rezistența termică (47 %) este **sub** platelaj, ceea ce depășește „regula treimii” (§4). La −15 °C exterior temperatura la partea de sus a OSB-ului iese ≈ 3 °C (E1) față de ≈ 10 °C punct de rouă (20 °C, 50 % UR). Fără calcul higrotermic (EN ISO 13788 / EN 15026) nu se poate alege.

### Rezumat

| Var. | Alcătuire | Total mm | Δ față de azi | U | U × 1,15 | Cost | Condens |
|---|---|---|---|---|---|---|---|
| V0 | PIR 60 (azi) | 199 | 0 | 0,31 | 0,36 | mic | ✔ |
| **A** | **PIR 100** | **239** | **+40** | **0,20** | **0,23** | mediu | ✔ |
| **B** | **PIR 120** | **259** | **+60** | **0,17** | **0,19** | mediu–mare | ✔ |
| C1 | vată 200, rece neventilat | 219 | +20 | 0,24 | 0,27 | mic | ✘ risc mare |
| C2 | vată 200, rece ventilat, grinzi 250 | 269 | +70 | 0,24 | 0,27 | mic–mediu | ⚠ ventilație slabă |
| D | fibră de lemn 200, ventilat 80 | ≈ 300 | +100 | 0,25 | 0,29 | mare | ⚠ |
| E1 | vată 120 + PIR 60 | 199 | 0 | 0,19 | 0,21 | mediu | ⚠ de calculat |
| E2 | vată 120 + PIR 80 | 219 | +20 | 0,16 | 0,18 | mediu | ⚠ de calculat |

---

## 3. Efectul asupra înălțimii

Formula din `moduleHeight.ts`: total = bază + casetă 0,25 + liber + acoperiș. Azi `FLAT_ROOF_M = 0,20` este **o singură constantă** pentru toate variantele; testul o leagă de suma straturilor.

### 3.1 Modul jos (bază +0,15, casetă 0,25, liber 1,90; limită P2 2,50 m)

| Var. | Total dacă nu schimbăm nimic | Încape? | Liber dacă ținem 2,50 | Cu podea 25 → 20 cm |
|---|---|---|---|---|
| V0 | 2,50 | da (la limită) | 1,90 | 2,45 |
| A | 2,54 | **nu** | **1,86** (−4 cm) | 2,49 ✔ cu liber 1,90 |
| B | 2,56 | **nu** | **1,84** (−6 cm) | 2,51 ✘ cu liber 1,90 · liber 1,89 |
| C1 | 2,52 | nu | 1,88 | 2,47 ✔ |
| C2 | 2,57 | nu | 1,83 | 2,52 ✘ · liber 1,88 |
| D | 2,60 | nu | 1,80 | 2,55 ✘ |
| E1 | 2,50 | da | 1,90 | 2,45 |
| E2 | 2,52 | nu | 1,88 | 2,47 ✔ |

Ce se poate micșora ca să recuperăm:
- **Podea 25 → 20 cm (−5 cm):** pierde izolație la podea. R10 dă podea 200 + DHF 15 = U 0,20, grinzi 160 + DHF 15 = U 0,24. Cu 20 cm total am avea grinzi ≈ 150 și U ≈ 0,25–0,27 ❓. Se mută problema din tavan în podea.
- **Spațiul sub modul 0,15 → 0,10 m (−5 cm):** nu știm dacă ventilația de sub casetă și accesul la tălpi permit asta ❓ (R11).
- **Ștergem tavanul finisat:** deja nu există la modulul jos (R10 §6).
- **Grinzi mai joase:** 80×100 în loc de 80×120 (−2 cm) este decizia structurii, nu a izolației; depinde de zăpadă (R10 §10 pct. 2).

Atenție la **atic și pantă**: R10 §6 presupune că 2,50 m se măsoară la punctul cel mai înalt, atic inclus. Panta 1:80 adaugă ≈ 3,5 cm pe 2,75 m și un atic de jur împrejur (D.20) cu 10–15 cm peste hidroizolație **nu încape deloc** în 2,50 m cu nicio variantă de mai sus. Cifrele din tabel sunt la **cel mai gros punct al straturilor**, fără atic și fără pantă; ambele rămân deschise.

### 3.2 Modul jos îngropat (bază −0,15, casetă 0,25, liber 2,20)

Același 2,50 m = −0,15 + 0,25 + 2,20 + 0,20. Fiecare mm în plus la acoperiș scade liberul:

| Var. | Acoperiș mm | Liber la 2,50 | Observație |
|---|---|---|---|
| A | 239 | **2,16** | nicio problemă |
| B | 259 | **2,14** | nicio problemă |
| C2 | 269 | 2,13 | |
| D | ≈ 300 | 2,10 | liber rezonabil, dar ușa de 2,00 m rămâne cu 10 cm pentru buiandrug ❓ |
| E2 | 219 | 2,18 | |

Alternativă: adâncim cuva cu încă 5–6 cm (−0,20 m) și păstrăm 2,20, dar R11 limitează adâncimea și drenajul ❓.

### 3.3 Modul mediu (3,00 m) și înalt (3,30 m)

Aici **nu există limita de 2,50** (P3 sau autorizație). Sunt două opțiuni; alegerea e a lui Costin:

| Var. | Mediu: total dacă liberul rămâne 2,40 | Mediu: liber dacă totalul rămâne 3,00 | Înalt: total dacă liberul rămâne 2,70 | Înalt: liber dacă totalul rămâne 3,30 |
|---|---|---|---|---|
| A | 3,04 | 2,36 | 3,34 | 2,66 |
| B | **3,06** | **2,34** | **3,36** | **2,64** |
| C2 | 3,07 | 2,33 | 3,37 | 2,63 |
| D | 3,10 | 2,30 | 3,40 | 2,60 |

Dacă păstrăm totalurile 3,00 / 3,30 pentru transport sau uniformitate, pierdem 4–6 cm din liber, iar tavanul de 2,34 m este încă normal pentru o cameră de grădină. Limita de transport (înălțime pe platformă) nu a fost verificată aici ❓.

Modificarea în cod (când se decide): `FLAT_ROOF_M` ar trebui să devină **per variantă** (roof 0,24–0,26 la mediu / înalt; roof 0,24 la jos), iar `tierBuildUps.ts` și testul care le leagă trebuie actualizate. Nu s-a atins cod în această sesiune.

---

## 4. Condens și alcătuire: note

### 4.1 Acoperiș cald cu PIR (A, B): de ce e sigur

Dacă bariera de vapori e pe platelaj (sub PIR) și tot izolantul e deasupra ei, platelajul rămâne în zona caldă. La −15 °C exterior și 20 °C interior, temperatura la bariera de vapori iese ≈ **15 °C la PIR 60, 17 °C la PIR 100, 17,5 °C la PIR 120**, peste punctul de rouă de ≈ 10 °C (50 % UR) sau ≈ 12 °C (60 % UR). Calcul simplificat, în regim staționar, fără aer cald care iese prin scurgeri ❓. La **baie sau saună** UR e mai mare și bariera de vapori trebuie reevaluată (C.14).

### 4.2 Hibrid (E): „regula treimii”

Pentru izolație împărțită între sub și peste platelaj, o notă la BS 5250 spune că, de regulă, nu mai mult de **o treime** din rezistența termică totală se află sub platelaj, altfel este nevoie de calcul de condens ([Designing Buildings, Hybrid flat roofs](https://www.designingbuildings.co.uk/wiki/Hybrid_flat_roofs) 🟡; același principiu, „ratio rule”, la [Green Building Advisor](https://greenbuildingadvisor.com/article/the-ratio-rule-for-hybrid-roof-insulation) 🟡). Scopul: platelajul să rămână destul de cald iarna.

| Var. | Parte sub platelaj (după R) | Temp. sus pe OSB la −15 °C / −21 °C |
|---|---|---|
| E1 vată 120 + PIR 60 | 47 % | 2,9 °C / 0 °C |
| E2 vată 120 + PIR 80 | 40 % | 5,4 °C / 2,9 °C |
| E3 vată 160 + PIR 60 | 54 % | 0,6 °C / −2,7 °C |

Toate sunt **sub 10 °C** și depășesc o treime, deci sunt în zona „fără calcul nu se montează”. Pentru a respecta regula ar trebui vată ≤ 60 mm sub PIR 120: nu mai are sens termic. Dacă inginerul face calculul și bariera de vapori e continuă și etanșă la tavan, E1 sau E2 pot fi o soluție **fără grosime în plus**, dar cu risc de umezeală prinsă (OSB și vată între o barieră la tavan și un PIR + EPDM închise la vapori, sd EPDM ≈ 114 m ✅). Nicio fișă consultată nu aprobă acest caz pentru EPDM ❓.

### 4.3 Acoperiș rece (C, D)

- BS 5250 și BS 6229 mai permit acoperișul rece plat, dar doar cu **gol ventilat ≥ 50 mm** și ventilație încrucișată; ventilația este considerată eficientă doar pe deschideri până la ≈ 5 m, cu guri pe două laturi, iar abordarea „nu se mai recomandă” pentru că bariera de aer și vapori de sub izolație este greu de ținut în practică ([IKO, rezumat BS 5250:2021](https://ikogroup.co.uk/wp-content/uploads/2024/02/IKO-Technical-Guidance-Summary-of-Changes-to-BS5250-Management-of-Moisture-in-Buildings-SEPT-2021.pdf) 🟡; [GreenSpec](https://greenspec.co.uk/building-design/timber-flat-roof-insulation/) 🟡).
- Kingspan cere, la acoperiș rece, **minim 50 mm gol de aer** peste izolație ([Kingspan, flat roof constructions](https://www.insulation.kingspan.com/gb/en/knowledge-articles/flat-roof-constructions) 🟡).
- **Risc specific modulului mic:** 3 × 3 m cu acoperiș cu o pantă mică: aer prea puțin și deschideri scurte, grilele de la streașină pot fi acoperite de atic, frunze, zăpadă; un singur loc de intrare a vaporilor (spărtură în bariera de la tavan, prize, spoturi) este suficient.
- Rockwool, în fișa pentru acoperiș cu căpriori și placă (RockFall), cere **izolație pe toată adâncimea grinzii, bariera de vapori continuă și etanșă la tavan** și confirmarea cu producătorul membranei ([Rockwool RockFall](https://www.rockwool.com/syssiteassets/rw-uk/downloads/datasheets/rockfall-datasheet-oct-22.pdf) 🟡). Ghidul britanic Wales spune că la plat cu izolație între grinzi **ventilația e obligatorie** ([gov.wales](https://www.gov.wales/building-regulations-roof/further-information-thermal-resistance-insulation) 🟡).
- Fibra de lemn este deschisă la vapori, deci funcționează bine cu o membrană deschisă și cu **gol ventilat** (alcătuirea STEICO din §2 D). Cu un EPDM închis direct deasupra nu s-a găsit aprobare ❓. SIGA descrie și acoperișul plat „sigur la umezeală” ca regulă generală: [SIGA, moisture-safe flat roof](https://blog.siga.swiss/en/how-to-build-a-moisture-safe-flat-roof/) 🟡.

### 4.4 Alte puncte, valabile oricare variantă

- **Bariera de vapori:** continuă, ridicată pe contur, lipită cu sistemul unui singur furnizor (R10 §6). La PIR: [Bauder PIR FA-TE](https://www.bauder.co.uk/technical-centre/products/insulation/pir-fa-te) 🟡 și [Kingspan TR26](https://source.thenbs.com/en/product/kingspan-thermaroof-tr26-flat-roof-insulation/6cwuyd7viT2eZypncA8dmj/xcUToRDex6KSNdBS1vh9La) 🟡 (fișe din R10).
- **Prindere:** PIR de 100–120 lipit sau prins mecanic în OSB 18: lungimea șuruburilor crește cu grosimea și trebuie verificată smulgerea din OSB subțire ❓.
- **Foc:** Broof(t1–t4) din fișa RubberGard este valabil pentru alcătuirile clasificate; PIR este clasa E 🟡 (C.15).
- **Etanșeitate la aer:** modulul de 6–9 m² cu izolație groasă are nevoie de ventilație controlată (C.18).

---

## 5. Recomandare

| Modul | Varianta | Alcătuire | U (× 1,15) | Total | Efect pe înălțime |
|---|---|---|---|---|---|
| **P2: jos și jos îngropat** | **A — PIR 100** | grinzi 120 · OSB 18 · barieră · PIR 100 · EPDM | 0,20 (0,23) | 239 mm | jos: liber **1,86** (−4 cm) la 2,50 m; îngropat: liber **2,16** (−4 cm) |
| **Mediu și înalt** | **B — PIR 120** | la fel, PIR 120 | 0,17 (0,19) | 259 mm | totalul **3,06 / 3,36** sau liberul 2,34 / 2,64 |

De ce:
1. **Același tip de acoperiș** (cald, EPDM, bariera de vapori pe platelaj) ca în R10: nu schimbă sistemul și nu are risc de condens.
2. Atinge U-ul pe care îl vizează „15–20 cm de vată”.
3. PIR 100 este cea mai subțire variantă care aduce U ≈ 0,20 fără calcul higrotermic. La modulul jos îngropat, B este posibil (liber 2,14) dacă Costin vrea U 0,17 peste tot.
4. Cu podeaua la 25 cm (neatinsă), **modulul jos pierde 4 cm de liber (1,90 → 1,86)**. Dacă 1,90 trebuie păstrat, singura cale fără a atinge podeaua este **E1 hibrid**, doar după calculul inginerului.
5. **Opțional, de calculat:** E1/E2 ca „plan B fără grosime”.
6. Nu recomandăm C1 (condens), C2 și D la modulul de 3 × 3 m (ventilație slabă, cost mare).

Acestea sunt U-uri de confort, nu o cerință legală (Legea 372/2005 art. 8). Nu folosim „nZEB” în documentele către client.

---

## 6. Întrebări pentru inginer

Copiate în `docs/MCA-DOC-INTREBARI-INGINER-2026-12-10.md`, secțiunea C (12a–12g):

1. Acoperiș cald cu PIR 100 (jos) și 120 (mediu / înalt), cu bariera de vapori pe platelaj: sunteți de acord ca alcătuire de bază? Golul de 120 între grinzi rămâne gol (neventilat) sau îl umplem cu vată?
2. Hibrid E1 (vată 120 în grinzi + PIR 60) fără grosime în plus: face calculul higrotermic (EN ISO 13788 / EN 15026) pentru Cluj, București și Brașov? Cu −15 și −21 °C, UR 50–60 %, saună exclusă.
3. Unde se măsoară 2,50 m: la cel mai înalt punct al hidroizolației, cu panta de 1:80 (≈ 3,5 cm) și atic? Panta se face din grinzi înclinate sau din pene de PIR?
4. Putem lua 4–6 cm din altă parte decât liberul: podea 25 → 20 cm (grinzi 150) sau spațiu sub modul 0,15 → 0,10 m?
5. Grinzi 80×120 la ≈ 2,75 m liber, cu PIR 100–120 și zăpadă: ajung? Dacă nu, grinzi mai înalte ar consuma și mai mult din înălțime.
6. Prinderea PIR 100–120 în OSB 18: lipit sau mecanic? Șuruburi și smulgere.
7. Pe modulul mediu / înalt păstrăm totalul 3,00 / 3,30 (liber −6 cm) sau creștem totalul cu 6 cm? Există limită de transport?
