# Idei Costin (10 dec 2026): poziția ușii; vederi + randare într-un singur loc

**Scris de**: 1.07 MAIN. **Stare**: propunere pe etape, de aprobat de Costin. Principii: modular, nedistructiv, o singură sursă de date, consum mic.

## 1. Ușa: poziție și sens de deschidere

**Azi:** layout-ul știe doar **pe ce perete** e ușa (`doorSide` în `layouts.ts`), iar regulile verifică deschiderea (`doorSwing`, `doorSwingOut`). Poziția pe perete e fixă, la mijloc. Pachetul P2 a pus-o la colț doar în desene (5.27), deci aplicația și PDF-ul nu spun același lucru.

**Propunere:** ușa devine o dată a peretelui, citită de plan, 3D și P2.
- `poziție`: stânga / centru / dreapta, aliniată la grila panoului sandviș (montanții de la 0,20 / 0,65 / 1,25 / 1,85 / 2,35 m). O ușă de 90 cm încape între montanți, fără tăieturi în panou.
- `deschidere`: spre interior / spre exterior.
- `balamale`: pe stânga / pe dreapta.
- **Automat din layout**: fiecare preset își alege poziția care îl ajută (birou → colț, ca să încapă biroul; saună → spre exterior, regula existentă `doorSwingOut`; baie → după obiecte).
- **Se poate muta manual** în pasul Design: clic pe perete, apoi „Ușă: stânga / centru / dreapta”, „Deschidere: interior / exterior”. Regulile verifică imediat dacă mobila mai încape.
- **Nedistructiv**: proiectele vechi fără câmpul nou rămân „centru, spre interior”, adică exact ce văd azi.
- Aceeași regulă se aplică după aceea și ferestrelor (familiile de pereți: plin / fereastră / ușă / deschis).

## 2. Plimbarea și randarea într-un singur loc

**Azi:** Walkthrough (plimbare) și Render sunt pași separați. Vizualizatorul cu 4 vederi (5.20, planul din 4 dec) e deja gândit ca un singur loc 3D cu vederile plan, exterior, interior și structură.

**Propunere pe etape:**

| Etapa | Ce | Când |
|---|---|---|
| **E1** (cu 5.20) | Vizualizatorul primește vederile **plan (de sus), fațadă / lateral, secțiune, axonometrie** pe lângă exterior / interior / structură. Un buton **„Salvează pentru randare”** păstrează în proiect camera + vederea (doar date: poziție, direcție, tip vedere). | acum |
| **E2** | Pasul **Render** afișează lista vederilor salvate și le randează exact pe ele (motorul existent Cloudflare klein, 3–7 s, 0 €; 2–4 variante pe vedere, după studiul 5.26). | după 5.20 |
| **E3** | **Plimbarea** devine un mod al vizualizatorului („mergi prin modul”), cu același buton „Fă o poză / salvează pentru randare”. Pasul Walkthrough rămâne, dar trimite în vizualizator. Nimic nu se șterge. | după E2 |
| **E4** | Unim pașii în fluxul de 14 pași (Walkthrough + Render → „Vizualizare și randare”), cu redirecționări de la adresele vechi. | după MVP, cu date de utilizare |

**De ce așa:**
- fiecare etapă e utilă singură și se poate opri oricând;
- vederile salvate sunt date mici în proiect, nu imagini;
- randarea costă doar când omul o cere;
- desenele P2 (plan, fațade, secțiune) și vizualizatorul pot folosi aceleași definiții de vederi.

## 3. Ordinea propusă

1. **Ușa (secțiunea 1)**: o sesiune mică în `src/features/design/` (layouts, rules, design UI, 3D-ul ușii, desenele P2). Se poate face înainte de 5.20, ca 5.20 să arate deja ușa la locul ei.
2. **5.20 cu E1**: vizualizatorul cu vederile în plus + „Salvează pentru randare”. Pornește după ce termină 3.18 (modelele E1, Blender) și după ușă, ca să nu lucreze două sesiuni pe aceleași fișiere 3D.
3. **E2**, apoi **E3**, apoi **E4** după MVP.
