# R3b: Order MDLPA 975/2026 and the notification form

**Written:** 30 Nov 2026, session 2.13 · **For:** Chat 2 (legal check), Chat 5 (PermitTracker) · **Status:** draft, **not reviewed by an architect or lawyer**. Information only, not legal advice. Companion to [R3](2026-11-30-R3-annex-permits.md).

Marks: ✅ = seen in the text · ❓ = unclear, inferred, or not checked.

## 1. Source

| Item | Value |
|---|---|
| Order | MDLPA no. 975 of 25 Aug 2026, Monitorul Oficial, Partea I, no. 711 of 26 Aug 2026 ✅ |
| Order page | <https://legislatie.just.ro/Public/DetaliiDocument/313678> |
| Annexes 1–4 (the forms) | <https://legislatie.just.ro/Public/DetaliiDocumentAfis/313795>, published in Monitorul Oficial no. 711 **bis** of 26 Aug 2026 ✅ |
| Read | 30 Nov 2026, as page text from the official legislative portal |

Limits: tables were read as flattened text, so the visual layout (cell grouping, field sizes) was not seen ❓. The Official Gazette PDF was not opened. Later amendments or corrections were not searched ❓.

Points of the order itself (summary, from an automated reading of the order page) ❓:

- Forms may be used on paper or digitally; each carries a code and a version number (all read here: version 1.0).
- Mandatory from publication; earlier applications are settled on the forms valid when filed.
- Public authorities have until 30 Dec 2026 to adapt their IT platforms.

## 2. Forms approved (36 codes)

Codes sit at the head of each form on the portal page ✅. Spelling is as printed (`F-NOT_` with a hyphen, `F=02` with an equals sign, probably a typo for `F_02`).

| Annex | Code | Form |
|---|---|---|
| 1 | F_CU_01 | Request: urbanism certificate for information |
| 1 | F_CU_02 | Request: urbanism certificate for cadastral operations |
| 1 | F_CU_03 | Request: extension of an urbanism certificate |
| 1 | F_CU_04 | Request: urbanism certificate for construction / demolition |
| 1 | F_CU_05 | Urbanism certificate for information |
| 1 | F_CU_06 | Urbanism certificate for cadastral operations |
| 1 | F_CU_07_0 | Urbanism certificate for construction / demolition |
| 1 | F_CU_07_1 | Completion annex to that certificate |
| 2 | F_A_01 | Request: building / demolition permit |
| 2 | F_A_02 | Request: extension of execution term or permit validity |
| 2 | F_A_03 | Own-responsibility declaration (art. 93 (4), 262 (1) m), 269 (16)) |
| 2 | F_A_04 | Building / demolition permit |
| 2 | F_A_05 | Request: mayor's opinion |
| 2 | F_A_06 | Mayor's opinion |
| 2 | F_A_07 | Stamp models |
| 2 | F_A_08 | Start-of-works notice to the issuing authority (**permit route**) |
| 2 | F_A_09 | Start-of-works notice to the State Construction Inspectorate, ISC (**permit route**) |
| 2 | F_A_10 | End-of-works notice to the authority (**permit route**) |
| 2 | F_A_11 | End-of-works notice to ISC (**permit route**) |
| 2 | F_AM_01 | Request: modification permit |
| 2 | F_AM_02 | Modification permit |
| 2 | F_AR_01 | Request: regularisation permit |
| 2 | F_AR_02 | Regularisation permit |
| 3 | **F-NOT_01** | **Notification** |
| 3 | F-NOT_02 | Confirmation of receipt and registration (authority) |
| 3 | F-NOT_03 | Request for clarifications / documents (authority) |
| 3 | F-NOT_04 | Information that a building permit is needed (authority) |
| 3 | F-NOT_05 | Reasoned rejection (authority) |
| 3 | F-NOT_06 | Extract on expiry of the term and procedure status (authority) |
| 3 | **F-NOT_07** | **End of notified works + invitation to reception** |
| 4 | F_01 | Drawing title block (*cartuș*), informative model |
| 4 | F=02 | Site identification panel (permit or notification) |
| 4 | F_03 | Contravention report, local authority |
| 4 | F_04 | Contravention report, ISC |
| 4 | F_05 | Request: siting approval (*aviz de amplasare*, art. 300) |
| 4 | F_06 | Siting approval |

