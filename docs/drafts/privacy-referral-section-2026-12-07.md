# Ciornă: completări „Program de recomandări” pentru `/privacy`

> **✅ Aprobată de Costin pe 7 dec 2026, cu sarea secretă (PR #20).** Nu e aviz juridic. Se publică miercuri 9 dec împreună cu Termenii. Încă nepublicată; `src/app/(app)/privacy/page.tsx` nu a fost modificat.
> Scrisă de 1.07 MAIN (7 dec 2026) ca pereche pentru `docs/drafts/terms-referral-section-2026-12-04.md` (punctul 5 de acolo).
> Sursa: codul, nu specificația — `src/features/referral/rules.ts` (`normalizeEmailForAbuse`, `hashEmail`, `hashIp`), `src/features/referral/server.ts`, migrația `017_referrals_downgrade.sql`, cron `src/app/api/cron/billing-daily/route.ts` (apelează `purge_referral_ip_hashes` zilnic).
> Pagina `/privacy` are azi textul doar în engleză (cheile de titlu sunt traduse, corpul nu). Ciorna dă RO + EN + NL ca să fie gata când se traduce pagina; la publicare intră cel puțin EN.

## Ce face codul (rezumat pentru Costin)

| Dată | Ce păstrăm | Cât timp | De ce |
|---|---|---|---|
| Amprenta IP la înscrierea cu link | SHA-256 din IP cu prefix fix, primele 32 caractere (`referrals.ip_hash`) | **30 de zile** (ștearsă zilnic de cron) | să vedem înscrieri în serie de la aceeași adresă |
| Amprenta e-mailului normalizat | e-mail fără puncte (Gmail) și fără „+etichetă”, apoi SHA-256 (`profiles.email_normalized_hash`) | **cât există contul** (se șterge odată cu profilul) | același om nu ia de mai multe ori luna gratuită |
| Legătura recomandare | cine a recomandat pe cine, starea, datele, semnalele de risc (`referrals`) | cât există ambele conturi (se șterge în cascadă cu oricare cont) | să acordăm recompensele |
| Card | **nu stocăm**; comparăm la plată amprenta cardului dată de Stripe pentru cele două conturi | doar în momentul verificării | „același card” = fără recompensă |
| Recompense | jurnal (`reward_ledger`): tip, dată, eventual id-ul tranzacției Stripe | cât există contul; partea de facturare 10 ani (legea 227/2015) | evidență contabilă |

**Atenție la cuvinte:** amprentele nu sunt „anonime”. Un IPv4 cu prefix fix se poate regăsi prin încercări, deci juridic e o **dată pseudonimizată** (tot dată personală). Textul de mai jos spune „amprentă” / „pseudonymised”, nu „anonim”.

## De pus în pagină (4 locuri)

### 1. „Date colectate” — rând nou

- **RO:** **Program de recomandări** — dacă te înscrii cu linkul cuiva: cine te-a recomandat, starea recomandării și o amprentă (hash) a adresei IP de la înscriere. Pentru toate conturile: o amprentă a adresei de e-mail normalizate (fără puncte și fără „+etichetă”), folosită numai contra abuzului.
- **EN:** **Referral programme** — if you sign up with someone's link: who referred you, the referral's status and a fingerprint (hash) of the IP address used at sign-up. For all accounts: a fingerprint of your normalised email address (dots and "+tags" removed), used only to prevent abuse.
- **NL:** **Aanbevelingsprogramma** — als je je aanmeldt via iemands link: wie je heeft aanbevolen, de status van de aanbeveling en een vingerafdruk (hash) van het IP-adres bij aanmelding. Voor alle accounts: een vingerafdruk van je genormaliseerde e-mailadres (zonder punten en „+labels”), alleen gebruikt om misbruik te voorkomen.

### 2. „Cum folosim datele” — rând nou

- **RO:** Să acordăm recompensele programului de recomandări și să prevenim abuzul (conturi multiple, înscrieri în serie, același card). Cine te-a recomandat vede doar numărul și starea invitațiilor, nu numele sau adresa ta de e-mail. La verificarea plății comparăm, prin Stripe, amprenta cardului celor două conturi; nu stocăm datele cardului.
- **EN:** To grant referral rewards and prevent abuse (multiple accounts, bulk sign-ups, the same card). The person who referred you sees only the number and status of their invitations, never your name or email address. When checking a payment we compare, through Stripe, the card fingerprint of the two accounts; we do not store card details.
- **NL:** Om beloningen van het aanbevelingsprogramma toe te kennen en misbruik te voorkomen (meerdere accounts, massale aanmeldingen, dezelfde kaart). Wie je heeft aanbevolen ziet alleen het aantal en de status van de uitnodigingen, nooit je naam of e-mailadres. Bij de controle van een betaling vergelijken we via Stripe de kaartvingerafdruk van de twee accounts; we slaan geen kaartgegevens op.

### 3. „Temei legal” — completare la „Interes legitim”

- **RO:** … securitate, **prevenirea fraudei și a abuzului în programul de recomandări (amprenta IP și amprenta e-mailului)**, îmbunătățirea produsului.
- **EN:** … security, **fraud and abuse prevention, including in the referral programme (IP and email fingerprints)**, product improvement.
- **NL:** … beveiliging, **fraude- en misbruikpreventie, ook in het aanbevelingsprogramma (IP- en e-mailvingerafdruk)**, productverbetering.

### 4. „Cât păstrăm” — două rânduri noi

- **RO:** **Amprenta IP (recomandări)** — 30 de zile, apoi ștearsă automat. **Amprenta e-mailului și legătura de recomandare** — cât există contul; se șterg odată cu contul.
- **EN:** **IP fingerprint (referrals)** — 30 days, then deleted automatically. **Email fingerprint and referral link** — for as long as the account exists; deleted together with the account.
- **NL:** **IP-vingerafdruk (aanbevelingen)** — 30 dagen, daarna automatisch verwijderd. **E-mailvingerafdruk en aanbevelingskoppeling** — zolang het account bestaat; samen met het account verwijderd.

## De hotărât de Costin

1. **Amprenta e-mailului pentru toate conturile, nu doar pentru recomandări.** Codul o calculează la fiecare cont (altfel nu poate vedea un al doilea cont al aceluiași om). Textul spune asta deschis. Alternativă: o calculăm doar când cineva folosește un link — mai puțină dată, dar abuzul „îmi fac un cont nou și mă recomand singur” se vede mai greu.
2. **Sare (salt) secretă la amprente — recomandare MAIN, mic task tehnic.** Azi prefixul e fix și public în cod (repo public), deci oricine are tabela poate regăsi IP-urile. Cu o sare din variabilă de mediu (`REFERRAL_HASH_SALT`) amprentele devin mult mai greu de inversat. Se face **înainte** de `REFERRAL_ENABLED=1`, ca să nu existe amprente vechi fără sare. Nu schimbă textul de mai sus.
3. **Data „Ultima actualizare”** din pagină se schimbă la publicare.
4. Rândul existent „Technical data — IP address (anonymized)” rămâne; nu e despre recomandări.
