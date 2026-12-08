# R10: Straturi reale ale modulului ModulCA, din documentația furnizorilor

**Scris:** 9 dec 2026 (W50), sesiunea 2.20 · **Status: ORIENTATIV, de confirmat de inginer.** Nu este proiect tehnic. Fără prețuri (repo public).
**Marcaje:** ✅ citit în documentul sursă · 🟡 din rezumatul unei căutări / sursă secundară / estimare · ❓ neverificat, de lămurit.
**Mărcile sunt exemple**, nu recomandare comercială și nu garantează stocul în România. Se cere fișa tehnică + declarația de performanță (DoP) curentă pentru fiecare produs ales.

## 0. EN summary

- **One 250 mm wall** (inside → outside): 12.5 gypsum fibre · 25 service battens · variable vapour retarder · 12 OSB/3 · 100 timber frame + mineral wool · ≈ 55 wood-fibre sheathing · UV façade membrane (open-jointed cladding) · 25 ventilation battens · 20 cladding. U ≈ 0.25 (≈ 0.29 with a 15 % thermal-bridge margin).
- **300 mm premium wall:** same outer side; only the inner side grows to 100 mm (insulated service layer). U ≈ 0.19 (≈ 0.22).
- **Floor cassette 250:** 22 OSB/3 · 200 joists + mineral wool · 15 windtight DHF board · rodent mesh. U ≈ 0.20 (≈ 0.23).
- **Flat roof (EPDM):** warm roof with PIR. The low module's 2.50 m total leaves very little height for it.
- **Mono-pitch roof:** a 3 m span at 15° (tiles) rises 0.80 m, which does not fit the 3.30 m / 2.70 m clear section. Use click standing-seam metal at a lower pitch, or change the height budget.
- **Regulation:** Law 372/2005 art. 8(1)(e) ✅: Mc 001-2022 minimum requirements are **not mandatory** for stand-alone buildings under 50 m² useful floor area. Do not market the garden room as nZEB.

## 1. Ce trebuie schimbat în R7 (și în `tierBuildUps.ts`, PR #24)

| # | R7 spune | Propunere R10 | De ce |
|---|---|---|---|
| 1 | 5 pereți T1–T5; T3 ≈ 272 mm, T4 ≈ 294 mm, T5 30–36 cm | **Un singur perete de 250 mm** pentru MVP (T3); T2 = același perete fără stratul exterior de fibră de lemn; T4 = peretele de 300 mm (după MVP); T5 scos din ofertă până la calcul | Geometria decisă pe 8 dec: 5 + 10 + 10 cm. T3/T4 din R7 nu încap în 25 cm |
| 2 | OSB 15 bandat = control de vapori (sd 2–4 m) | **Membrană de control al vaporilor cu sd variabil** + OSB pentru contravântuire și etanșare | Valorile declarate (EN 13986: μ 50 uscat / 30 umed 🟡) dau sd ≈ 0,4–0,6 m la 12 mm, prea aproape de sd-ul stratului exterior (≈ 0,2 m) |
| 3 | Sub podea: „placă de protecție + plasă” | **Placă deschisă la vapori și etanșă la vânt (DHF), îmbinări bandate**, apoi plasă | Vântul sub casetă spală izolația; R7 nu avea un strat de vânt definit |
| 4 | Podeaua nu are țintă separată | Podea ridicată = „planșeu în contact cu aerul exterior”: **U' ≤ 0,20** la rezidențial nZEB | Tabel Mc 001-2022 (pagina Isover) |
| 5 | Scutirea < 50 m² ❓ | **Confirmată** (art. 8 alin. (1) lit. e) ✅ | Treptele devin alegere de confort, nu cerință legală |
| 6 | PIR 60 mm pe exteriorul peretelui (T5) | Scos | PIR este închis la vapori și clasa E 🟡; nu încape în 25 cm cu fațadă ventilată |
| 7 | Numai acoperiș plat | Adăugat **acoperiș într-o pantă** (modul standard); vezi §7 și conflictul de înălțime | Cerința Costin: plat la modulul jos, o pantă la standard |
| 8 | EPDM „1,2 mm” (în `materials.ts`) | EPDM **1,14 mm** sau 1,52 mm, EN 13956 | Grosimile reale din fișa produsului ✅ |

## 2. Geometrie fixă și ipoteze