## 3. F-NOT_01 "NOTIFICARE", field by field

Header: logo / coat of arms, county, authority, authority tax ID, address and contacts, **registration number and date**. Filled by the authority only ✅.

### 3.1 Sections 1–3: addressee, applicant, property

| § | Field (Romanian label) | Note | Mark |
|---|---|---|---|
| 1 | Instituția | Town hall (municipality / town / commune), sector town hall or county council | ✅ |
| 2 | Nume și prenume | | ✅ |
| 2 | CNP | Personal numeric code | ✅ |
| 2 | Act de identitate: Seria, Numărul, Eliberat de, La data | | ✅ |
| 2 | Domiciliul: Județul, Municipiul / orașul / comuna, Satul / sectorul, Strada, Nr., Sc., Et., Ap., Cod poștal, Țara | No separate "Bl." field seen in this block | ✅ |
| 2 | Telefon / fax, E-mail | | ✅ |
| 2 | ☐ titular al dreptului de proprietate ☐ împuternicit al titularului | Owner or owner's proxy. No company / CUI fields, unlike F_A_01 and F_CU_01 | ✅ |
| 3 | Localizare / adresă | | ✅ |
| 3 | Nr. cadastral · Carte funciară | | ✅ |
| 3 | Suprafață (mp) | In the property block; plot area or building area is not said (other forms say "Suprafața terenului") | ✅ field · ❓ meaning |
| 3 | ☐ intravilan ☐ extravilan ☐ mediu rural ☐ mediu urban | | ✅ |
| 3 | Localitate rurală în zonă metropolitană: ☐ DA ☐ NU ☐ neaplicabil | | ✅ |
| 3 | Documentația de urbanism / UTR / reglementarea aplicabilă | Applicable urbanism plan, territorial unit or rule | ✅ |
| 3 | ☐ outside protected built zones and monument protection zones ☐ in such a zone ☐ historic monument / being listed / architectural or historic value ☐ other special regime | | ✅ |

### 3.2 Section 4: works notified (checkboxes, under art. 294–298)

| Group | Items | Mark |
|---|---|---|
| A: new works, rural intravilan (art. 294 (2) a) | **A.1** new constructions exterior to the single-family house ("garaje, terase, pergole, piscine…") · **A.2** one single-family house (P or D+P, ≤ 150 m²): ☐ individual project ☐ standard project | ✅ |
| B: existing buildings (art. 294 (2) b) | B.1 new fencing · B.2 roof replacement / reconfiguration · B.3 attic fit-out · B.4 kitchen or bathroom renovation / extension, uniform closing of loggias · B.5 non-structural partitions · B.6 non-structural façade remodelling · B.7 energy retrofit (≤ 3 levels) · B.8 light / demountable partitions · B.9 change of use without works · **B.10** sanitary / technical rooms (≤ 25 m²) · B.11 utility network maintenance | ✅ |
| C: protected zones (art. 294 (3)) | C.1 repairs / maintenance · C.2 interior repairs and replacements · C.3 fencing, roofs, terraces, retaining walls · C.4 demountable non-structural partitions · C.5 change of use without works · C.6 fire safety installations | ✅ |
| D: site development (art. 294 (4)) | D.1 light-structure camps · D.2 changes in an existing camping · D.3 sports field without public / amusement park (≤ 2 ha) · D.4 public spaces / front gardens · D.5 pavements, retaining walls, access stairs, exterior terraces · D.6 shelter belts / afforestation · D.7 funerary works · D.8 accessibility ramps | ✅ |

The labels are shorter than the law. A.1 does not print the ≤ 50 m² limit, the metropolitan exclusion, or summer kitchens, kiosks and sanitary rooms, all of which are in art. 294 (2) a) (i). Eligibility must be read from the code, not from the label.

### 3.3 Section 5: simplified execution project

