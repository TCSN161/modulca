# R12 — Factură, TVA și e-Factura pentru plata unică P2

**Data:** 10 dec 2026 · **Sesiunea:** 4.09 (cercetare + design, fără cod de plată) · **Pentru:** Costin (MCA SRL) și contabil.
**Nu este consultanță fiscală.** Repo-ul este public: fără prețurile ModulCA aici (`[P]` = prețul încasat).

Legendă surse: **[O]** text oficial citit · **[S]** sursă secundară (site de contabilitate / presă / furnizor) · **[G]** cunoștințe generale, neverificate pe text în această sesiune.
Tot ce e marcat **⚠️ DCC** = *de confirmat cu contabilul*. Textul consolidat al Codului fiscal (titlul TVA) și al OUG 120/2021 **nu a putut fi citit** din sursa oficială, deci regulile românești de mai jos sunt [S] sau [G].

## 0. Recomandarea

1. **Stripe doar încasează.** Factura fiscală o emite un program românesc cu API și trimitere în SPV. `invoice_creation` și Stripe Tax rămân oprite pentru P2.
2. **Program:** cel pe care îl folosește deja contabilul, dacă are API; altfel **Oblio** (ieftin, API cu storno, e-Factura și cheie de idempotență).
3. **Câte o factură pentru fiecare plată** (persoană fizică sau firmă), în EUR cu echivalentul în lei la cursul BNR, serie separată pentru web, trimisă în e-Factura în aceeași zi. CNP-ul nu se cere: se trec 13 zerouri.
4. **TVA:** după datele din repo, MCA SRL este **neplătitoare de TVA** (art. 310) → fără TVA pe factură. P2 = serviciu legat de un teren din România → fără OSS.
5. **Plățile reale rămân oprite** până când: contabilul răspunde la §8, programul e conectat la SPV, factura automată și storno sunt testate, iar acordul de renunțare la retragere e pe pagină.

## 1. TVA: MCA SRL plătitoare sau nu

În repo (`docs/COMPANY_INFO.md`, `src/shared/config/company.ts`, aprilie 2026): **neplătitoare, art. 310**. ⚠️ DCC că e încă așa.

| | A. Neplătitoare (art. 310) — presupunerea de lucru | B. Plătitoare de TVA |
|---|---|---|
| Prețul `[P]` | tot `[P]` e venit | `[P]` include TVA: bază = `[P]` / 1,21, TVA = `[P]` × 21/121 |
| Cota | — | 21 % (cota standard de la 1 aug 2025) [G] ⚠️ DCC |
| Mențiune pe factură | „Neplătitor de TVA — regim special de scutire, art. 310 Cod fiscal” | cota și valoarea TVA, **TVA obligatoriu și în lei** [S] |
| Declarații TVA | D300 nu; vezi „cod special” mai jos | D300, D394, D390 după caz [G] |
| Plafon | **395.000 lei / an** de la 1 sept 2025 (OG 22/2025) [S] | — |
| La depășire | înregistrare imediată; tranzacția care depășește plafonul intră deja la TVA [S] ⚠️ DCC | — |

Plafonul numără toată cifra de afaceri a firmei (arhitectură + abonamente + pachete), nu doar vânzările online. ⚠️ DCC

**Cod special de TVA (art. 317), chiar dacă firma e neplătitoare.** Serviciile cumpărate de la firme din alte state UE (comisioane Stripe din Irlanda, hosting, unelte) pot cere cod special, D301 și D390; TVA-ul se plătește în România [S]. Comisionul de procesare a plății poate fi scutit (serviciu financiar), alte servicii Stripe nu [G]. ⚠️ DCC — tot aici: certificatul de rezidență fiscală al furnizorilor străini (altfel se poate cere impozit pe veniturile nerezidenților) [S].

## 2. Ce fel de serviciu este P2 și unde se taxează

| Citirea | Argument | Loc de taxare |
|---|---|---|
| **1. Serviciu legat de un bun imobil** (recomandată) | Regulamentul UE 282/2011, art. 31a alin. (2) a): planuri pentru o clădire destinată **unui anumit teren**, chiar dacă nu se mai construiește [O]. P2 are beneficiarul, adresa terenului, numărul cadastral. | **Unde e terenul** (art. 278 alin. (4) a) Cod fiscal) [S] |
| 2. Serviciu furnizat electronic (ESS) | PDF generat automat, intervenție umană minimă (art. 7 din același regulament) [O] | B2C: statul cumpărătorului, peste pragul de 10.000 €/an (OSS); sub prag, România [S] |

