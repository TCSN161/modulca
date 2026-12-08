# Ce conține fiecare pachet (P0–P4): piese scrise, piese desenate, formulare, avize, semnături

**Scris**: 8 dec 2026, 1.07 MAIN, la cererea lui Costin · **Stare**: ciornă de lucru, **nu e aviz juridic, necitit de arhitect** · fără prețuri (sunt în privat, R3c).
**Surse** (✅ = citit în text): CATUC Legea 169/2026 — art. 294–299, 530, 556, **Anexa 2** (conținutul-cadru al proiectului pentru autorizarea construirii, PAC), **Anexa 3** (PAC simplificat: locuință unifamilială rurală P+M ≤ 150 m²) · Ordinul 975/2026, formularele (R3b) · R3, R9.
**Legat de**: [[MCA-DOC-NIVELURI-AUTORIZARE-ANEXA-2026-12-07]] (scara P0–P5) · [[MCA-DOC-MVP-PACHET-ANEXA-2026-12-07]] (planul până la 31 dec).

## 1. Ideea: clientul dă doar datele lui, restul e pregătit

Fiecare document de mai jos există o singură dată, ca **șablon** (text cu câmpuri, planșă cu cartuș, formular cu câmpuri). La o comandă nouă se umplu din trei surse:

| Sursă | Ce conține | De unde vine |
|---|---|---|
| **A. Dosarul clientului** | nume, CNP, act de identitate, domiciliu, e-mail; nr. cadastral, carte funciară, suprafața terenului; adresa; poze cu terenul | un singur formular în aplicație, refolosit la toate pachetele (date personale → GDPR, păstrate doar cât e nevoie) |
| **B. Datele locului** | rural/urban, intravilan, zonă metropolitană, zonă protejată, PUG/UTR, distanțe minime, rețele existente | întrebările din PermitTracker (există) + certificatul de urbanism dacă îl are |
| **C. Proiectul** | tip anexă, modul (jos / standard), amenajare, fundație (tălpi / **piloți înșurubați** / radier), materiale, culori, instalații | aplicația (există: 5.17, Configure, Technical) |

Omul (noi sau arhitectul partener) **doar verifică și semnează**. Timpul pe comandă e ce costă (R3b: peste ~20 min de lucru manual, prețurile mici nu mai merită).

**Fundația, 3 variante în toate pachetele** (decis Costin, 8 dec): **(a) tălpi / plăci așezate, fără excavare** — implicit P2 · **(b) piloți înșurubați** — P2 doar cu răspunsul scris al primăriei (cerere art. 295 (9)), altfel P3 · **(c) radier sau fundație de beton** — P3 / P4.

## 2. Matricea pe pachete

Legendă efort pe comandă: 🟢 automat (verificare ≤ 15 min) · 🟡 automat + verificare de specialist (1–3 h) · 🔴 lucru extern (teren, studii, avize: zile–săptămâni).

### P0 Concept (fără traseu legal)

| Tip | Conținut | Efort |
|---|---|---|
| Desenat | plan 1:50 indicativ cu mobilier · 3D · randări | 🟢 există |
| Scris | fișă tehnică (dimensiuni, materiale) · cost estimat · traseul probabil de autorizare | 🟢 există |
| Client dă | nimic obligatoriu | — |

### P1 / P2 Fără formalități (art. 299 (2) b) 4 și c)) — **MVP 31 dec**

