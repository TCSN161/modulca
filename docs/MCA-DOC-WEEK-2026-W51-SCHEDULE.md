# W51 (Lun 14 – Dum 20 dec 2026): plan (ciornă)

Scris de **1.07 MAIN** joi 10 dec, ca pregătire pentru închiderea W50 de vineri (1.09). Se definitivează vineri după testul 3.
Ritm: **max 2 sesiuni în paralel cât e Blender deschis, 3 fără**. MAIN verifică fiecare PR (și în browser) înainte de unire. Costin unește PR-urile cu „bypass rules”.

## 1. Obiectivele săptămânii

1. **Pachetul P2 complet și verificat**: plan de situație + schemă electrică (5.30), a doua trecere a arhitectului pe PDF-ul corectat, test pe un **teren real** (testul 4).
2. **P2 se poate cumpăra** în modul TEST de la cap la coadă pe prod. Pornirea plăților reale se decide numai după ce e lămurită factura / TVA (e-Factura).
3. **Vizualizare și randare, etapa E2**: pasul Render randează vederile salvate în vizualizatorul 5.20 (motorul gratuit Cloudflare klein, 2–4 variante).
4. **Modelul real al modulului**: exporturile ArchiCAD pe module, comparate cu structura din Blender (`scripts/blender/module_structure.py`).

## 2. Zi cu zi (propunere)

| Zi | Sesiuni | Costin |
|---|---|---|
| **Lun 14** | MAIN: verifică pe prod #39 (vizualizatorul, cu „Structură” deblocată pe contul Premium) și PR-ul 5.30 · **5.31** E2: Render citește vederile salvate | Unește PR-urile rămase; export Supabase (înainte de 15 dec) |
| **Mar 15** | **4.09** factură + TVA + e-Factura pentru plata unică P2 (cercetare + întrebări pentru contabil; fără cod de plată live) · **5.32** P2: verificare cap-coadă pe prod în modul TEST (flag pornit doar pe durata testului) | Trimite PDF-ul P2 corectat arhitectului |
| **Mie 16** | **5.33** corecturi P2 după a doua trecere a arhitectului · deciziile B2 / B4 / atic, dacă vin răspunsuri | Răspunsuri: izolația acoperișului, reazemul din mijloc, atica |
| **Joi 17** | **Testul 4**: un teren real → anexă → pachet P2 + fotomontaj pe poza reală (continuarea 5.26) | Poza terenului + anexa dorită |
| **Vin 18** | **3.19** exporturile ArchiCAD pe module → actualizat modelul de bază din Blender · **9.05** Radar · **1.11** închidere W51 + plan W52 · resurse PC + curățenie worktree-uri | Exporturile ArchiCAD (modulul jos întâi) |
| **Sâm–Dum** | **6.0x** texte pe utilizare E1, dacă nu le-a făcut 5.10 · **E3** plimbarea ca mod al vizualizatorului (doar dacă E2 e unit) | — |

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
