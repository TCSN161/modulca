# Eșantioane de pachete P0–P5 (sesiunea 5.25, 9 dec 2026)

Câte un PDF pe nivel, ca să vedem **structura** înainte să construim ce lipsește. Ciornă, nu aviz juridic, necitit de arhitect.
Date fictive (același client și teren ca `sample.ts`). Fișierele se regenerează cu:

```
SAMPLES_OUT=docs/research/permit-package/samples-5.25 npx vitest run src/features/permit-package/samples
```

- **P2 — documentul real** (`P2-fara-formalitati-REAL-MCA-2026-0001.pdf`), exact cum îl primește clientul azi (fără filigran de previzualizare). P1 (terasă / pergolă) folosește același strat de piese; aplicația nu are încă proiectare de terasă, deci nu are PDF separat.
- **P0, P3, P3-Casă, P4, P5 — schelete**, fiecare pagină marcată „EXEMPLU – structură, nu document valabil”: copertă (traseu, condiții, semnături, întrebări ❓), borderou cu **toate** piesele, apoi câte o pagină pe piesă (ce conține, sursa datelor A / B / C, cine semnează, stare). Unde piesa există azi, urmează conținutul real (planșele cu cartușul nivelului; piesele scrise așa cum sunt făcute pentru P2).

Surse: `docs/MCA-DOC-PACHETE-CONTINUT-P0-P4-2026-12-08.md`, `docs/MCA-DOC-NIVELURI-AUTORIZARE-ANEXA-2026-12-07.md`, `docs/MCA-DOC-SISTEM-MODUL-DECIZII-2026-12-09.md`. P5 nu e definit acolo: marcat „de definit”.

## Ce există și ce e de construit, pe nivel

### P2 — Fără formalități (art. 299 (2) c)), real

| Stare | Piese |
|---|---|
| există | Borderou (lista pieselor) · Imagini (axonometrii, randare) · Cost estimativ (orientativ) · Memoriu tehnic simplificat · Fișa de conformitate art. 299 · Listă de materiale și declarații de performanță · Instrucțiuni de montaj · Instrucțiuni de exploatare și întreținere · Model proces-verbal de recepție la terminarea lucrărilor · Cartea tehnică a construcției · Ghid: înscrierea în Registrul Național al Construcțiilor · Plan parter · Plan fundare · Secțiune transversală · Fațade · Plan acoperiș · planșele A-01 … A-06 |
| de construit | Plan de situație · Detalii de execuție · Schemă electrică |

### P0 — Concept

`P0-concept-SCHELET.pdf` · fără traseu legal (nu se construiește încă)

| Stare | Piese |
|---|---|
| există | W.4 Listă de materiale orientativă · D.1 Plan indicativ 1:50 cu mobilier |
| parțial — există, de adaptat | W.1 Fișă tehnică · W.2 Cost estimat · W.3 Traseul probabil de autorizare · D.2 Vederi 3D și randări |

### P3 — Anexă prin notificare

`P3-anexa-notificare-SCHELET.pdf` · Notificare — CATUC Legea 169/2026 art. 294 (2) a) (i), art. 295–296, 298

| Stare | Piese |
|---|---|
| există | W.6 Listă de materiale și declarații de performanță · W.8 Instrucțiuni de montaj, exploatare și întreținere · D.4 Plan parter 1:50 cu funcțiuni · D.7 Fațade cu materiale și cromatică · D.8 Plan acoperiș · S.3 Ghid: Registrul Național al Construcțiilor / copia la ISC |
| parțial — există, de adaptat | W.2 Borderou (lista pieselor) · W.3 Memoriu-sinteză arhitectură · D.5 Plan fundații și detalii · D.6 Secțiune cu profilul terenului · D.12 Încadrare în vecinătate (randare pe poza terenului) · C.1 Dosarul clientului (completat) · S.1 Model proces-verbal de recepție · S.2 Cartea tehnică a construcției |
| de construit | F.1 F-NOT_01 — notificare privind executarea lucrărilor · F.2 F=02 — panoul de identificare a investiției · F.3 F-NOT_07 — comunicarea începerii și finalizării lucrărilor · W.1 Foaie de capăt și lista proiectanților · W.4 Memoriu structură · W.5 Memoriu instalații electrice (dacă are) · W.7 Program de control al calității pe faze · D.1 Plan de încadrare în zonă · D.2 Plan de situație existent · D.3 Plan de situație propus · D.9 Planuri structură (pereți, planșee, acoperiș) · D.10 Detalii de execuție 1:10 – 1:20 · D.11 Schemă instalații electrice · C.4 Poze ale terenului · C.5 Dovada plății taxei (½ din cota de autorizare) |
| extern — client / instituție | C.2 Extras de carte funciară (dovada titlului) · C.3 Plan cadastral / plan de amplasament |

### P3-Casă — Locuință parter ≤ 150 m² prin notificare

`P3-casa-150mp-notificare-SCHELET.pdf` · Notificare — CATUC art. 294 (2) a) (ii) — de pregătit pentru 2027

