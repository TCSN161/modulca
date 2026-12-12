# W51 (Lun 14 – Dum 20 dec 2026): plan

Scris de **1.07 MAIN**: ciornă joi 10 dec, **definitivat vineri 11 dec** după testul 3 (trecut). Multe puncte din ciornă s-au făcut deja în W50 (5.30 plan de situație + schemă electrică, 4.09 factură / TVA, E2 și E3 în vizualizator, P3 și P4 aduse înainte). Planul de mai jos e ce rămâne.
Ritm: **max 2 sesiuni în paralel cât e Blender deschis, 3 fără**. MAIN verifică fiecare PR (și în browser) înainte de unire. Costin unește PR-urile cu „bypass rules”.

## 1. Obiectivele săptămânii

1. **Pereții comuni între module** (5.33, decizia din 11 dec): grila de 2,75 m, stâlpi comuni la noduri, cost mai mic; proiectele de un modul neschimbate.
2. **P2 gata de vânzare**: a doua trecere a arhitectului, testul 4 pe un **teren real**, corecturile găsite la testul 3; plăți reale doar după răspunsul contabilului (R12 §8) și conectarea programului de facturare la e-Factura.
3. **P3 / P4 verificate** de arhitectul partener (structura, formularele oficiale) și **pagina de vânzare P3** pregătită (fără vânzare reală).
4. **Modelul real al modulului**: exporturile ArchiCAD pe module comparate cu structura din Blender.

## 2. Zi cu zi (propunere)

| Zi | Sesiuni | Costin |
|---|---|---|
| **Lun 14** | MAIN verifică și dă spre unire PR-ul 5.33 (pereți comuni) · **5.34** corecturile testului 3: pagina pachetului arată nivelul corect (P2 / P3 / P4), previzualizarea din Render pe scena nouă, handler-ul care scrie în clipboard | Unește PR-urile; export Supabase (înainte de 15 dec) |
| **Mar 15** | **4.10** integrarea facturării (numai după răspunsul contabilului; altfel amânat) · **5.35** pagina de vânzare P3 (în modul TEST, flag oprit) | Contabilul: întrebările din R12 §8; PDF-urile P2 / P3 / P4 la arhitect |
| **Mie 16** | **5.36** corecturi după arhitect (P2 / P3 / P4) · deciziile B2 / B4 / atic, dacă vin răspunsuri | Răspunsuri arhitect / inginer (lista din `MCA-DOC-INTREBARI-INGINER-2026-12-10.md`) |
| **Joi 17** | **Testul 4**: teren real → anexă → P2 + fotomontaj pe poza reală | Poza terenului + anexa dorită |
| **Vin 18** | **3.19** exporturi ArchiCAD → modelul din Blender · **9.05** Radar · **1.11** închidere W51 + plan W52 · resurse PC | Exporturile ArchiCAD |
| **Sâm–Dum** | **6.0x** texte pe utilizare E1 (dacă nu le-a făcut 5.10) · **E4** (unirea pașilor) doar ca plan, după MVP | — |

## 3. Lista lui Costin

| # | Ce | Termen |
|---|---|---|
| 1 | Export Supabase (backup) | înainte de 15 dec |
| 2 | PDF-ul P2 corectat către arhitect (`docs/research/permit-package/5.28-*`, apoi cel din 5.30) | Mar 15 |
| 3 | Contabil: factură pentru plata unică P2, TVA, e-Factura B2C | până la pornirea plăților reale |
| 4 | Deciziile B2 (izolația acoperișului) / B4 (reazemul din mijloc) / atica | Mie 16 |
| 5 | O poză reală de teren + anexa dorită (testul 4, fotomontaj) | Joi 17 (cel târziu 20 dec) |
| 6 | Exporturile ArchiCAD pe module (jos întâi) | Vin 18 |
| 7 | `SENTRY_AUTH_TOKEN`; conturi Profitshare / 2Performant | când ai timp |

## 4. Rămase din W50 (de verificat la închidere)

- `PLAN_LIMITS_ENFORCE=1` numai dacă trece testul 3 (vineri).
- Ecranul ușii (#38) și vederea „Structură” deblocată: verificate pe prod după unirea lui #39.
- `docs/research/blender-3d/3.15/annex-kit-3.15.blend`: salvat de MAIN pe 9 dec cu modificările nesalvate ale sesiunii 3.15. E modificat față de git și nu e comis; decide 3.15 / 3.18.
- Worktree-urile `angry-chatelet` (4 fișiere de cod necomise) și `lucid-hodgkin` (un commit nepus pe master): de verificat vineri.
- Ianuarie: banana-claude (Gemini) + WSL; întrebările pentru arhitectul partener (15 ian).

## 5. Coada de sesiuni (MAIN, vin 11 dec seara)

În lucru: **8.04** Express (verificare pe master + go / no-go) · **6.04** texte marketing pe utilizări (mostră la Costin înainte de unire).

După ele, în ordine (fără input de la Costin; 2 în paralel după repornirea PC-ului):
1. **Express**: dacă 8.04 spune GO → Costin decide `EXPRESS_ENABLED=1`; MAIN pornește prin conectorul Vercel și verifică pe prod.
2. **3.19** catalog „tradițional românesc” (golul G2 din Express) + produse pentru noile tipuri de anexe.
3. **5.35** pagina de vânzare P3 în modul TEST (flag oprit; fără prețuri noi, folosește structura 4.08).
4. **5.36** restul pereților comuni: desenul combinat din Technical, quiz / showcase `N × 9`, editorul de plan (peretele comun ca o singură linie), varianta 30 cm (pas 2,85 m).
5. **2.21** variante de izolație pentru acoperiș (B2): PIR 100 / vată 150–200 și efectul pe înălțime (P2 ≤ 2,50 m), pregătit pentru inginer.
6. **Vin 18**: 9.05 Radar · 1.11 închidere W51 + plan W52 · resurse PC.

Așteaptă input: răspunsurile arhitectului / inginerului (B2, B4, atic, L-shape 2,5 cm), contabilul (R12 §8 → facturare), poza unui teren real (testul 4), exporturile ArchiCAD, exportul Supabase.

### 2.23 (după PR-ul de plan al lui 8.05): mobilarea și golurile, împreună

Baza: R14 §10–§12 și ordinea 16 → 2 → 3 → 4 → 1 → 5. Cerința lui Costin (12 dec): poziția ușii și a geamului se alege **împreună cu mobilierul**.
- **PR 1:** reparațiile R14 de prioritatea 1.
- **PR 2:** pentru camerele propuse automat, motorul încearcă pozițiile ușii (stânga / mijloc / dreapta, balamale, deschidere înăuntru / în afară; datele există din 5.29), variantele de geam permise și mobilarea rotită sau oglindită, apoi păstrează combinația cu scorul cel mai bun. Verifică: ușa nu lovește mobila, drum liber, capul patului pe perete plin, birou și ecran perpendicular pe geam, plita nu lângă ușă. Ce a ales omul manual **nu se mută**: primește doar o sugestie cu motivul.
- Ușa comună a două camere se judecă pentru amândouă. Geamurile doar pe pereți exteriori.

**Decis de Costin (12 dec): terasa în limita planului.** O terasă gratuită la fiecare 3 module închise: `numărate = închise + max(0, terase − ⌊închise / 3⌋)`. Cifrele planurilor (4 / 6 / 12 / 50 / 200) rămân. Foișorul / pergola de sine stătătoare se numără normal. Costul, suprafața și traseul legal includ terasa ca înainte. Implementare: 8.05 (generator + Express, apoi editorul de teren).