| Field | Mark |
|---|---|
| Denumire / cod proiect · Nr. / data | ✅ |
| Arhitectură / coordonare: name, **TNA no.** (architects' register), signature | ✅ |
| Structură: name, signature | ✅ |
| Instalații: name, speciality | ✅ |
| Alte specialități (if any): name, attestation, signature (the text shows one signature cell for this and the installations row) | ✅ fields · ❓ layout |

**Not on the form:** built area, number of modules, height at eaves or ridge, use of the annex (beyond the checkbox), distances to boundaries, works value, execution term. They can only sit in the project. The order read here defines **no content list** for the "simplified" project ❓.

### 3.4 Sections 7–9: declarations, delivery, signature

| § | Content | Mark |
|---|---|---|
| 7 Răspunderea | Declaration: works fall "strictly" under art. 294; confirmation of registration is not approval; designers answer for the project; the authority is not liable for litigation or encumbrances on the property | ✅ |
| 7 Obligații (number 7 printed twice) | Site panel (art. 298 (5)); reception by contractor, beneficiary and a town-hall representative, report entered in the National Construction Register, until then copied to ISC. The form prints "art. 298 alin.(6)" with "Legea nr.**196**/2026" (typo for 169) | ✅ |
| 8 Comunicarea răspunsului | ☐ by post ☐ digitally to the e-mail given ☐ collected at the office | ✅ |
| 9 | Data · Beneficiarul / reprezentantul · Semnătura | ✅ |

## 4. Attachments (F-NOT_01, section 6 "Se anexează")

| Checkbox | Condition printed | Mark |
|---|---|---|
| Proof of title to the property | none | ✅ |
| Simplified-content technical project | none | ✅ |
| Geotechnical study | mandatory for single-family houses | ✅ |
| Topographic study | mandatory for single-family houses | ✅ |
| Heritage consent / opinion | where applicable | ✅ |
| Opinion of the county chief architect | mandatory for single-family houses | ✅ |
| Proof of fee payment | none | ✅ |

Not listed: urbanism certificate, cadastral plan, land-book extract, neighbours' consent, utility approvals. Art. 295 (7) still allows extra documents where the law requires them, and art. 296 (1) b)–c) lets the authority ask for more ✅.

## 5. Start and finish of works

**No separate start notice exists in the notification route.** F-NOT_07 says the code sets none: the start date is declared in that form and recorded in the reception report ✅. F_A_08–F_A_11 belong to the permit route.

### F-NOT_07 (end of works, invitation of the town-hall representative)

| § | Fields | Mark |
|---|---|---|
| Header | registration number and date (authority only) | ✅ |
| 1 | Instituția | ✅ |
| 2 | Same personal block as F-NOT_01 §2 (name, CNP, ID document, domicile, phone, e-mail); **no** owner / proxy checkboxes seen | ✅ |
| 3 | Nr. / data notificării · Proiect nr. / cod · Imobilul | ✅ |
| 4 | Data începerii lucrărilor (declared here) · Data finalizării · Data propusă pentru recepție, ora, locul | ✅ |
| 5 | Data · Beneficiarul · Semnătura | ✅ |

No attachment list ✅.

### Authority forms the client receives

| Code | What the client gets | Mark |
|---|---|---|
| F-NOT_02 | Registration number, date and time; "works may start: 15 days from registration, absent clarifications" | ✅ |
| F-NOT_03 | Documents requested and deadline; the start term runs from the day they are filed | ✅ |
| F-NOT_04 / 05 | Permit needed, with reasons / rejection (not in art. 294, quality, environment or heritage, other) | ✅ |
| F-NOT_06 | Status: ☐ term expired, works may start (tacit approval) ☐ in clarification ☐ permit needed ☐ rejected; date the term expired; date the 3-year term ends | ✅ |

⚠️ **Conflict on the start date.** Art. 296 (1) a) and (6) give tacit approval after **15 working days** and a start **15 calendar days after that** ✅. F-NOT_02 prints "15 days from registration", and F-NOT_06 ties "works may start" to the expiry of the term ✅. Until a lawyer or the town hall settles it, the later date (the code) is the cautious one ❓.

### Site panel (F=02) and drawing title block (F_01)

- Panel ✅: permit or notification checkbox; registration number and date; receiving authority; National Construction Register ID; term in months; start and end dates; **overall view** (model photo, 3D perspective or main façade from the project); design team (general / architecture, structure, installations, others: firm or name, specialist, phone / e-mail); contractor and site supervisor or technical manager (name, address, authorisation no., phone / e-mail). Minimum 60 × 90 cm, title letters ≥ 5 cm, visible from the public road for the whole execution.
- Title block ✅ (informative): designer firm and registration no.; document and drawing titles; project no., drawing no., phase, scale, date; beneficiary; names, roles, signatures; checker / expert, requirement, report reference.