- Modul 3,00 × 3,00 m exterior; perete 25 cm: ≈ 5 cm spre interior de cadru, cadru 10 cm (stâlpi de colț 10×10, laturi 10×5), ≈ 10 cm spre exterior; șipci 5×2,5 pe ambele fețe; interior 2,50 m.
- Înălțime standard 3,30 m = 0,15 spațiu sub modul + 0,25 podea + 2,70 liber + 0,20 acoperiș. Modul jos ≤ 2,50 m total, acoperiș plat.
- Între două module alăturate sunt **două cadre** (perete dublu). Straturile exterioare nu se pun pe fața dintre module; rostul se etanșează și se izolează ❓.
- Montanți la ≤ 62,5 cm, C24 (EN 14081-1 + EN 338).

## 3. Perete 25 cm (interior → exterior)

| # | mm | Material | Rol | Exemple de produse | Standard / DoP |
|---|---|---|---|---|---|
| 1 | 12,5 | Placă gips-fibră (sau lambriu de lemn) | finisaj, masă, foc A2-s1,d0 | Fermacell (James Hardie) 🟡 · Rigips Rigidur H 🟡 | EN 15283-2 (gips-carton: EN 520) |
| 2 | 25 | Șipci 50×25 orizontale; gol de instalații (poate fi umplut cu vată 25) | cabluri fără a străpunge etanșarea | lemn uscat | EN 14081-1 |
| 3 | ~0 | Membrană de control al vaporilor, sd variabil, bandată | vapori + etanșare; permite uscarea spre interior vara | ISOVER Vario KM Duplex ✅ · Siga Majrex ❓ · Rothoblaas Clima Control ❓ | EN 13984 |
| 4 | 12 | OSB/3, îmbinări bandate | contravântuire + al doilea strat de etanșare | Kronospan OSB/3 ✅ · Egger OSB/3 🟡 | EN 13986 / EN 300 |
| 5 | 100 | Cadru C24 + vată minerală 100 mm între montanți | structură + izolație | Knauf Insulation Unifit 035 🟡 · Rockwool Multirock 🟡 · ISOVER / Ursa (varianta pentru pereți) ❓ | EN 13162 |
| 6 | ~55 | Placă de fibră de lemn pentru exterior, continuă peste montanți | rupe puntea termică, vânt, deschisă la vapori | STEICOuniversal / universal dry 🟡 · Egger DHF (varianta subțire, 15 mm) 🟡 | EN 13171 / EN 14964 / EN 13986 |
| 7 | ~0 | Membrană de fațadă rezistentă UV (obligatorie dacă lambriul are rosturi deschise) | apă + vânt | DuPont Tyvek UV Facade ✅ · Dörken Delta-Fassade 20 Plus 🟡 · (Lindab LAF ✅ doar sub fațadă închisă: UV 4 luni) | EN 13859-2 |
| 8 | 25 | Șipci 50×25 verticale, strat de aer ventilat; plasă insecte jos și sus | drenaj + uscare | lemn tratat | EN 14081-1 |
| 9 | 20 | Lambriu exterior din lemn | intemperii | molid tratat / larice / thermowood ❓ | EN 14915 |

**Total ≈ 249,5 mm** + membranele. Grosimea comercială exactă a stratului 6 (52 sau 60 mm) se alege din gama furnizorului ❓; cu 60 mm peretele are ≈ 255 mm.

**Varianta B pentru exterior (doar vată minerală):** în loc de stratul 6, șipci orizontale 50×50 + vată minerală de fațadă ventilată 50 mm (Rockwool Airrock ND 🟡, ISOVER ❓), apoi membrana 7 obligatorie. U puțin mai slab, dar reacție la foc A1/A2.

**Condiții din fișe:** Tyvek 2524B (UV): sd 0,035 m, W1, foc E, rosturi în lambriu < 3 cm și scânda ≥ 2 × rostul ✅. Vario: membrana mereu spre interior (partea caldă), suprapuneri 10–15 cm lipite cu banda sistemului ✅. STEICOuniversal: montanți ≥ 38 mm lățime, la ≤ 600 mm 🟡, ceea ce **nu se potrivește cu 62,5 cm** (se verifică varianta „dry” sau se trece la 60 cm) ❓.

**Treapta T2 (sezonier):** fără stratul 6 (membrană 7 direct pe cadru, șipci mai groase sau grosime totală mai mică). **T1 (vară):** OSB + cadru gol + membrană + șipci + lambriu, fără membrană de vapori.

## 4. Perete 30 cm simetric (premium, după MVP; interior 2,40 m)