Art. 31a alin. (3) a) exclude planurile care **nu** sunt pentru un anumit teren [O]; P2 este pentru un teren anume. Regula imobilelor este specială și are întâietate față de regula ESS [G]. ⚠️ DCC

Consecințe cu citirea 1 (P2 se vinde doar pentru terenuri din România):

| Cumpărător | Neplătitor TVA | Plătitor TVA |
|---|---|---|
| Persoană fizică RO | factură fără TVA | TVA RO 21 % |
| Firmă RO | factură fără TVA | TVA RO 21 % |
| Persoană fizică din alt stat (diaspora, UE) | fără TVA | TVA RO 21 % |
| Firmă din alt stat UE | fără TVA | TVA RO 21 % (fără taxare inversă) ⚠️ DCC |

**OSS și pragul de 10.000 € nu se aplică la P2** cu citirea 1. Se aplică la abonamente, credite de randare și un eventual pachet **generic** (fără teren), care sunt ESS (vezi `2026-12-10-addon-price-structure.md` §6). Pragul de 10.000 € însumează toate vânzările ESS și la distanță către persoane fizice din alte state UE.

## 3. Factura

**Câmpuri** (art. 319 alin. (20)) [S]/[G] ⚠️ DCC lista completă:
- serie și număr unic; data emiterii; data prestării / încasării, dacă diferă;
- vânzător: denumire, adresă, CUI, nr. registrul comerțului (și capital social, ca la orice factură de SRL);
- cumpărător: nume / denumire, adresă; la firme și CUI;
- denumirea serviciului, cantitate, preț unitar, reduceri (preț de lansare, Premium);
- baza, cota și TVA în lei (doar plătitor) **sau** mențiunea de scutire (neplătitor);
- recomandat: numărul comenzii și „achitat cu cardul, [data]”.

Din sept 2025, firmele scutite art. 310 pot emite și factură simplificată, dar tot trebuie trimisă în e-Factura [S]. Recomandare: factură completă, e la fel de ușor prin API.

**Emitere:** legal, cel târziu pe 15 a lunii următoare [G]; la noi, automat, la confirmarea plății.

**EUR sau lei:** factura poate fi în EUR; la plătitorii de TVA, TVA se scrie și în lei [S]. Cursul: ultimul curs BNR comunicat (sau BCE / banca de decontare), valabil la data exigibilității — la noi data plății [S]. Recomandare: factură în **EUR** (ca suma de pe card), cu cursul BNR și totalul în lei tipărite. Contabilitatea se ține în lei; diferența față de suma virată de Stripe în contul în lei e diferență de curs / cost de conversie. ⚠️ DCC

**Serie și numerotare:** serie dedicată vânzărilor web (ex. `MCAWEB`), numere consecutive date de program, nu de noi; seria stabilită prin decizie internă a administratorului [G] ⚠️ DCC. Comenzile TEST **nu** primesc niciodată număr din seria reală.

## 4. RO e-Factura în 2026

| Regulă | Conținut | Sursă |
|---|---|---|
| Cine | operatorii stabiliți în România, **și neplătitorii de TVA** | [S] |
| B2B | obligatoriu din 2024 | [S] |
| B2C | obligatoriu din 1 ian 2025 (amenzi din 1 iul 2025), pentru operațiuni cu loc în România | [S] |
| Termen | **5 zile lucrătoare** de la emitere (din 1 ian 2026, OUG 89/2025); nu mai târziu de 5 zile lucrătoare de la termenul legal de emitere | [S] |
| CNP lipsă | se trec **13 zerouri** (`0000000000000`) la identificatorul cumpărătorului; CNP-ul nu poate fi condiție pentru factură | [S] |
| Amendă netransmitere la termen | 1.000–2.500 lei (alte persoane juridice), 2.500–5.000 (mijlocii), 5.000–10.000 (mari) | [S] |
| În plus, doar B2B | 15 % din valoarea facturii (netrimisă; și la cumpărătorul care o înregistrează din altă sursă) | [S] |
| Legea 88/2026 (din 1 iun 2026) | e-Factura a devenit opțională pentru **furnizorii** identificați prin CNP — **nu schimbă nimic pentru un SRL** | [S] |

De confirmat ⚠️ DCC: persoană fizică **nerezidentă** (locul fiind România, pare să intre în B2C); firmă din alt stat, fără stabilire în România (obligativitate neclară); dacă amenda se aplică pe lună sau pe factură.