| Tip | Conținut | Efort |
|---|---|---|
| **Scris** | 1. Borderou (lista pieselor) · 2. **Memoriu tehnic simplificat**: descriere, încadrarea în art. 299 (2) c) punct cu punct, soluția constructivă, materiale și finisaje, instalații (dacă are) · 3. **Fișa de conformitate art. 299** (rural, ≤ 20 m² cumulat cu celelalte anexe, 2,5 m, fără fundație, demontabilă, lemn/metal, PUG/RLU) — semnată de client · 4. Listă de materiale cu cantități + **declarațiile de performanță** ale materialelor (CE) · 5. Instrucțiuni de montaj (pe etape, cu poze 3D) · 6. Instrucțiuni de exploatare și întreținere · 7. **Model proces-verbal de recepție la terminarea lucrărilor** (beneficiar + constructor, art. 299 (5)) · 8. **Cartea tehnică** (cuprins art. 530 + documentele de mai sus) · 9. Ghid: înscrierea în Registrul Național al Construcțiilor de către beneficiar / copia la ISC până pornește registrul · 10. *Varianta (b) piloți*: **cerere către primărie de încadrare** (art. 295 (9)) | 🟢 |
| **Desenat** (cartuș pe fiecare planșă) | 1. Plan de situație schematic pe planul cadastral (anexa față de limite și de casă, cu distanțe) · 2. Plan parter 1:50 cotat · 3. Plan fundare 1:50 (varianta a / b) · 4. Secțiune 1:50 (înălțimea 2,5 m arătată) · 5. Patru fațade 1:50 cu materiale și culori · 6. Plan acoperiș · 7. Detalii 1:10–1:20: perete, îmbinare modul–fundație, ancorare la vânt, racord acoperiș · 8. Schemă electrică simplă (dacă are) · 9. Vedere 3D / randare | 🟢 desenele 2–6 există (`technical/drawings/`); lipsesc 1, 7 (parțial), cartușul, setul PDF |
| Formulare | — (nu se depune nimic) | — |
| Avize / studii | — | — |
| Semnături | client (fișa de conformitate); proiectantul: legea nu cere (art. 299) ❓ arhitect partener | — |
| **Client dă** | A: nume, adresă, nr. cadastral · B: confirmă rural + în afara zonei protejate + nicio altă anexă care să treacă de 20 m² · poze teren | 🟢 |

### P3 Notificare — anexă (art. 294 (2) a) (i): ≤ 50 m² cumulat, cu fundație, rural intravilan, nu în zonă metropolitană)

Ordinul 975 nu definește conținutul „proiectului tehnic de execuție cu conținut simplificat” ❓. **Propunere prudentă**: îl facem după Anexa 3 CATUC (structura PAC simplificat), cu detaliile de execuție în plus.

| Tip | Conținut | Efort |
|---|---|---|
| **Formulare** | **F-NOT_01** precompletat (secțiunile 1–9; R3b §3) · **F=02** panoul de identificare a investiției (art. 298 (5)) · **F-NOT_07** la final (data începerii, finalizării, recepția cu reprezentantul primăriei) · model PV recepție (executant + beneficiar + primărie, art. 298 (6)) | 🟢 |
| **Scris** (proiect simplificat) | 1. Foaie de capăt + **lista și semnăturile proiectanților** · 2. Borderou · 3. **Memoriu-sinteză arhitectură** (Anexa 3 pct. 7): funcțiune, suprafața terenului din CF, suprafețe construite și desfășurate, **POT și CUT existent/propus**, soluții, materiale, finisaje, exigențe de calitate, sistem constructiv, utilități, colectarea deșeurilor · 4. Memoriu structură (lemn, fundație, încărcări zăpadă/vânt pe zonă) · 5. Memoriu instalații (dacă are) · 6. Listă materiale + declarații de performanță · 7. Program de control al calității pe faze ❓ | 🟡 arhitect + inginer verifică și semnează |
| **Desenat** (cartuș F_01, cu TNA și semnături) | 1. Plan de încadrare în zonă · 2. Plan de situație existent · 3. Plan de situație propus (cotat, distanțe, ±0,00, cote teren) · 4. Planuri 1:50 cu funcțiuni · 5. Plan acoperiș · 6. Fațade **cu materiale și cromatică** · 7. Secțiuni cu profilul terenului · 8. Plan fundații + detalii · 9. Planuri structură (pereți, planșee, acoperiș) · 10. Instalații (electrice, sanitare dacă are) · 11. **Încadrare în vecinătate** (fotomontaj / randare pe poza terenului) | 🟢 1, 4–7, 11 aproape gata; 🟡 2–3 (fără topo, pe plan cadastral ❓), 8–10 |
| **Anexe la F-NOT_01** | dovada titlului (extras CF) · proiectul simplificat · dovada plății taxei (½ din cota de autorizare, art. 313) · aviz cultură doar în zone protejate (nu e cazul P3) | client: CF · 🟢 calcul taxă |
| Semnături | **arhitect cu drept de semnătură (TNA) + inginer constructor** (art. 295 (4)); beneficiarul pe F-NOT_01 | 🟡 partener |
| **Client dă** | tot din P2 + **CNP, act de identitate, domiciliu** · extras CF · plan cadastral · poze | 🟢 |
| După | aprobare tacită 15 zile lucrătoare → start după încă 15 zile calendaristice → 3 ani termen (art. 296) | — |

