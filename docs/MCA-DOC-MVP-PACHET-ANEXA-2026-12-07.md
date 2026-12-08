# MVP „Pachet cameră de grădină” (< 20 m²) — plan până la 31 dec 2026

**Cerut de Costin pe 7 dec 2026** · scris de 1.07 MAIN · **✅ aprobat de Costin (7 dec), cu recomandările din §4** · fără prețuri (prețurile stau în `modulca-private`, R3c).

> **Completare 7 dec (seara)**: scara pachetelor P0–P5 pe nivel de autorizare, cu baza legală, e în [[MCA-DOC-NIVELURI-AUTORIZARE-ANEXA-2026-12-07]]. Pe scurt: **P2 „fără formalități” (art. 299 (2) c) nu cere semnătură** → e produsul MVP vândut din decembrie; **notificarea cere arhitect cu drept de semnătură** (art. 295 (4)) → P3 iese „gata de semnat”. Straturile din §2 de mai jos corespund: 3 = P1/P2, 4 = P3, 5 = P4, 6 = P5.

## 1. Ținta

Până pe **31 dec**, un pachet complet de documentație pentru o anexă de un modul (< 20 m²), generat de aplicație și testat cap-coadă: piese scrise, piese desenate, formulare/cereri, lista de avize. Este primul produs vândut (MVP) și nucleul pe care se adaugă straturi pentru proiecte mai mari.

## 2. Structura modulară (nucleu + straturi)

| Strat | Conține | Există azi |
|---|---|---|
| **0. Date proiect** | tip anexă, modul standard/jos, amenajare, teren (opțional), traseu de autorizare | ✅ 5.17 + PermitTracker |
| **1. Piese desenate (nucleu)** | plan 1:50, secțiune, 4 fațade, fundație, detaliu perete, instalații, cartuș F_01 (Ordin 975) | 🟡 desenele există (`technical/drawings/`), lipsesc cartușul F_01, planul de situație, setul A3 unic |
| **2. Piese scrise (nucleu)** | memoriu tehnic simplificat (arhitectură + structură lemn R7 + instalații), listă materiale/antemăsurătoare, deviz estimativ | 🟡 costuri (`computeProjectCost`), R7; lipsește memoriul |
| **3. Traseu F1/F2** (fără formalități) | fișă de conformitate cu condițiile art. 299, proiectul de execuție pentru cartea tehnică + recepție | 🟡 condiții în R3/R9 |
| **4. Traseu N1/N2** (notificare) | F-NOT_01 precompletat, proiect simplificat **pentru semnare de arhitect**, listă acte, taxă estimată | 🟡 pași PT-2, formular citit (R3b) |
| **5. Traseu AC** (autorizație) | F_CU_04 cerere CU precompletată, schelet PAC, listă avize după CU, F_A_01 | 🔵 |
| **6. Extensii (după MVP)** | 2+ module, case, calcul structural, nZEB, rețele, avize complete | 🔵 W51+ / 2027 |

Fiecare strat = modul separat în cod (`src/features/permit-package/` propus), așa încât casele mari doar adaugă straturi.

## 3. Calendar propus

| Săpt. | Ce |
|---|---|
| **W50** (8–13 dec) | spec pachet + modelul de date (Chat 5 + Chat 2) · cartuș F_01 · Costin: modelele ArchiCAD de referință |
| **W51** (14–20 dec) | setul de piese desenate A3 într-un PDF · memoriul tehnic RO generat · plan de situație din teren |
| **W52** (21–27 dec, sărbători) | straturile 3 + 4 (F1 și notificare: F-NOT_01 precompletat) · descărcare pachet (PDF + ZIP) în spatele plății (Stripe TEST) |
| **W53** (28–31 dec) | test complet 4 pe un caz real · corecturi · poarta de 31 dec |

## 4. De hotărât de Costin

1. **Semnătura arhitectului** (notificarea cere proiect semnat): pachetul iese „gata pentru semnare” până la 31 dec, iar semnarea vine cu arhitectul partener după 15 ian 2027? (recomandare MAIN: da)
2. **Primul traseu**: notificarea (N1) = cea mai mare valoare; F1 = cel mai puțin efort. Recomandare: ambele, F1 primul.
3. **Cazul real pentru testul 4** (un teren și o anexă concretă).
4. Prețul pe pachet / pe traseu (privat).

## 4b. Rămas după 5.21 (PR #22, 8 dec) — de urmărit de MAIN

| # | Ce | Cine / când |
|---|---|---|
| 1 | Planul refolosit: etichetele mobilierului în română, cotele în **cm** (acum engleză + mm) | 5.22 |
| 2 | Scara: un modul desenat la **1:25** (lizibil), 2+ module la 1:50 automat. Pentru P2 legea nu impune scara; P3/P4 (Anexa 3) cer 1:50 → păstrăm 1:25 la P2, 1:50 forțat la P3+ | 5.22 |
| 3 | Piese încă „în pregătire” în borderou: plan de situație, detalii 1:10, schemă electrică, listă materiale, instrucțiuni montaj + exploatare, PV recepție, carte tehnică, ghid Registrul Național | 5.22 (scrise) · 5.23 (plan de situație + detalii) |
| 4 | Formularul „dosarul clientului” + descărcarea pachetului în aplicație + plata (Stripe TEST) | 5.23 / 4.08 |
| 5 | Avertisment: birou / spațiu locuit pe modulul jos (1,90 m liber) | 5.22 |
| 6 | Grosimi de straturi, tălpi, piloți = valori de ciornă → arhitect / inginer partener | 15 ian 2027 |
| 7 | Înălțimea modulului standard: secțiunea 3,30 m vs `moduleHeight.ts` ~3,0 m → se aliniază după răspunsul lui Costin la întrebarea 6 despre vizualizatorul 3D | după răspuns |

## 5. Poarta de 31 dec

- [ ] Din „Vreau o anexă” → pachet descărcabil (piese desenate + scrise + formular) pentru F1 și N1
- [ ] Test complet 4 pe caz real, fără blocaje
- [ ] Plata în Stripe TEST deblochează pachetul
- [ ] Textele marcate „ciornă, de verificat de arhitect” unde e cazul