Practic: factura legală este XML-ul din SPV; clientului îi trimitem PDF-ul. E nevoie de acces SPV cu certificat digital calificat, ca programul de facturare să fie autorizat (o dată, apoi reînnoiri) [S].

## 5. Bon fiscal sau factură

Pentru plată online cu cardul, fără contact fizic, sursele secundare spun că **nu se emite bon fiscal**: documentul este factura (OUG 28/1999 nu tratează expres acest caz; exceptează comerțul la distanță cu livrare) [S]. Nu e o poziție oficială citită de mine. ⚠️ DCC — întrebare obligatorie.

## 6. Stripe sau program românesc

| | Stripe (Invoicing / Tax) | **Oblio** | SmartBill | FGO |
|---|---|---|---|---|
| Cost | Invoicing 0,4–0,5 % pe factură plătită; factura din Checkout are preț separat; Tax 0,5 % / 2 lei pe tranzacție [O furnizor] | 29 €/an, e-Factura inclusă [O furnizor] | de la 5,84 €/lună+TVA, dar **API doar în Platinum** (700 doc./lună) sau Gestiune Plus [O furnizor] | 25 / 57 / 140 lei pe lună (+TVA); API pentru magazine din Premium [O furnizor] |
| API factură + storno | da (document Stripe) | da: emitere, storno (`refund: 1`), anulare, `idempotencyKey` | API există; storno neverificat | API REST v2; storno neverificat |
| Trimitere în SPV | **n-am găsit nicio funcție** | da: automată (setare în cont) sau prin API, cu stare | automată în toate planurile | automată în toate planurile |
| Webhook / integrare | webhook-urile pe care le avem | webhooks (factură anulată, încasare); fără eveniment SPV → verificăm starea | nedocumentat în ce am citit | necitit |
| Mediu de test API | da | **nu am găsit** | nu am găsit | probă 30 zile |

De verificat la Oblio înainte de cumpărare: API-ul e inclus în abonamentul de 29 € (pagina oficială nu o spune clar; surse secundare spun că da); limita e de 30 de documente la 100 s.

**Stripe Tax nu e util pentru P2:** alege cota după adresa cumpărătorului, iar la noi contează unde e terenul; neplătitor = nimic de calculat. Două „facturi” (Stripe + program) ar încurca contabilitatea → Stripe trimite cel mult chitanța de plată.

## 7. Rambursări și storno

- Banii se returnează în Stripe; **factura nu se șterge**: se emite **factură storno** (valori negative, cu trimitere la factura inițială) și se trimite în e-Factura, același termen [S].
- Rambursare totală → storno total; parțială → storno parțial pe suma returnată.
- Cursul la storno = cel de pe factura inițială; diferența până la suma returnată e diferență de curs [G] ⚠️ DCC.
- Dispută (chargeback) pierdută: storno sau pierdere din creanță? ⚠️ DCC

**Dreptul de retragere (OUG 34/2014, consumatori):** 14 zile, pierdut la conținut digital doar dacă **înainte de plată** clientul cere expres livrarea imediată și confirmă că pierde dreptul [S]. Fără bifă, poate cere banii și după descărcare. Din **19 iunie 2026** (OUG 18/2026) contractele încheiate online trebuie să aibă și o **funcție online de retragere** ușor de găsit [S]. ⚠️ de confirmat cu un jurist (nu e întrebare fiscală).

## 8. Întrebări pentru contabil

1. MCA SRL este azi neplătitoare de TVA (art. 310)? Cât din plafonul de 395.000 lei e folosit în 2026 și ce intră în el?
2. Confirmați că P2 (documentație pentru o anexă pe un teren anume, generată automat, descărcată online) e **serviciu legat de bun imobil**, nu serviciu electronic? Și pentru cumpărători din alte state?
3. Avem nevoie de **cod special de TVA (art. 317)**, D301 / D390, pentru comisioanele Stripe și celelalte servicii din UE (hosting, unelte)? Ne trebuie certificate de rezidență fiscală de la furnizori?
4. La plata online cu cardul emitem **doar factură**, fără bon fiscal și fără casă de marcat? Pe ce temei?
5. Ce program de facturare folosiți și aveți nevoie să emitem în el? Are API? Dacă nu, e în regulă Oblio?
6. Ce serie propuneți pentru vânzările web și ce decizie internă trebuie semnată?
7. E bine: factură în EUR cu curs BNR din ziua plății și total în lei? Cum înregistrați comisionul Stripe, virările și diferențele de curs? Cont în EUR sau conversie în lei?
8. e-Factura B2C: 13 zerouri și fără CNP, în regulă? Cum procedăm la persoane fizice nerezidente și la firme din străinătate (se trimit în SPV)?
9. Storno la rambursare totală / parțială: ce curs? Ce facem la un chargeback pierdut?
10. Textul exact al mențiunii de scutire și al denumirii serviciului pe factură? CAEN 7111 acoperă vânzarea online a documentației (și abonamentele aplicației)?
11. Cine verifică lunar că toate plățile Stripe au factură și că toate sunt acceptate în SPV?

