# Runbook — facturare automată pentru pachetele P2 (sesiunea 4.10, 11 dec 2026)

Design: `docs/research/2026-12-10-R12-factura-tva-efactura-P2.md` §9. Cod: `src/features/invoicing/`. Migrare: `supabase/migrations/019_invoices.sql`.

**Azi totul e OPRIT.** Cât timp `INVOICING_ENABLED` lipsește, pagina, checkout-ul, `/confirm` și webhook-ul se comportă exact ca înainte (testat).

## Ce face, pe scurt

```
/project/[id]/package   formular „Date pentru factură” (doar cu INVOICING_ENABLED=1)
   │  persoană fizică: nume, țară, județ, localitate / sector, stradă + bifa „livrare imediată, pierd dreptul de retragere”
   │  firmă: denumire, CUI (verificat cu cifra de control), nr. Reg. Com. opțional, adresă
   ▼
/api/packages/checkout  validează din nou datele → package_billing (rând lângă comandă) → Stripe Checkout (neschimbat)
   ▼
plată → webhook checkout.session.completed ─┐
        /api/packages/confirm (după răspuns) ┴→ ensureInvoice(orderId)
                                                 rând unic în package_invoices (cheie = id-ul sesiunii Stripe)
                                                 curs BNR (bnr.ro, ultimul publicat) → factură în EUR, total în lei
                                                 Oblio → cere trimiterea în e-Factura (SPV)
charge.refunded (total sau parțial) → ensureStorno → storno pentru diferența rambursată
```

- Persoană fizică: **13 zerouri** în locul CNP-ului (nu cerem CNP). Firmă: CUI fără „RO”, „plătitor TVA” dacă a fost scris cu „RO”.
- Mențiunea „Neplătitor TVA conform art. 310 din Codul Fiscal” vine din `src/shared/config/company.ts`, plus „Plătit cu cardul online (Stripe)” și „Curs BNR x RON/EUR din data”.
- O eroare la facturare **nu blochează** descărcarea: rândul rămâne `error`, alertă în Sentry, următorul apel (webhook-ul sau `/confirm`) reîncearcă. Un rând `issued` nu se mai emite niciodată a doua oară.
- **Comenzile din modul TEST Stripe merg întotdeauna la mock** (Oblio nu are mediu de test: un apel real ar crea o factură reală trimisă la ANAF).
- Cu cheie Stripe **live**, checkout-ul e refuzat (`invoicing_required`) dacă facturarea nu e pornită cu Oblio configurat complet: nu încasăm ce nu putem factura.

## Variabile de mediu (Vercel → Settings → Environment Variables, doar server)

| Variabilă | Valoare | Când |
|---|---|---|
| `INVOICING_ENABLED` | `1` | pornește formularul + emiterea |
| `INVOICING_PROVIDER` | `mock` (implicit) / `oblio` | `oblio` doar după acordul contabilului |
| `INVOICE_SERIES` | seria web (ex. `MCAW`), creată în Oblio și aprobată de contabil | obligatorie pentru Oblio |
| `OBLIO_EMAIL` | emailul contului Oblio | obligatorie pentru Oblio |
| `OBLIO_API_SECRET` | Oblio → Setări → Date cont → API secret | obligatorie pentru Oblio; **nu în repo** (repo public) |

Lipsește una dintre ultimele trei cu `INVOICING_PROVIDER=oblio` → furnizorul e dezactivat (rândul devine `error` cu „provider not configured”). Secretul Oblio se regenerează la schimbarea parolei: atunci trebuie actualizat și în Vercel.

## Pornire — pași

