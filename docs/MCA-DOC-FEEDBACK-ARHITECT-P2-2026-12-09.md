# Feedback de la un arhitect pe pachetul P2 (9 dec 2026)

**Primit de la**: Costin (conversație cu un arhitect; numele nu se scrie în repo). **Pe**: PDF-ul P2 de test (`docs/research/permit-package/5.24-*`, `samples-5.25/P2-*`). **Triere**: 1.07 MAIN.

## A. Se repară acum (sesiunea 5.27)

| # | Observația | Ce facem |
|---|---|---|
| A1 | Pag. 3 pct. 5 spune termoizolație **PIR**, pag. 5 „Anvelopă” spune **vată minerală 100 / 200** | O singură sursă: straturile din `tierBuildUps.ts` (R10), pe element (perete / pardoseală / acoperiș), în toate paginile |
| A2 | Pag. 3 spune „acoperiș plat”, planul de acoperiș spune „pantă 2 %” | Formulare unică: „acoperiș plat (terasă), pantă 1,5–2 % spre jgheab” |
| A3 | Plan 1:25: pereții ca hașură neagră | Pereții desenați pe straturi (cadru, izolație, panouri, finisaje), ca la 1:25 |
| A4 | Secțiunea fără straturi | Straturi pe pereți, pardoseală și acoperiș, cu indicații (etichete) |
| A5 | Secțiunea nu arată panta și apa pluvială | Pantă desenată + jgheab + 1–2 burlane (și pe fațade / plan acoperiș) |
| A6 | Planul parterului fără cote | Cote: exterior, interior, goluri, axe |
| A7 | Fațada sud: lipsește o linie punctată; ușa nedetaliată | Linia de deschidere (punctată) la ușă / fereastră + ancadrament / căptușeală exterioară |
| A8 | Ușa mai pe lateral ca să încapă un birou mai mare | În presetul „birou de grădină”: ușa lângă colț, biroul pe peretele lung |
| A9 | 40 cm diferență de nivel la intrare: trebuie o treaptă | Treaptă / podest desenat la intrare (plan, fațadă, secțiune) până se decide B1 |
| A10 | Prezentare: o copertă cu 3D în culori de lemn și titlu mare; perspectivă, axonometrie, randări | Copertă cu imaginea 3D a proiectului + titlu; o pagină „Imagini” (perspectivă / axonometrie / randare) |
| A11 | Oamenii vor să știe de la început cât costă | Pagină „Cost estimativ” (din `computeProjectCost`), marcată orientativ, la început sau la final |

**Stare (sesiunea 5.27, 9 dec)**: A1–A11 implementate în generatorul P2 (`src/features/permit-package/`). Eșantion: `docs/research/permit-package/5.27-sample-MCA-2026-0001-P2.pdf` + capturi `5.27-p*.jpg`. Rămas: ușa la colț apare doar în pachet (planul și 3D-ul din aplicație încă o centrează); randarea pe pagina „Imagini” are cârligul `renderImage`, dar pagina pachetului nu o trimite încă; nivelul de finisaj pentru cost e „standard” până îl trimite pagina pachetului. B1–B4 se leagă automat (înălțimi din `moduleHeight.ts`, straturi din `tierBuildUps.ts`).

**Stare B1 (sesiunea 5.28, 9 dec)**: varianta **„jos îngropat”** este în aplicație și în pachetul P2: id `sunk` în `moduleHeight.ts` (2,20 m liber, −0,15 / +0,10, 2,50 m peste terenul natural, P2); alegerea înălțimii recomandă mereu varianta mai înaltă (jos → jos îngropat → mediu); lista de verificare a terenului din R11 §5 e în dosarul clientului și blochează vânzarea dacă lipsește sau nu trece (atunci recomandăm modulul mediu). Planșele arată cuva de pietriș, drenul, fusta, șorțul cu lacrimar și grătarul (A-02…A-05) și au planșa nouă **A-07, detaliu bază 1:10**; memoriul descrie baza, verificarea terenului și întreținerea. Treapta A9 nu mai apare la varianta îngropată. Eșantion: `docs/research/permit-package/5.28-sample-MCA-2026-0002-P2-ingropat.pdf` + capturi `5.28-p*.jpg`. Rămâne de confirmat de inginer (R11 §7).

## B. Decizii (Costin / inginer)

| # | Observația | Variante | Recomandare MAIN |
|---|---|---|---|
| B1 | Interior **1,90 m** e prea scund („nu sub 2,20”); casa mai jos față de teren (30–35 cm, nu 40) | (a) modulul **îngropat ~15 cm** (cu lopata, fără excavator, fără beton) + fără spațiu sub modul → liber ≈ 2,20 la 2,50 m peste teren; (b) pardoseală 20 + acoperiș 16 (−9 cm) → liber ≈ 1,99; (c) P2 rămâne „magazie / depozitare” la 1,90, iar birou / saună trec la modulul mediu (P3) | **(a) + (c)**: varianta „îngropată” ca opțiune pentru birou, cu întrebare la inginer (umezeala casetei în contact cu solul, membrană + drenaj, ventilare) și la jurist (2,50 m „de la teren” rămâne valabil; „fără fundație” = fără beton). Fără (a), birou → modulul mediu |
| B2 | Acoperișul cere mai multă termoizolație decât pereții: pereți 10 cm, acoperiș 15–20 cm | R10 are PIR 60 mm (≈ vată 100) | Acoperiș: PIR 100 sau vată 150–200; **crește grosimea acoperișului** (+4…+10 cm) → se leagă de B1. De decis după B1 |
| B3 | Pe acoperiș ar trebui **tablă** | EPDM (acum) / tablă fălțuită | EPDM pentru terasă plată (2 %); tabla cere pantă mai mare (≥ 3–5 % la fălțuit) → tablă la varianta cu acoperiș într-o apă |
| B4 | Fundația de pe mijloc poate nu e necesară, cele laterale ar fi suficiente | 2 sau 3 rânduri de reazeme | Întrebare pentru inginer (deschidere 2,80 m cu grinzi 5 × 20 la 62,5 → probabil 2 rânduri ajung) |