## 9. Design tehnic (neimplementat)

### 9.1 Unde se leagă

```
checkout  (/api/packages/checkout)   validează datele de facturare + acordul, le salvează lângă comandă
   │  Stripe Checkout (neschimbat: fără invoice_creation, fără automatic_tax)
   ▼
plată → webhook checkout.session.completed  ─┐
        /api/packages/confirm               ─┴→ markOrderPaid  ("marked" | "already-paid")
                                              └→ ensureInvoice(orderId)   idempotent
                                                   → program de facturare → SPV
charge.refunded  → markOrderRefunded + ensureStorno(orderId, refundId, sumă)
cron zilnic      → reia ce a eșuat, citește starea SPV, alertă Sentry
```

- `ensureInvoice` se cheamă și la `"already-paid"`: dacă prima încercare a căzut, a doua cale o repară. Siguranța la dubluri: rând unic în baza de date + `idempotencyKey` = `inv-<orderId>` la program.
- Facturarea **nu blochează descărcarea**: eroarea se notează, nu se propagă în răspunsul `/confirm`; apelul se face după răspuns (la implementare, verificat în documentația Next din `node_modules`).
- Webhook-ul de azi tratează la P2 doar rambursarea **totală** (`charge.refunded === true`); pentru storno parțial trebuie citit `amount_refunded`.
- Cod nou propus: `src/features/permit-package/sales/invoicing/` (`provider.ts` interfață, `mock.ts`, `oblio.ts`, `issue.ts`, `buyer.ts`). Interfața permite schimbarea programului.
- Abonamentele (`invoice.paid`) au aceeași obligație: modulul se scrie ca să poată fi refolosit și mutat în `src/shared/`.

### 9.2 Date cerute la checkout

Formular scurt pe pagina `/project/[id]/package`, înainte de Stripe (numele precompletat din dosar; adresa de facturare **nu** e adresa terenului):

| Câmp | Persoană fizică | Firmă |
|---|---|---|
| tip cumpărător | obligatoriu | obligatoriu |
| nume / denumire | obligatoriu | obligatoriu |
| țară, județ, localitate, stradă + număr | obligatoriu (la București: sectorul) | obligatoriu |
| email | din cont | din cont |
| CUI (și nr. reg. com., opțional) | — | obligatoriu |
| CNP | **opțional; recomandat să nu fie afișat deloc la început** → 13 zerouri | — |
| bifa „vreau livrarea imediată, pierd dreptul de retragere” | obligatoriu | nu e necesară |

Județul și sectorul se aleg din listă (e-Factura cere coduri fixe) [G].

### 9.3 Baza de date (migrare nouă, numărul liber următor)

`018` spune „fără date personale în `package_orders`”, deci datele de facturare stau separat:

- `package_billing`: `order_id`, date cumpărător (jsonb), `consent_at`, versiunea textului acceptat.
- `package_invoices`: `order_id`, `kind` (`invoice` | `storno`), `stripe_ref` (payment intent / refund), `status` (`to_issue` | `issued` | `sent_spv` | `accepted` | `error`), serie, număr, id la program, sumă, monedă, curs BNR, `livemode`, mesaj de eroare, încercări; **unic** pe (`order_id`, `kind`, `stripe_ref`).
- RLS ca la `package_orders`: scriere doar service role; clientul își citește facturile.
- Păstrare pe durata legală a documentelor contabile, chiar după ștergerea contului (`on delete set null`); de actualizat pagina de confidențialitate (programul de facturare = nou procesator de date).

### 9.4 Variabile de mediu