### P3-Casă: locuință unifamilială parter ≤ 150 m² prin notificare (art. 294 (2) a) (ii)) — **de pregătit pentru 2027**

Cerut de Costin pe 8 dec: „poate fi cerere mare dacă o facem cum trebuie”. Condiții ✅: rural **intravilan**, o singură locuință, parter sau demisol + parter, fără subsol, ≤ 150 m² desfășurat, acces și lot propriu, în afara zonelor protejate; pe **proiect-tip** (de la autorități, din concurs cu OAR) **sau proiect individual** făcut de arhitect + structurist + instalații; respectă **Ghidul OAR pentru specificul rural**; **avizat de arhitectul-șef de județ**.

| Tip | Conținut în plus față de P3 | Efort |
|---|---|---|
| Formulare | F-NOT_01 cu **A.2** bifat (proiect individual / proiect-tip) | 🟢 |
| Anexe obligatorii (R3b §4) | **studiu geotehnic** · **studiu topografic** · **aviz arhitect-șef județ** | 🔴 geotehnician, topograf autorizat, drum la județ |
| Scris | memoriu complet arhitectură (Anexa 3 pct. 7) · memoriu structură **cu calcul** · memorii instalații (sanitare, termice, electrice) · justificarea încadrării în Ghidul OAR rural ❓ · performanța energetică ❓ (de verificat ce cere legea pentru o locuință nouă) | 🟡 |
| Desenat | tot ce e la P3 pentru 2–5 module + **proiect de împrejmuire** (Anexa 3 pct. 1 f), 8 c)) · plan branșamente și racorduri (Anexa 3 pct. 4) · planuri structură și instalații complete | 🟡 |
| Avize de rețea | branșamente apă / canal / electric / gaz ❓ (formularul nu le cere; furnizorii le cer la branșare) | 🔴 |
| Client dă | tot din P3 + acces la teren pentru topo și geo + preferințe (camere, buget) | — |

De ce merită: în loc de certificat de urbanism + avize + autorizație (luni), notificare + aviz de la arhitectul-șef de județ. Un **set de 3–5 proiecte ModulCA „tip”** (2, 3, 4 camere) gândit după Ghidul OAR rural ar putea fi refolosit cu adaptări mici ❓ (de vorbit cu arhitectul partener).

### P4 Autorizație de construire (orașul, zone protejate, zone metropolitane rurale, tot ce nu intră mai sus)

**Etapa 1 — Certificatul de urbanism (CU)**

| Tip | Conținut | Efort |
|---|---|---|
| Formular | **F_CU_04** cerere CU pentru construire, precompletat | 🟢 |
| Anexe | plan de încadrare · plan de situație / extras din planul cadastral · extras CF ≤ 30 zile · dovada taxei CU | client: CF, plan cadastral (OCPI) |
| Rezultat | CU cu **lista avizelor și acordurilor** cerute | 🔴 primăria, ≤ 30 zile ❓ |

**Etapa 2 — Avize (după CU)**: lista vine din CU; aplicația face lista de lucru și cererile tip. Cele mai dese la o casă / anexă ❓: alimentare cu energie, apă-canal, gaz, telecomunicații, salubritate · mediu (APM) · sănătate publică (DSP) · ISU (rar la locuință) · cultură (zone protejate) · drumuri (acces din drum județean/național) · Comisia de acord unic unde există (art. 296 (1) c). 🔴

**Etapa 3 — PAC + cererea de autorizare** (Anexa 2 ✅; la locuința rurală P+M ≤ 150 m², Anexa 3 ✅)