| # | mm | Material | Rol | Exemple | Standard |
|---|---|---|---|---|---|
| 1 | 2×12,5 | Două plăci gips-fibră | acustică, foc | ca §3 | EN 15283-2 |
| 2 | 60 | Strat de instalații pe șipci, umplut cu vată | izolație suplimentară | ca §3 strat 5 | EN 13162 |
| 3 | ~0 | Control de vapori sd variabil | | ca §3 | EN 13984 |
| 4 | 15 | OSB/3 bandat | | ca §3 | EN 13986 |
| 5 | 100 | Cadru + vată minerală | | ca §3 | EN 13162 |
| 6–9 | ~100 | **Identic cu peretele de 25 cm** (fibră de lemn ≈ 55 + membrană + șipci 25 + lambriu 20) | | | |

**Total 300 mm.** Avantaj de producție: același panou exterior pentru ambele variante; diferă doar fața interioară.

## 5. Casetă de pardoseală 25 cm (sus → jos)

| # | mm | Material | Rol | Exemple | Standard |
|---|---|---|---|---|---|
| 1 | 5–10 | Finisaj (LVT / parchet; la baie: hidroizolație + gresie) | uzură | după alegere | EN 14041 / EN 13489 ❓ |
| 2 | 22 | OSB/3 nut-feder, îmbinări bandate (sau lipite) | șaibă rigidă, etanșare, frână de vapori | Kronospan · Egger | EN 13986 |
| 3 | 200 | Grinzi (secțiunea de la inginer; 200 mm propus, 160 mm minim) + vată minerală | structură + izolație | ca §3 strat 5 | EN 14081-1, EN 13162 |
| 4 | 15 | Placă DHF, deschisă la vapori, etanșă la vânt, bandată (la nevoie placă cu ciment) | vânt, susține vata | Egger DHF ✅ (CE, EN 14964 / 13986) · STEICOuniversal 22 🟡 | EN 13986 / EN 14964 |
| 5 | ~0 | Plasă metalică anti-rozătoare | protecție | oțel zincat / inox | — |

**Total ≈ 242–247 mm** (se încadrează în 250). Spațiul de ≥ 15 cm sub modul rămâne ventilat. În baie, OSB-ul umed + gresie cere un detaliu separat ❓.

## 6. Acoperiș plat cu EPDM (modul jos; și varianta plată a standardului)

Acoperiș cald (toată izolația deasupra platelajului), interior → exterior:

| # | mm | Material | Rol | Exemple | Standard |
|---|---|---|---|---|---|
| 1 | 12,5 | Finisaj tavan (opțional la modulul jos) | | gips-fibră / lambriu | EN 15283-2 / EN 14915 |
| 2 | 120 | Grinzi / căpriori (în modelul ArchiCAD: 80×120), gol neventilat | structură | C24 | EN 14081-1 |
| 3 | 18 | OSB/3, cu pantă din pene (≥ 1:80 🟡) sau pantă din PIR | platelaj | Kronospan · Egger | EN 13986 |
| 4 | ~0 | Barieră de vapori pe platelaj, ridicată pe contur | oprește vaporii sub PIR | sistemul furnizorului de membrană (Elevate ❓, Bauder ❓, Sika ❓) | EN 13970 / EN 13984 |
| 5 | 100 (80–140) | PIR pentru terase, lipit sau fixat mecanic | izolație | Bauder PIR FA-TE 🟡 · Kingspan Therma TR26 🟡 (λ 0,022) | EN 13165 |
| 6 | 1,14 | Membrană EPDM, lipită; întoarceri la atic | hidroizolație | Elevate (Firestone) RubberGard LSFR ✅ · alternativă TPO/PVC (Sika, Bauder) ❓ | EN 13956 |

- Fișa RubberGard: sd ≈ 114 m (1,1 mm), foc E, Broof(t1–t4) **pentru construcții clasificate**, nu pentru orice alcătuire; petrecere ≥ 100 mm (≥ 200 mm la prindere mecanică) ✅.
- Se folosește **sistemul complet al unui singur furnizor** (adeziv, bandă, accesorii).
- **Nu** se umple golul dintre grinzi cu vată sub un acoperiș cald fără calcul higrotermic.

**Bugetul de înălțime la modulul jos:** 2,50 = 0,15 + 0,25 + liber + acoperiș. La liber 1,90 m (cât desenează aplicația) rămân **200 mm** pentru acoperiș, inclusiv panta și aticul.