| Variabilă | Rol | Implicit |
|---|---|---|
| `PACKAGE_SALES_ENABLED`, `PACKAGE_SALES_ALLOW_LIVE` | existente | oprite |
| `INVOICING_ENABLED` | pornește emiterea | `0` |
| `INVOICING_PROVIDER` | `mock` \| `oblio` | `mock` |
| `INVOICING_SERIES` | seria web | — |
| `INVOICING_VAT_PAYER`, `INVOICING_VAT_RATE` | cazul A / B din §1 | `0`, — |
| `OBLIO_API_EMAIL`, `OBLIO_API_SECRET` | chei (doar server, puse de Costin în Vercel) | — |

Reguli de siguranță:
- comandă cu `livemode = false` → **întotdeauna** `mock` (programul nu are mediu de test: un apel real ar crea o factură reală, trimisă la ANAF);
- cheie live + `INVOICING_ENABLED` oprit sau neconfigurat → checkout refuzat (nu încasăm fără să putem factura).

### 9.5 Teste înainte de plăți reale

Plată TEST → un singur rând de factură chiar dacă webhook și `/confirm` vin amândouă; program căzut → descărcarea merge, cronul reia; rambursare totală și parțială → storno; o factură reală de probă (sumă mică, proprie), acceptată în SPV, apoi stornată — cu acordul contabilului.

## 10. De corectat în repo (găsit pe drum, necorectat aici)

- `src/shared/config/company.ts` și `src/shared/lib/vatThresholdMonitor.ts`: plafon 300.000 lei și TVA 19 % — depășite (395.000 / 21 %); cursul EUR e fix.
- `docs/STRIPE_GO_LIVE_CHECKLIST.md`: tratează factura Stripe ca factură finală; nu pomenește e-Factura.
- Termenii (`/terms`) spun că TVA se adaugă la checkout; la neplătitor nu se adaugă.
- `docs/sessions/NEXT-4.md` pct. 2 prevede `invoice_creation` pornit la P2 — R12 recomandă oprit.
- `docs/COMPANY_INFO.md` are date bancare și de contact într-un repo public.

## Surse (consultate 10 dec 2026)

**Oficiale / furnizori**
- Reg. 282/2011 art. 31a și art. 7 (copia de pe legislation.gov.uk; versiunea consolidată EUR-Lex neverificată): https://www.legislation.gov.uk/eur/2011/282/article/31a/data.html · https://www.legislation.gov.uk/eur/2011/282/article/7/data.html
- Oblio: https://www.oblio.eu/api · https://www.oblio.eu/cat-costa
- SmartBill: https://www.smartbill.ro/preturi
- FGO: https://www.fgo.ro/abonamente/ · https://www.fgo.ro/integrari-terte
- Stripe: https://stripe.com/en-ro/invoicing/pricing · https://stripe.com/en-ro/tax/pricing · https://docs.stripe.com/payments/checkout/receipts

**Secundare**
- Termen și amenzi e-Factura (27 ian 2026): https://startupcafe.ro/e-factura-2026-oug-trenulet-a-modificat-termenul-de-transmitere-a-facturilor-ce-amenzi-risca-antreprenorii-daca-nu-l-respecta-si-ce-recomanda-un-contabil-93528
- CNP / 13 zerouri (15 iun 2026): https://incasez.ro/blog/factura-persoana-fizica-cnp-efactura-2026
- Factură simplificată la scutiți și e-Factura (22 sept 2025): https://infotva.manager.ro/articole/legislatie/e-factura-ramane-obligatorie-chiar-si-pentru-facturile-simplificate-emise-de-firme-scutite-de-tva-24287.html
- Legea 88/2026: https://www.qabusiness.ro/post/ro-e-factura-2026-modificari-legea-88-2026
- Plafon 395.000 lei: https://alfasign.ro/plafon-tva-2026/ · https://static.anaf.ro/static/10/Anaf/legislatie/OG_22_2025.pdf (textul nu a putut fi extras)
- Bon fiscal, storno în e-commerce: https://www.keez.ro/glosar/bon-fiscal · https://www.keez.ro/blog/ai-un-business-de-tip-ecommerce-iata-cele-mai-des-intalnite-probleme-de-contabilitate-si-solutiile-lor.html
- Cod special TVA și comisioane Stripe: https://infotva.manager.ro/articole/infotva/firme-neplatitoare-de-tva-servicii-din-ue-ce-trebuie-sa-stie-despre-codul-tva-d301-si-d390-vies-24114.html · https://www.portalcontabilitate.ro/comision-platforma-stripe-224752.htm
- Retragere online (OUG 18/2026): https://www.avocatnet.ro/articol_71661/ · https://infocons.ro/?p=224396
