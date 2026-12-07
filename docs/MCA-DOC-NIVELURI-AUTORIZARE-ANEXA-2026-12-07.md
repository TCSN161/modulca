# Nivelurile de autorizare pentru anexe și ce oferă ModulCA pe fiecare

**Scris**: 7 dec 2026, 1.07 MAIN, la cererea lui Costin · **Stare**: ciornă, **nu e aviz juridic, necitit de arhitect** · prețurile sunt în folderul privat (`3-livrabile/anexe/R3c-…`).
**Sursă**: textul CATUC din repo (`docs/references/catuc/catuc-169-2026-text.md`), art. 295, 296, 299; R3, R3b, R9 din `docs/research/`.
Semne: ✅ = citit în text · ❓ = neclar sau de confirmat cu arhitectul partener.

## 1. Răspunsul scurt

**Da, există un nivel fără semnătura arhitectului**: anexa „fără nicio formalitate” (art. 299 alin. 2 lit. c). Legea nu cere depunere și nu cere semnătură ✅. Cere însă trei lucruri ✅:
- respectarea PUG / regulamentului local, a normelor de calitate și a Codului civil (alin. 3);
- **recepție obligatorie** la final, înscrisă **împreună cu proiectul de execuție** în cartea tehnică și în Registrul Național al Construcțiilor (alin. 5);
- răspunderea e a beneficiarului **în solidar cu proiectanții și executanții** (alin. 4) → dacă documentația e a noastră, răspundem și noi ❓ (asigurare + Termeni).

**De la notificare în sus, semnătura e obligatorie**: art. 295 alin. 4 ✅ cere „proiect tehnic de execuție cu conținut simplificat realizat de … arhitecți cu drept de semnătură, ingineri constructori …”.

## 2. Scara, de la simplu la complex

| Pachet | Traseu | Când se aplică (pe scurt) | Depunere la primărie | Semnătură | Ce livrează ModulCA |
|---|---|---|---|---|---|
| **P0 Concept** | — (nu se construiește încă) | oricine vrea să vadă și să-și facă o idee | nu | nu | design 3D, amenajare, randări, cost estimat, traseul probabil |
| **P1 Fără formalități — terasă / pergolă** | F2, art. 299 (2) b) 4 ✅ | terase exterioare **demontabile** și pergole, în proprietate, în afara zonelor protejate; textul nu pune limită de suprafață și nici condiția „rural” ❓ | nu | nu cere ✅ | pachet de execuție + montaj + fișă de conformitate + model proces-verbal de recepție |
| **P2 Fără formalități — anexă** | F1, art. 299 (2) c) ✅ | **doar mediul rural**, lângă o locuință unifamilială, **≤ 20 m² cumulat**, **înălțime 2,5 m**, **fără fundație**, provizorie, demontabilă, lemn sau metal, cu PUG/RLU respectate | nu | nu cere ✅ (răspundere solidară cu proiectantul) | ca P1 + verificarea condițiilor pe teren + carte tehnică (schelet) + ghid pentru Registrul Național al Construcțiilor ❓ |
| **P3 Notificare** | art. 294–297 ✅ (R3: rural intravilan, în afara zonelor protejate; N2 = baie/spațiu tehnic ≤ 25 m² în clădire existentă) | anexe care trec de condițiile F1 (de ex. modul standard ~3 m, fundație) | **da**: F-NOT_01 + proiect simplificat + taxă (½ din cota de autorizare) | **da**: arhitect cu drept de semnătură + inginer ✅ | F-NOT_01 precompletat + proiect simplificat **gata de semnat** + lista actelor; semnătura prin arhitectul partener (din 2027) |
| **P4 Autorizație de construire** | art. 259 + Anexa (PAC simplificat pentru P+M ≤ 150 m²) ✅ | **orașul**, zone protejate, tot ce nu intră mai sus | **da**: CU (F_CU_04) → avize → PAC → F_A_01; apoi anunțuri de început/sfârșit (F_A_08–11) | **da**: arhitect + ingineri; dirigintele de șantier ❓ | cerere CU precompletată, schelet PAC, lista avizelor din CU, coordonare; semnături prin parteneri |
| **P5 Mai mult de o anexă** | autorizație | case, 2+ module, spații comerciale | da | da | straturi adăugate peste P4 (structură, instalații, energie, avize complete) — 2027 |

**Atenție la promisiuni**: P1 și P2 nu înseamnă „fără reguli”. Amenzi fără notificare: 5.000–50.000 lei; fără autorizație: 50.000–1.000.000 lei (art. 357 (4)). Aplicația spune mereu „traseu probabil; certificatul de urbanism decide”.

## 3. Ce e modular (același nucleu, straturi peste)

```
Nucleu (toate nivelurile)    date proiect · desene 1:50 · 3D/randări · listă materiale · cost
 + strat P1/P2               fișă conformitate art. 299 · montaj · PV recepție · carte tehnică
 + strat P3                  F-NOT_01 · proiect simplificat (cartuș F_01, semnături) · taxe
 + strat P4                  F_CU_04 · schelet PAC · avize · F_A_01 · F_A_08–11
 + strat P5                  multi-modul · structură · instalații · energie
```

În cod: `src/features/permit-package/` (propus), un fișier per strat; fiecare strat declară ce cere (date, semnături) și ce produce (PDF-uri). Traseul din PermitTracker alege straturile.

## 4. Ordinea pentru MVP (până la 31 dec)

1. **P0 + P2** primele: se pot vinde fără arhitect, cu modulul jos (≤ 2,5 m, acoperiș plat) deja în aplicație.
2. **P1** (terasă / pergolă) din același strat.
3. **P3** „gata de semnat”: totul generat, semnătura vine cu arhitectul partener după 15 ian 2027.
4. **P4** după MVP (W1–W2 2027).

## 5. De confirmat cu arhitectul partener (❓)

1. „Fără fundație”: șuruburile de fundare / blocurile de beton puse pe teren se încadrează?
2. Cine înscrie proiectul de execuție P2 în Registrul Național al Construcțiilor și cine îl întocmește (are nevoie de semnătură, deși legea nu o cere explicit la art. 299)?
3. Răspunderea solidară (art. 299 alin. 4): ce asigurare de răspundere profesională ne trebuie dacă ModulCA e „proiectantul”?
4. Modulul ca produs: e nevoie de agrement tehnic sau de declarație de performanță pentru modulul de lemn?
5. P1: chiar nu există limită de suprafață pentru terase demontabile și pergole?
6. Distanțele față de vecini din Codul civil (art. 612 și următoarele) pentru anexele fără acte.
