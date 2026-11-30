# Retrospectivă — noiembrie 2026 (19–30 nov, după reboot)

**Scris de**: 1.06 MAIN, Lun 30 nov · **Citit de**: Costin (5 min) · următoarea: retro decembrie (după beta, ~4 ian)
**Legat de**: [[MCA-DOC-SESSION-MAP]] · [[MCA-DOC-WEEK-2026-W49-SCHEDULE]] · [[MCA-DOC-BETA-SMOKE-TEST]] · [[MCA-DOC-BUDGET-2026]]

## 1. Cifre

| Ce | Valoare |
|---|---|
| Commit-uri pe master (19–30 nov) | **238** (52 docs MAIN, restul cod + documente pe chat-uri) |
| Sesiuni numerotate | ~40, pe 10 chat-uri (1 MAIN … 10 Business) |
| Bug-uri din testul complet (1.03) | 39 găsite → **34+ reparate**, plus ST36–ST39 după aceea; testul 2 confirmă vineri 4 dec |
| Cost lunar fix | ≈ **€40** din plafonul de €50 (Claude Pro, ChatGPT Plus, domenii) |
| Bani noi pe AI în nov | ≈ $0,5 Anthropic API; OpenAI cu limită de $5; motoarele de randare pe gratuit (klein) |
| Baza Supabase | 50 / 500 MB |

## 2. Ce a mers bine (păstrăm)

1. **Harta sesiunilor + `NEXT-*.md`**: fiecare sesiune pornește la rece cu o pagină de context, iar MAIN nu mai ține totul în minte.
2. **Testul complet pe prod** (1.03) a dat lista de bug-uri concretă (ST01–ST39). Repararea pe chat-uri a mers repede.
3. **Commit-uri cu căi explicite**: nicio sesiune n-a mai luat fișierele alteia (lecția `ebae1cc` a ținut).
4. **Nopțile cu sesiuni în lanț** (27→28 nov): W49 s-a făcut aproape tot înainte de luni.
5. **Blender prin MCP**: mobilă la dimensiune reală în ~1 zi (3.10 → 3.11), 7 modele în 501 KB.
6. **Costin se loghează, Claude verifică**: consolele și prod s-au verificat fără parole în chat.

## 3. Ce n-a mers (schimbăm)

| Problemă | Efect | Regula nouă |
|---|---|---|
| 3–4 sesiuni deodată în W48 | Limita de utilizare atinsă, PC fără memorie | Max 2 deodată (3 doar cu Costin lângă PC) + **regula 9** (resurse PC) |
| Sesiuni pornite de alte sesiuni (6.02, 6.03) | Ieșite din plan | Doar MAIN pornește sesiuni (regula 2) |
| „Neverificat pe prod” rămas multe zile | Regresii prinse târziu (ST36) | Verificare pe prod a doua zi după un lot, nu doar vinerea |
| Repo public cu planuri de business | Strategia și sumele din acorduri au ajuns publice | Documentele de business stau în `modulca-private\` (29 nov); istoricul vechi rămâne |
| Login Google pe localhost ducea pe prod | Testele locale blocate ~30 min | `http://localhost:3000/**` adăugat în Supabase (29 nov) |
| CLAUDE.md învechit („2,4 m / 0,3 m”) | Sesiunile pornesc cu cifre greșite | De corectat la închiderea W49 (codul: 2,5 m / 0,25 m) |
| Componente 3D fără fallback WebGL | Pagina întreagă cădea (Sentry 28 nov) | Orice `<Canvas>` nou trece prin `shared/lib/webgl.ts` |

## 4. Lecții (scurt)

- **Un lot de noapte are nevoie de o verificare de dimineață**, altfel „gata în cod” ≠ „gata pe site”.
- **Sesiunile mecanice merg pe Sonnet** (link-uri, cercetare, benchmark-uri); Opus doar pentru cod și decizii.
- **Datele reale bat presupunerile**: mobila „neclară” era lipsa luminii (unlit), nu rezoluția (3.10).
- **Costin gândește mare, iar planul trebuie să rămână în trepte**: viziunea din 29 nov e pusă pe trasee A–F, cu beta-ul neatins.

## 5. Ce urmează (decembrie)

1. **Beta pe invitație 15 dec**: testul 2 (4 dec), pre-flight + backup baza (14 dec), lista de invitați (Costin, 10 dec).
2. **Traseul de mobilier**: etapa A (variante, 3.12 pornit azi) + B0 (surse reale).
3. **Reguli de amenajare** (2.12 → Chat 5 A0) și primele piese tiny-house.
4. **Venit**: anexele (saună, birou în grădină, casă de oaspeți) cercetate în W49–W50; afiliere Profitshare / 2Performant.
5. **Gărzi Supabase Free**: randările în Storage (Mie 2), accesare zilnică de sărbători (până pe 19 dec).