| Variantă | Alcătuire | mm | Liber rezultat |
|---|---|---|---|
| Jos T1–T2 (neîncălzit) | grinzi 100–120 + OSB 18 + EPDM | ≈ 140–160 cu panta | ≈ 1,94–1,96 m 🟡 |
| Jos cu izolație | grinzi 120 + OSB 18 + PIR 80 + EPDM, fără tavan | ≈ 220–260 | ≈ 1,84–1,88 m 🟡 |

La art. 299 se presupune că 2,50 m se măsoară la **punctul cel mai înalt** (atic inclus) ❓.

## 7. Acoperiș într-o pantă (modul standard): țiglă sau tablă

Izolație între căpriori, învelitoare ventilată, interior → exterior:

| # | mm | Material | Rol | Exemple | Standard |
|---|---|---|---|---|---|
| 1 | 12,5 | Finisaj tavan | | gips-fibră / lambriu | EN 15283-2 / EN 14915 |
| 2 | 50 | Șipci transversale + vată (instalații) | izolație sub căpriori | vată minerală | EN 13162 |
| 3 | ~0 | Control de vapori sd variabil, bandat | | ISOVER Vario ✅ | EN 13984 |
| 4 | 120 (150) | Căpriori C24 + vată minerală pe toată înălțimea | structură + izolație | Knauf · Rockwool · ISOVER | EN 13162 |
| 5 | ~0 (sau 15–35) | Membrană anticondens deschisă la vapori; pe astereală / DHF la pantă mică | apă sub învelitoare, vânt | Lindab LAF ✅ (sd 0,03 m) · Tyvek 🟡 · Dörken Delta ❓ | EN 13859-1 |
| 6 | 30 | Contrașipci 50×30 pe căprior ✅ (ghid Bilka), intrare aer la streașină, ieșire la coamă | ventilație | lemn | EN 14081-1 |
| 7 | 25–40 | Șipci (la tablă fălțuită: astereală continuă 22 mm + folie structurată ❓) | suport | lemn | EN 14081-1 |
| 8a | — | Țiglă metalică | învelitoare | Bilka · Lindab · Ruukki ❓ | EN 14782 |
| 8b | — | Tablă fălțuită tip click | învelitoare, pantă mică | Lindab · Ruukki · Bilka ❓ | EN 14782 / EN 14783 ❓ |
| 8c | — | Țiglă din beton sau ceramică | învelitoare | Bramac · Tondach | EN 490 / EN 1304 |

**Pante minime (se verifică la modelul ales):**

| Învelitoare | Pantă minimă | Diferența de cotă pe 3,0 m |
|---|---|---|
| Țiglă Bramac Skandia ✅ | 15° cu 2 straturi de folie; 17° cu 1 strat | 0,80–0,92 m |
| Țiglă metalică 🟡 | 9–15°, după producător | 0,48–0,80 m |
| Tablă fălțuită click ❓ | ≈ 7–8° (afirmație de comerciant, de confirmat) | 0,37–0,42 m |

⚠️ **Conflict de înălțime:** secțiunea standard de 3,30 m lasă 0,20 m pentru acoperiș (la 2,70 m liber). Un acoperiș într-o pantă are nevoie de ≈ 0,25–0,30 m grosime **plus** diferența de cotă. Variante pentru Costin / arhitect: (a) 3,30 m = punctul înalt și tavan înclinat, cu latura joasă la ≈ 2,1–2,3 m liber; (b) înălțime totală mai mare; (c) acoperiș plat și la standard în MVP. **Recomandare R10: (c) pentru MVP**, panta după.

## 8. Valori U (estimare)

**Metodă:** EN ISO 6946 simplificat (media limitelor superioară și inferioară), fără punți termice. „× 1,15” = marjă pentru șuruburi, colțuri, tălpi. Rsi/Rse: perete ventilat 0,13/0,13; podea 0,17/0,17; terasă 0,10/0,04; acoperiș ventilat 0,10/0,10. Fracție de lemn: perete 17 %, șipci 10 %, podea 12 %, căpriori 16 % (120 mm).
**λ folosite (W/mK):** vată minerală 0,035 🟡 · lemn / șipci / OSB 0,13 🟡 · fibră de lemn exterioară 0,043 🟡 (fișe STEICO: 0,043–0,048 după ediție) · DHF 0,10 🟡 · PIR 0,022 🟡 · gips-fibră 0,32 🟡 · aer neventilat 25 mm R = 0,18.