### Pasul 1 — test complet, fără Oblio (se poate face oricând)
1. MAIN aplică `019_invoices.sql` în Supabase → SQL Editor (după 018), cu acordul lui Costin. Rulează verificările de la sfârșitul fișierului (2 tabele cu RLS, 2 politici, indexul unic).
2. Pe un mediu de test (preview / local), cu cheie Stripe TEST: `PACKAGE_SALES_ENABLED=1`, `INVOICING_ENABLED=1` (provider implicit = mock).
3. Pe `/project/<id>/package`: completează „Date pentru factură” (încearcă fără bifă → mesaj), plătește cu 4242 4242 4242 4242.
4. Verifică în Supabase:
   ```sql
   select kind, status, series, number, amount_cents, currency, exchange_rate, total_ron_cents, error
   from package_invoices order by created_at desc limit 5;
   ```
   Așteptat: un singur rând `invoice`, `issued`, seria `TEST` (sau `INVOICE_SERIES`), curs BNR și total în lei — chiar dacă au venit și webhook-ul și `/confirm`.
5. Rambursează din Stripe Dashboard (test) parțial, apoi restul → două rânduri `storno` (diferențele). Un webhook retrimis nu creează al treilea.

### Pasul 2 — după răspunsul contabilului (R12 §8)
1. Contabilul confirmă: programul (Oblio sau altul cu API), seria web, textul mențiunii și al serviciului, cursul (ziua plății / ziua anterioară), 13 zerouri la B2C, cum facem cu clienții din străinătate, storno parțial.
2. În Oblio: creează seria web; Setări → Preferințe → „Trimite automat e-Factura în SPV” (codul cere oricum trimiterea imediat după emitere); verifică în `/nomenclature/vat_rates` cota pentru neplătitor (codul trimite `vatPercentage: 0`, fără `vatName`).
3. Pune în Vercel `INVOICING_PROVIDER=oblio`, `INVOICE_SERIES`, `OBLIO_EMAIL`, `OBLIO_API_SECRET`.
4. Doar atunci se discută `PACKAGE_SALES_ALLOW_LIVE=1` (decizie separată a lui Costin).

### Pasul 3 — prima factură reală (cu acordul contabilului)
O plată reală mică (ex. Costin cumpără propriul pachet) → factura apare în Oblio, în SPV starea ajunge „trimisă”; se verifică PDF-ul (date cumpărător, EUR + lei, mențiunea art. 310) → rambursare → storno în Oblio + SPV.

## Ce NU face (încă)

- **Storno parțial în Oblio**: API-ul Oblio nu documentează stornarea parțială. Adaptorul refuză (rând `error` + alertă) → se face manual în Oblio. Stornarea totală merge automat.
- **Cron zilnic** (reîncercare rânduri `error`, citire stare SPV cu `getStatus`): interfața există (`InvoiceProvider.getStatus`, `spvStatus`), jobul nu. Până atunci: un apel nou la `/confirm` sau webhook-ul retrimis din Stripe reîncearcă; verificare lunară cu interogarea de mai sus (`where status <> 'issued'`).
- **Factura în pagina clientului / email**: `url` se salvează pe rând, nu e afișat încă. Oblio nu trimite email (`sendEmail: 0`).
- **Abonamentele** (`invoice.paid`): aceeași obligație; modulul e separat de P2 ca să poată fi refolosit.
- Pagina de confidențialitate: Oblio devine procesator de date (de adăugat când se pornește).

## Dacă ceva merge prost

| Simptom | Cauză probabilă | Ce faci |
|---|---|---|
| Checkout 503 `invoicing_not_ready` | 019 neaplicată | aplică 019 sau oprește `INVOICING_ENABLED` |
| Checkout 503 `invoicing_required` | cheie live fără Oblio configurat | configurează Oblio sau scoate cheia live |
| Rând `error` „no billing data” | comandă făcută înainte de pornirea facturării | factură manuală în Oblio |
| Rând `error` cu mesaj Oblio | serie greșită, secret expirat, Oblio căzut | corectează env; reîncercarea vine la următorul webhook / `/confirm` (sau retrimite evenimentul din Stripe → Webhooks) |
| Alertă „Package refund without storno” | rambursare fără factură emisă, sau storno parțial | storno manual în Oblio |

Oprire de urgență: șterge `INVOICING_ENABLED` (sau `0`) în Vercel și redeploy — plățile TEST continuă ca înainte, fără formular și fără facturi.
