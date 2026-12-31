# Runbook: ștergerea contului

Cod: `src/features/account-deletion/`, `src/app/api/user/delete/route.ts`. Nu cere migrare și nici o sarcină Vercel nouă: rulează în `/api/cron/billing-daily`, zilnic.

**Ștergerea reală e OPRITĂ** până când variabila de server `ACCOUNT_PURGE_ENABLED` este exact `1`. Până atunci sarcina doar raportează.

## Ce se întâmplă
1. Omul apasă „Șterge contul”: contul și proiectele primesc data cererii, conectarea se blochează, abonamentele care mai pot încasa se anulează pe loc, sesiunile se închid pe toate dispozitivele.
2. Timp de 30 de zile datele rămân. Cine încearcă să se conecteze vede un mesaj cu adresa privacy@modulca.eu.
3. După 30 de zile, cu ștergerea pornită: fișierele cu imagini → imaginile publicate în galerie → jurnalul de randări → contul, cu tot ce ține de el. Cel mult 10 conturi pe zi.

**Rămân:** comenzile, datele de facturare și facturile (baza le scoate legătura cu contul) și ce păstrează Stripe. **De șters de mână:** e-mailurile din căsuță și rândul din `beta_invites`, dacă există.

## Raportul
`/admin` → „Account Deletions”. Deschiderea paginii nu șterge nimic, nici când ștergerea e pornită.

| Stare | Ce înseamnă |
|---|---|
| waiting | încă în cele 30 de zile |
| due | se șterge la următoarea rulare, dacă ștergerea e pornită |
| review | nu se șterge singur niciodată: cerere veche, conectare după cerere, conectare neblocată, abonament activ sau de neverificat |
| failed | un pas a eșuat; se reia a doua zi, iar eroarea ajunge în Sentry |

## Pornirea
1. Citește raportul pe datele reale și lămurește conturile „review”.
2. Pune `ACCOUNT_PURGE_ENABLED=1` în Vercel → Production și fă un deploy nou.
3. A doua zi verifică raportul. Ștergerea nu se poate anula.

## Recuperarea unui cont, în cele 30 de zile
Verifică întâi că cererea vine de la adresa contului. În Supabase → SQL Editor, cu adresa pusă în prima linie:

```sql
do $$
declare
  addr text := 'nume@exemplu.ro';
  uid  uuid;
  req  timestamptz;
begin
  select id, deleted_at into uid, req from public.profiles where lower(email) = lower(addr) and deleted_at is not null;
  if uid is null then raise exception 'Nicio cerere de ștergere pentru adresa asta'; end if;
  -- numai proiectele șterse odată cu contul, nu și cele din coș
  update public.projects set deleted_at = null where user_id = uid and deleted_at = req;
  update public.profiles set deleted_at = null where id = uid;
  update auth.users set banned_until = null where id = uid;
end $$;
```

Abonamentul anulat și înscrierea la noutăți nu revin: omul le reia singur.

Nu folosi `purge_soft_deleted_profiles()` din migrarea 008: șterge conturile fără fișierele lor.

## Datele vechi (separat de conturi)
Cod: `src/features/retention/purge.ts`, în aceeași sarcină zilnică. **Oprit** până când `RETENTION_PURGE_ENABLED` este exact `1`; până atunci doar numără, iar cifrele apar în `/admin`, sub cererile de ștergere.

- Jurnalul AI (descrierile scrise) și imaginile din memoria comună: 90 de zile.
- Proiectele din coș, cu imaginile lor: 30 de zile.
- Nu se șterg: proiectele cu o comandă, cele ale căror imagini sunt folosite de o copie și cele ale unui cont în curs de închidere.

Raportul din `/admin/analytics` și numărul de imagini din pâlnie văd după pornire numai ultimele 90 de zile.