| Stare | Piese |
|---|---|
| există | W.6 Listă de materiale și declarații de performanță · W.8 Instrucțiuni de montaj, exploatare și întreținere · D.4 Plan parter 1:50 cu funcțiuni · D.7 Fațade cu materiale și cromatică · D.8 Plan acoperiș · S.3 Ghid: Registrul Național al Construcțiilor / copia la ISC |
| parțial — există, de adaptat | W.2 Borderou (lista pieselor) · D.5 Plan fundații și detalii · D.6 Secțiune cu profilul terenului · D.12 Încadrare în vecinătate (randare pe poza terenului) · C.1 Dosarul clientului (completat) · S.1 Model proces-verbal de recepție · S.2 Cartea tehnică a construcției |
| de construit | F.1b F-NOT_01 cu punctul A.2 bifat (proiect individual / proiect-tip) · F.2 F=02 — panoul de identificare a investiției · F.3 F-NOT_07 — comunicarea începerii și finalizării lucrărilor · W.1 Foaie de capăt și lista proiectanților · W.3b Memoriu complet arhitectură · W.4b Memoriu structură cu calcul · W.5b Memorii instalații: sanitare, termice, electrice · W.7 Program de control al calității pe faze · D.1 Plan de încadrare în zonă · D.2 Plan de situație existent · D.3 Plan de situație propus · D.9 Planuri structură (pereți, planșee, acoperiș) · D.10 Detalii de execuție 1:10 – 1:20 · D.11 Schemă instalații electrice · D.13 Proiect de împrejmuire · D.14 Plan branșamente și racorduri · D.15 Planuri instalații complete · C.6 Acces la teren pentru topo și geo + preferințe · C.4 Poze ale terenului · C.5 Dovada plății taxei (½ din cota de autorizare) |
| extern — client / instituție | G.1 Studiu geotehnic · G.2 Studiu topografic · V.2 Aviz arhitect-șef de județ · V.3 Avize de rețea (apă, canal, electric, gaz) ❓ · C.2 Extras de carte funciară (dovada titlului) · C.3 Plan cadastral / plan de amplasament |

### P4 — Autorizație de construire

`P4-autorizatie-construire-SCHELET.pdf` · CU (F_CU_04) → avize → PAC (Anexa 2; Anexa 3 la locuința rurală P+M ≤ 150 m²) → F_A_01 → F_A_08–11

| Stare | Piese |
|---|---|
| există | D.4 Plan parter 1:50 cu funcțiuni · D.7 Fațade cu materiale și cromatică · D.8 Plan acoperiș |
| parțial — există, de adaptat | W.3 Memoriu tehnic arhitectură (Anexa 2 pct. 1.4.2 a–k) · D.6 Secțiune cu profilul terenului · D.5 Plan fundații (de principiu) · D.I Inserția în sit (grafic + foto) · C.1 Dosarul clientului (completat) · S.1 Model proces-verbal de recepție · S.2 Cartea tehnică a construcției |
| de construit | F.CU Etapa 1 · F_CU_04 — cerere pentru certificatul de urbanism (construire) · F.A1 Etapa 3 · F_A_01 — cerere pentru autorizația de construire · F.A3 Etapa 3 · F_A_03 — declarație pe propria răspundere · W.1 Foaie de capăt și lista proiectanților (faza D.T.A.C.) · W.4 Memorii de specialitate: structură, instalații · D.1 Plan de încadrare (1:25.000 – 1:1.000) · D.R Plan rețele subterane / branșamente · D.S Structură și instalații de principiu · V.L Etapa 2 · Lista de lucru a avizelor (din CU) + cererile tip · C.4 Poze ale terenului · F.A8 F_A_08 / F_A_09 — anunțul începerii lucrărilor (primărie / ISC) · F.A10 F_A_10 / F_A_11 — anunțul terminării lucrărilor |
| extern — client / instituție | D.3 Plan de situație existent și propus în Stereo 70, vizat OCPI · G.1 Documentație geotehnică verificată · Q.1 Verificarea tehnică a proiectului pe cerințe ❓ · V.CU Etapa 1 · Certificatul de urbanism (rezultat) · V.U Avize de utilități: energie, apă-canal, gaz, telecomunicații, salubritate · V.M Mediu (APM) · sănătate publică (DSP) · V.A După caz: ISU, cultură (zone protejate), drumuri, comisia de acord unic · C.T CU, avizele din CU, extras CF, dovada OAR (timbrul de arhitectură), taxele AC · S.4 Diriginte de șantier ❓ · asigurările executantului · S.5 Intabularea construcției |

### P5 — Mai mult de o anexă (case, 2+ module, spații comerciale) — DE DEFINIT

`P5-multi-modul-SCHELET-de-definit.pdf` · autorizație de construire (straturi peste P4); pentru locuința rurală parter ≤ 150 m² există traseul mai rapid P3-Casă (art. 294 (2) a) (ii))

| Stare | Piese |
|---|---|
| există | D.4 Plan parter 1:50 cu funcțiuni · D.7 Fațade cu materiale și cromatică |
| de construit | B.1 Tot pachetul P4 (bază) |
| de definit | M.2 Proiect de structură complet (cu calcul) + verificare · M.3 Proiecte de instalații complete · M.4 Performanța energetică / certificat energetic · M.6 Transport și montaj module · M.7 Agrement tehnic / evaluare tehnică europeană (doar dacă livrăm module fabricate) · M.1 Planuri de ansamblu multi-modul · M.5 Avize complete (după CU și funcțiune) |