| Tip | Conținut | Efort |
|---|---|---|
| Formulare | **F_A_01** cerere AC · **F_A_03** declarație pe propria răspundere · apoi **F_A_08 / F_A_09** anunț început lucrări (primărie / ISC) · **F_A_10 / F_A_11** anunț terminare | 🟢 |
| Scris | foaie de capăt, lista proiectanților · memoriu tehnic arhitectură (Anexa 2 pct. 1.4.2 a–k: teren, lucrări, soluții, accesul din drum, parcare, utilități, deșeuri, vecinătăți, mediu) · memorii de specialitate (structură, instalații) · documentație geotehnică **verificată** · breviar de calcul (doar CC3/CC4, nu e cazul nostru ✅) · expertiza influenței asupra vecinătăților (dacă e cazul) | 🟡 |
| Desenat | plan de încadrare (1:25.000–1:1.000) · **plan situație existent și propus în Stereo 70, vizat OCPI**, cu 2 poze · plan rețele subterane / branșamente · planuri toate nivelurile, acoperiș, fațade, secțiuni · inserția în sit (grafic + foto) · structură și instalații de principiu (CC2/CC3) | 🟢 arhitectură · 🔴 topo vizat OCPI |
| Anexe | CU · avizele din CU · extras CF · dovada OAR (timbrul de arhitectură) · taxe | 🔴 |
| Verificare | verificarea tehnică a proiectului de verificatori atestați, pe cerințe ❓ (de confirmat ce se cere la o anexă / casă mică) | 🔴 |
| Semnături | arhitect (TNA), ingineri pe specialități, verificatori; beneficiar | 🟡 |
| Pe șantier | diriginte de șantier ❓ · asigurările executantului (art. 556 alin. 7–8, prezentate la început) · recepție · carte tehnică · intabulare | 🔴 |

## 3. Ce trebuie construit o singură dată (șabloanele)

| Șablon | Folosit în | Avem |
|---|---|---|
| Cartuș F_01 (Ordin 975), cu câmpuri TNA / semnături | P2–P4 | ❌ |
| Set planșe A3 → un PDF cu borderou | P2–P4 | 🟡 desene separate |
| Plan de situație pe planul cadastral (import imagine / coordonate) | P2–P4 | ❌ |
| Fotomontaj randare pe poza terenului | P3–P4 | 🟡 randări img2img |
| Memoriu tehnic simplificat P2 + fișa art. 299 | P2 | ❌ |
| Memoriu-sinteză Anexa 3 (POT, CUT, suprafețe calculate) | P3–P4 | ❌ (suprafețele există în `computeProjectCost`) |
| Memoriu structură lemn (zăpadă/vânt pe județ) | P3–P4 | ❌ (R7 straturi) |
| Formulare precompletate F-NOT_01, F-NOT_07, F=02, F_CU_04, F_A_01, F_A_03, F_A_08–11 | P3–P4 | ❌ (câmpurile în R3b §8) |
| PV recepție, carte tehnică, instrucțiuni montaj / exploatare | P2–P4 | ❌ |
| Calculator taxe (CU, notificare ½, AC, cote ISC, OAR) | P3–P4 | ❌ ❓ cote de citit (art. 313, Codul fiscal 474) |
| Dosarul clientului (formularul A) | toate | ❌ |
| Lista de avize după loc (B) | P4 | ❌ |

**Ordinea de construit** (urmează planul MVP): W50–W51 cartuș + set PDF + plan de situație + memoriu P2 + fișa art. 299 + dosarul clientului → W52 PV recepție, carte tehnică, cerere art. 295 (9), montaj → W53 test 4 pe P2 → ian. 2027 P3 (formulare + memorii + semnătura partenerului) → P3-Casă și P4 după.

Fișierele legale se scriu **în română** (merg la autorități românești); interfața rămâne RO/EN/NL.

## 4. Încă deschis (❓)

1. Conținutul minim al „proiectului tehnic cu conținut simplificat” la notificare (ordinul nu-l dă) → arhitect partener.
2. La P3 anexă: plan de situație în Stereo 70 / topo obligatoriu sau ajunge planul cadastral?
3. Verificarea tehnică a proiectului (verificatori atestați) la anexe și la casa de ≤ 150 m²: când e cerută?
4. Performanța energetică pentru casa nouă de ≤ 150 m² (certificat / nZEB) — ce se cere și când.
5. Dirigintele de șantier la notificare și la autorizație pentru construcții mici.
6. Cotele exacte de taxe (art. 313, Codul fiscal art. 474, timbrul OAR).
7. Ghidul OAR pentru specificul rural: de citit înainte de P3-Casă.