## 6. What changes in the R3 notes (§6b, §6c)

| R3 item | Effect |
|---|---|
| §6c step 3: form approved by Order 975/2026 | Now read: it is **F-NOT_01**, Annex 3 (M.Of. 711 bis) ✅ |
| §6c step 3: filed by the owner or holder of a real right | Art. 295 (2) also names the holder of a **claim right** (*drept de creanță*), "as the case may be" ✅. The form offers only owner / owner's proxy, so a tenant-type filer has no checkbox ❓ |
| §6c step 1: geotechnical and topographic studies only for the 150 m² standard house | The form says mandatory for **single-family houses**, and A.2 covers individual and standard projects. Not required for annexes by the form ✅ |
| §6c step 4: decisions within 15 working days | Matching forms F-NOT_03 to F-NOT_06 ✅ |
| §6c step 6: start after art. 296 (6) | Form wording differs, see the conflict in §5 ❓ |
| §6c step 8: reception | F-NOT_07 is the filing that invites the town hall; it also declares the start date ✅ |
| §6c step 5: site panel | Model F=02, includes a 3D view ✅ |
| §6b #9: no urbanism certificate before notification | Supported: not among the form's attachments ✅ |
| §6 / §6b #2: metropolitan exclusion | The form only collects DA / NU / neaplicabil; the scope question stays open ❓ |
| R3 §3: attached modules, N2 | B.10 prints only "grupuri sanitare / camere tehnice (max. 25 mp)"; the code's "extensions or changes of use of rooms of existing buildings" still governs ❓ |
| R3 §4: N1 documents | Add: proof of title (all cases); heritage opinion where applicable ✅ |

## 7. Still open

1. Content of the "simplified" execution project: not defined in this order ❓.
2. Meaning of "Suprafață (mp)" in §3 of the form ❓.
3. Start date: form wording versus art. 296 (6) ❓.
4. Filer who is a legal entity or holds only a claim right ❓.
5. Local additions by a given town hall (extra documents, fee account, digital channel) ❓.

## 8. Fields ModulCA can pre-fill

A proposal for Chat 5, to be confirmed. The client checks and signs; ModulCA does not file or sign. The personal data below (CNP, ID document) needs a privacy decision before the app stores it; the safe default is to leave it blank for handwriting ❓.

| Field | Source | Pre-fill? |
|---|---|---|
| §1 Instituția | plot location (commune / town) | Suggest, user confirms |
| §2 name, domicile, phone, e-mail | user | Yes, from user input |
| §2 CNP, ID series / number / issuer / date | user | Optional; default blank |
| §2 owner / proxy | user | User ticks |
| §3 address, cadastral no., land book, plot area | land-book extract / cadastre, entered or confirmed by user | Yes if provided |
| §3 intravilan, rural / urban, metropolitan | locality data | Suggest only; architect confirms |
| §3 urbanism documentation / UTR, protection status | town hall plan, heritage lists | **Architect** |
| §4 works checkbox (A.1, B.10, …) | our design (type, area, attached or detached) plus R3 rules | Suggest only; **architect** confirms |
| §5 project name / code, date | our project record, as the design team numbers it | Yes, editable |
| §5 specialists, TNA no., attestations, signatures | design team | **Architect / engineers** |
| §6 attachment checkboxes | route logic | Suggest checklist; user ticks what is attached |
| §7 declaration | fixed text | Never altered or pre-accepted |
| §8 delivery option | user | User ticks |
| §9 date, signature | user | Blank |
| Header: registration number and date | town hall | Blank |
| F-NOT_07: applicant block, project no., property | same as above | Yes |
| F-NOT_07: notification no. and date | town-hall registration, entered by user | Yes once known |
| F-NOT_07: start, end, reception date / time / place | user / contractor | User |
| Panel: 3D view or façade | **our design** | Yes |
| Panel: notification no., authority, dates, term | user | Yes once known |
| Panel: RNC ID, design team, contractor, supervisor | register, architect, contractor | **Others** |
| Title block: titles, drawing no., scale, date, beneficiary | our design | Yes; names and signatures by the **designers** |

**Project data from our design** (area, height at eaves and ridge, use, distances to boundaries): no field on F-NOT_01. It feeds (a) the route check and the suggested checkbox, and (b) a draft data sheet for the architect, who produces and signs the simplified project.