| Element | U estimat | × 1,15 | U' recomandat rezidențial nZEB (Mc 001-2022) | Nerezidențial nZEB |
|---|---|---|---|---|
| Perete 25, gol de instalații neumplut | 0,25 | 0,29 | 0,25 | 0,33 |
| Perete 25, gol umplut cu vată 25 | 0,23 | 0,26 | 0,25 | 0,33 |
| Perete 25, varianta B (vată exterior 50) | 0,26 | 0,30 | 0,25 | 0,33 |
| Perete 30 | 0,19 | 0,22 | 0,25 ✔ | 0,33 ✔ |
| Podea, grinzi 200 + DHF 15 | 0,20 | 0,23 | 0,20 | 0,20 |
| Podea, grinzi 160 + DHF 15 | 0,24 | 0,27 | 0,20 | 0,20 |
| Podea, grinzi 200 + fibră de lemn 60 (peste 25 cm) | 0,16 | 0,18 | 0,20 ✔ | 0,20 ✔ |
| Terasă PIR 80 | 0,24 | 0,28 | 0,15 | 0,17 |
| Terasă PIR 100 | 0,20 | 0,23 | 0,15 | 0,17 |
| Terasă PIR 140 | 0,15 | 0,17 | 0,15 (la limită) | 0,17 ✔ |
| O pantă, căpriori 120 + 50 sub | 0,24 | 0,28 | 0,15 | 0,17 |
| O pantă, 120 + 50 + fibră de lemn 35 deasupra | 0,21 | 0,24 | 0,15 | 0,17 |
| O pantă, 200 + 50 sub | 0,16 | 0,19 | 0,15 | 0,17 |

**Cerințe:**
- Valorile Mc 001-2022 sunt **corectate (R', cu punți termice)** și prezentate ca valori recomandate / de referință ([pagina ISOVER România](https://www.isover.ro/conformarea-anvelopei-parametrii-l-r-si-u) ✅ citită; textul oficial Mc 001 nu a fost deschis ❓). C107 rămâne referință pentru calcul (C107/3, punți termice) ❓.
- **Legea 372/2005, art. 8** ✅ ([formă sintetică 27.09.2024](https://cjialomita.ro/wp-content/uploads/2024/12/5.-legea-372-2005-forma-sintetica-pentru-data-2024-09-27.pdf), modificată prin Legea 238/2024): cerințele minime din Mc 001-2022 **nu sunt obligatorii** pentru (d) clădiri folosite sub 4 luni pe an și (e) clădiri independente cu suprafață utilă < 50 m²; alin. (2) le exclude și pentru garaje exterioare și spații deschise.
- ❓ Art. 17 cere separat nZEB la clădirile noi recepționate pe baza unei autorizații de construire emise după 31.12.2020. De confirmat dacă scutirea din art. 8 îl acoperă pentru o anexă < 50 m².
- Tâmplăria (țintă U ≤ 1,11) contează mai mult decât 5 cm de izolație la un modul de 9 m².

**În memoriu:** „alcătuiri orientative; anexă independentă sub 50 m², cerințele minime Mc 001-2022 nu sunt obligatorii (Legea 372/2005 art. 8)”. Fără „nZEB” și fără valoare U garantată.

## 9. Pentru lista de materiale P2 (`src/features/permit-package/materials.ts`)

Linii care lipsesc sau diferă: fibră de lemn exterioară (EN 13171) · membrană UV de fațadă (EN 13859-2) · folie anticondens la acoperiș (EN 13859-1) · placă DHF sub podea + plasă · gips-fibră (EN 15283-2) · șipci 50×25 pe ambele fețe · PIR (EN 13165) și barieră de vapori de terasă · benzi / adezivi de etanșare · OSB 12 / 18 / 22 pe grosimi (acum doar 18) · vată pe grosimi (acum o singură linie „200”) · EPDM 1,14 mm.

## 10. ❓ Întrebări pentru inginerul / arhitectul partener

1. OSB 12 mm ajunge pentru contravântuire (vânt, transport, ridicare) sau trebuie 15 / 18 mm? Cum se păstrează atunci grosimea de 5 cm spre interior?
2. Secțiunea și distanța grinzilor de podea și a căpriorilor (120×80 din ArchiCAD) pentru zăpada din amplasament; săgeata podelei.
3. Calcul higrotermic (EN ISO 13788 / EN 15026) pentru peretele de 25 cm și pentru acoperișul într-o pantă; sd-ul real al OSB-ului și al membranei.
4. Baie și saună: strat de vapori și hidroizolație diferite (saună: folie aluminiu, vezi R7 §7).
5. Foc: clasa fațadei din lemn cu membrană E și fibră de lemn E în spatele ei; distanțe față de casă și limita de proprietate (P118); dacă varianta B (A1/A2) e cerută lângă limită; Broof pentru alcătuirea de terasă aleasă.
6. Rostul dintre două module (două cadre): izolație, etanșare, acoperirea hidroizolației.
7. Colțuri și talpă: punți termice (stâlpi 10×10) și continuitatea etanșării.
8. Înălțimea: unde se măsoară 2,50 m și 3,30 m; soluția pentru acoperișul într-o pantă (§7).
9. Ventilație: la 6–9 m² etanș e nevoie de grile controlate sau recuperator de cameră.
10. Distanța montanților: 62,5 cm (decis) față de ≤ 600 mm la unele plăci de fibră de lemn.

## 11. Surse și limite

Citite direct (text din PDF sau din pagină): [Tyvek 2524B UV](https://cdn.shopify.com/s/files/1/0222/7290/1216/files/DuPont_Tyvek_UV_Facade_Technical_Datasheet.pdf) · [ISOVER Vario, montaj](https://i.dedeman.ro/media/file/file/i/n/instalarea_sistemului_isover_vario.pdf) · [Elevate RubberGard EPDM LSFR](https://www.vbh24.ee/files/images_saf/pdf/Elevate%20Rubbergard%20EPDM%20tooteleht%20240407.pdf) · [Bramac Skandia](https://cdn.dedeman.ro/media/catalog/product/fise-tehnice/6006841_Fisa-produs-Bramac-Tigla-Skandia.pdf) · [Bilka, ghid țiglă metalică](https://i.dedeman.ro/media/file/file/g/h/ghid_montaj_tigla_metalica.pdf) · [Lindab LAF](https://cdn.dedeman.ro/media/catalog/product/fise-tehnice/fisa_tehnica_folie_lindab_laf.pdf) (fișă din 2009) · [Kronospan OSB/3](https://kronospan.com/en_RO/products/view/kronobuild/osb/osb-3-699/) · [STEICO, pereți](https://www.steico.com/eur/solutions/new-construction/wall-construction) · [Egger DHF](https://www.egger.com/en/building/range/products/dhf?country=GB) · [Knauf Unifit 035 RO](https://knauf.com/ro-RO/p/produs/unifit-035-23911_4222) (pagina afișează și λ 0,032: se ia din DoP ❓).

Doar din rezumate de căutare (🟡): [SINTEF OSB (μ, λ)](https://sintefcertification.no/Product/Download/10511) · [STEICOuniversal](https://cdn.shopify.com/s/files/1/0024/1270/7886/files/STEICO_Universal_Datasheet.pdf) · [Egger DHF, date](https://www.frischeis.at/pim/10%20Holzbau/datenblaetter/Egger/Technische%20Datenblaetter/egger-dhf---pdb---de.pdf) · [Fermacell](https://cdn.shopify.com/s/files/1/0024/1270/7886/files/Fermacell_Gypsum_Fireboard_Product_Data_Sheet.pdf) · [Dörken Delta-Fassade 20 Plus](https://www.doerken.com/be/fr/content/preview/12737/file/technical-datasheet-fassade-20-plus.pdf) · [Bauder PIR FA-TE](https://www.bauder.co.uk/technical-centre/products/insulation/pir-fa-te) · [Kingspan TR26](https://source.thenbs.com/en/product/kingspan-thermaroof-tr26-flat-roof-insulation/6cwuyd7viT2eZypncA8dmj/xcUToRDex6KSNdBS1vh9La) · [Rockwool Airrock ND](https://www.rockwool.com/syssiteassets/rw-ro/materiale-rockwool/fise-tehnice-rockwool/airrock-nd.pdf) · [Elevate, EN 13956](https://www.batipedia.com/atecstream/pdfDoc/USRU-2.pdf).

**Limite:** niciun furnizor consultat nu publică o secțiune completă pentru un modul de lemn ca al nostru; alcătuirile de mai sus sunt **compuse** din regulile de montaj ale fiecărui strat. Siga, Rothoblaas, Sika, Ursa și Dörken (acoperiș) nu au fost verificate pe fișă. Mărimile ❓ nu se trec ca fapte în documentele pentru client.
