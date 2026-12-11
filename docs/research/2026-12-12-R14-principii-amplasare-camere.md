# R14: Principii de amplasare și mobilare a camerelor (wizard, șabloane, Express)

**Sesiune**: 2.22 (Neufert) · **Data**: 12 dec 2026 · **Pentru**: Costin, apoi sesiunile 8.05 (generatorul) și 2.23 (regulile și preseturile) · **Stare**: propunere, nerevizuită de un arhitect · **Doar document, fără cod**

## 0. Pe scurt

**De ce a ieșit prost primul plan Express.** Am rulat generatorul de azi pe cele trei exemple Express și pe patru gospodării tipice. Lista de camere (living, bucătărie, **terasă**, hol, dormitoare…) e turnată în ordine pe un contur fix (linie, L, T, U). De aici vin toate problemele:

- **Terasa taie casa în două** în toate cele șase planuri cu terasă: din bucătărie în restul casei treci doar pe afară.
- **Holul nu leagă nimic.** Ajunge într-un colț, lângă birou și o baie.
- **Conturul U irosește pereți.** La 12 module are 26 de laturi exterioare. Cu același număr de module se poate cu 16.
- **Modulele în plus devin depozite** (până la 3), în loc să mărească livingul.

**Ideea centrală a documentului:** întâi se alege programul (ce camere), apoi se pune holul ca nod, apoi zona de zi spre soare, zona de noapte de cealaltă parte, iar terasa **la urmă**, în afara casei închise, lipită de living.

**Unde găsești ce:** §1–9 amplasarea camerelor în casă · §10 mobilarea fiecărei camere · §11 ce lipsește în regulile și preseturile noastre, cu lista de reparații · §12 ce decide Costin.

### Cum se citesc planurile

Nordul e sus. Fiecare literă e un modul de 3 × 3 m (pas de 2,75 m, interior 2,50 × 2,50 m).

`L` living · `K` bucătărie · `H` hol · `D` dormitor · `B` baie · `O` birou · `S` depozit · `T` terasă · `·` liber

### Cât de sigură e fiecare regulă

| Marcaj | Înseamnă |
|---|---|
| **[N p. X]** | Neufert, *Architects' Data*, ed. 4 (pagina tipărită) |
| **[LHS C…]** | Londra, Housing Design Standards 2023 (codul standardului) |
| **[WD p. X]** | West Dunbartonshire (Scoția), standard de proiectare 2020 |
| **[L114]** | Legea locuinței 114/1996, anexa 1 (text neoficial) |
| **[GS]** | GreenSpec, despre compactitate |
| **[KB]** | biblioteca noastră (`src/knowledge/`) |
| **[A2]** | regulă deja decisă de Costin, în cod (8 dec) |
| **[MCA]** | propunerea noastră, fără sursă externă |

Neufert descrie practica germană, iar LHS și WD pe cea britanică. Nu sunt lege în România. Pentru L114 nu am confirmat dacă minimele obligă o casă privată; întrebarea e deja pe lista arhitectului (R1 §13).

## 1. Zonarea

Casa are trei zone, plus un nod care le leagă:

| Zonă | Camere | Ce vrea |
|---|---|---|
| **Zi** (comună) | living, bucătărie, loc de masă, terasă | soare, vedere, legătură cu grădina |
| **Noapte** (privată) | dormitoare, baia lor | liniște, intimitate |
| **Serviciu** | baie, depozit, tehnic | conducte scurte, partea rece a casei |
| **Nod** | hol | ușă spre fiecare zonă |

1. **Grupează, nu amesteca.** Dormitoarele și baia formează un bloc, separat de living printr-un hol scurt și o ușă. E tipul clasic de plan mic: liniște mai bună și puțin spațiu pierdut. [N p. 145]
2. **De la public la privat.** Ordinea firească: stradă → hol → zi → noapte. Oaspetele nu trece pe lângă dormitoare ca să ajungă în living. [KB: pattern-language]
3. **Tampon de zgomot.** Baia, depozitul sau holul stau între living și dormitoare când se poate. Dormitoarele stau departe de stradă. [LHS C4.4, C5.1; tamponul: MCA]
4. **Un birou se închide.** Vrea hol sau living, nu acces prin dormitor. Pentru intimitate, stă pe partea liniștită. [MCA]

## 2. Matricea de vecinătăți

**Trebuie** = fără ea planul se respinge. **Bine** = puncte în plus. **Evită** = puncte în minus. **Nu** = interzis.

| | Living | Bucătărie | Hol | Dormitor | Baie | Depozit | Terasă |
|---|---|---|---|---|---|---|---|
| **Bucătărie** | **Trebuie** (spațiu comun) | – | Bine | Evită | Perete comun: **bine**; ușă: **nu** | Bine | Bine |
| **Hol** | **Trebuie** (living sau bucătărie) | Bine | – | **Trebuie** de la 3 dormitoare | Bine | Bine | – |
| **Dormitor** | Ușă directă: evită | Ușă directă: evită | Trebuie / bine | Bine (perete comun) | Bine | – | Evită |
| **Baie** | Acceptat fără hol | Ușă: **nu** | Bine | Bine | Bine (conducte) | – | Evită |
| **Birou** | Bine | Evită | Bine | Evită trecerea | – | – | – |
| **Terasă** | **Trebuie** (living sau bucătărie) | Bine | – | Evită | Evită | – | – |

De unde vin:

- **Bucătărie și loc de masă**: relație directă [N p. 149]. Bucătăria deschisă spre living e o variantă curentă, cu ventilație bună [N p. 150]. Locul de masă poate fi în bucătărie sau în living [L114].
- **Baia lângă dormitoare**; tehnic, un perete de instalații comun cu bucătăria e convenabil [N p. 160]. Perete comun nu înseamnă ușă comună: baia nu se deschide în bucătărie [A2].
- **Livingul nu se atinge doar prin bucătărie** [LHS C3.3]. La noi bucătăria și livingul sunt o singură încăpere, deci penalizăm doar când intrarea te obligă să traversezi bucătăria.
- **Terasa** se leagă de living sau de zona de masă [N p. 155, LHS C10.3].

**Vecin nu înseamnă accesibil.** Două module lipite pot avea perete plin între ele. Generatorul trebuie să verifice și **ușile**, nu doar vecinătatea.

## 3. Circulația

### Când e nevoie de hol

| Dormitoare | Hol | Motiv |
|---|---|---|
| 0–1 | opțional | baia și dormitorul se pot deschide din zona de zi |
| 2 | recomandat | fără el, un dormitor se deschide direct în living |
| 3+ | **obligatoriu** | altfel apar dormitoare la care ajungi prin alt dormitor |

### Aritmetica holului pe grila noastră

Un modul are doar 4 laturi. Fiecare latură duce la o cameră sau la ușa de intrare. Un hol din *h* module în linie are **2h + 2 laturi**:

| Module de hol | Laturi | Intrare + camere |
|---|---|---|
| 1 | 4 | intrare + 3 camere |
| 2 | 6 | intrare + 5 camere |
| 3 | 8 | intrare + 7 camere |

Asta explică de ce **un singur modul de hol nu ajunge la 3 dormitoare**: living + baie + 3 dormitoare + intrare = 6 laturi, deci 2 module de hol.

### Reguli

1. **Fiecare cameră e accesibilă din interior** doar prin hol sau prin zona de zi. Niciodată prin alt dormitor, prin baie, prin depozit sau pe terasă. [A2; pentru dormitoare și literatura de generare automată: Shiksha et al. 2025]
2. **Cel puțin o baie se deschide din hol sau din living.** A doua poate fi proprie unui dormitor. La un singur dormitor e acceptabilă și baia din dormitor, cu penalizare. [N p. 160; MCA]
3. **Lățimea holului**: minimum 0,90 m, cu 1,30 m la trafic intens [N p. 148]. Ținta noastră e **1,20 m** [L114, WD p. 13]. Modulul oferă 2,50 m liber, deci trece mereu.
4. **Holul lucrează dublu.** Cu dulapuri de 60 cm pe un perete fără uși rămân 1,90 m liberi. Acolo intră cuierul, depozitarea, eventual mașina de spălat. LHS recomandă ca jumătate din depozitare să fie în zonele de circulație [C2.8].
5. **Intrarea** dă în hol. Când ușa dă direct afară, holul închis cu o a doua ușă ține loc de windfang [N p. 147]. Ușa principală nu stă în vântul dominant [WD p. 7]. Din hol se ajunge direct la bucătărie și baie [N p. 147].
6. **Cât spațiu pierdem**: ținta e **≤ 20 %** din modulele închise, iar peste 30 % penalizăm. Nu am găsit un procent într-o sursă, deci pragurile sunt [MCA]. Planurile de referință din §6 au 17–29 %, fiindcă la noi cel mai mic hol e un modul întreg.

## 4. Orientarea și ferestrele

| Cameră | Cel mai bine | Acceptabil | Evită |
|---|---|---|---|
| Living, terasă | S | SE, SV; V cu umbrire | N |
| Dormitor | E, SE | S, V pentru copii | N; V fără umbrire |
| Bucătărie | NE, NV | E, N | S și V (căldură) |
| Baie, depozit, tehnic | N | orice, inclusiv interior pentru depozit | S (ocupă fațada bună) |
| Birou | N, NE | E | V fără umbrire |
| Hol, intrare | N sau spre stradă | E, V | S |

Surse: living, terasă, bucătărie, intrare [N p. 138, 149]; dormitorul părinților E–SE și al copiilor S–V [N p. 157]; baia la nord [N p. 160]; soarele de vest deranjează și cere umbrire [N p. 492]; living la soare direct [LHS C4.2–C4.3]; birou [KB: solar-orientation, o alegere comună în practică, dar Neufert îl pune și spre est].

**Strada bate nordul pentru intrare.** Când strada e la nord, totul se potrivește: intrare și servicii la nord, living și grădină la sud [N p. 138]. Când strada e la sud, intrarea nu trebuie să ocupe tot frontul livingului: folosim est sau vest.

**Ferestre pe cameră:**

- Fiecare cameră de locuit (living, bucătărie, dormitor, birou) are **cel puțin o latură exterioară** cu fereastră care se deschide [LHS C4.7]. Suprafața: 1/8 din pardoseală [N p. 149, KB], adică **0,78 m²** la un modul.
- Regula se aplică **pe încăpere**, nu pe modul: un living din două module deschise poate avea fereastra la unul dintre ele. Totuși, un modul fără fereastră nu stă mai departe de un modul de lumină.
- **Lumină din două părți**: casa întreagă trebuie să aibă ferestre pe cel puțin două fațade [LHS C4.1]. Pentru living e un bonus.
- Baia: fereastră mică, înaltă, când se poate; altfel ventilație mecanică [N p. 160].
- O latură spre terasă contează ca exterioară la noi, dar **o terasă acoperită reduce lumina**. De verificat când terasa primește acoperiș.

## 5. Compactitatea

1. **Puțină fațadă la aceeași suprafață** înseamnă mai puțină izolație, căldură și bani. Reperul pentru case foarte eficiente: anvelopa să fie cel mult de 3 ori suprafața încălzită. O casă mică pe un nivel depășește ușor pragul, deci conturul contează mai mult la noi decât la o casă mare. [GS; ultima concluzie: MCA]
2. **Cum măsurăm pe grilă**: laturi exterioare ale modulelor închise, împărțite la minimul posibil pentru același număr de module:

   `minim(n) = 2 × ⌈2 × √n⌉` → 4 module: 8 · 6: 10 · 8: 12 · 11: 14 · 12: 14

   Țintă: **raport ≤ 1,20**. Peste **1,40** planul e respins, dacă nu a cerut clientul o curte.
3. **Pereții comuni**: fiecare pereche de module închise lipite împarte un singur perete de 25 cm. La 12 module (11 închise), planul compact are 14 pereți comuni, iar U-ul de azi are 9. Diferența de fațadă e de 10 laturi, **circa 27 m de perete exterior**.
4. **Forma simplă**: dreptunghi sau L cu un singur colț. Fără T sau U la propunerile automate.
5. **Când se justifică L**: protejează terasa de vânt sau de vecini, lasă livingul și dormitoarele pe fațade diferite, ori terenul e îngust. Terasa stă în colțul interior al L-ului **doar dacă livingul are încă o fereastră liberă**. LHS recomandă să evităm ferestrele lipite de colțul interior [C4.5].
6. **Când se justifică U**: o curte cerută explicit și minimum ~14 module [MCA]. Casa-atrium e un tip valoros, dar Neufert o consideră nepotrivită ca atare pentru Europa de Nord [N p. 143].

## 6. Programul pe mărimi

Suprafețe nete utile: un modul închis = 6,25 m²; două unite = 13,1 m²; trei unite = 20,0 m²; patru în pătrat = 27,6 m².

| | 1 dormitor | 2 dormitoare | 3 dormitoare | 4+ dormitoare |
|---|---|---|---|---|
| Persoane | 1–2 | 2–4 | 3–5 | 5–7 |
| Living + bucătărie (module) | 2 | 2; confort 3 | 3 | 3; confort 4 |
| Hol | 0–1 | 1; confort 2 | 2–3 | 3 |
| Băi | 1 | 1 | 2 | 2 |
| Depozitare | dulap în hol sau baie | dulapuri în hol | dulapuri în hol | 0–1 modul |
| Terasă | 0–1 | 1 | 1 | 1–2 |
| **Module închise** | **4–5** | **6–8** | **9–11** | **12–14** |
| **Total cu terasă** | **4–6** | **7–9** | **10–12** | **13–16** |

**Ce spun sursele despre mărimi, ca reper:**

- Living + masă + bucătărie: 23 m² la 2 persoane, 29 m² la 5 persoane [LHS C2.5]. **Două module (13,1 m²) sunt sub reper; trei (20 m²) se apropie.** De aici vine prioritatea a doua module de living.
- Dormitor de o persoană ≈ 8 m², dublu ≈ 12–13 m² [N p. 157, WD p. 17]. **Un modul (6,25 m²) e sub ambele.** Două module unite (13,1 m²) sunt un dormitor dublu corect.
- Depozitare: 1–3 m² la 1–4 dormitoare [LHS A1.1], 2–5,5 m² [L114]. **Un modul de depozit (6,25 m²) e deja mult; trei nu au justificare.**
- Al doilea WC: de la 5 persoane [LHS C2.12]. L114 cere un WC separat la 3 camere și încă un duș la 4 camere.

### Ce facem cu modulele în plus

Ordinea de creștere, în loc de „restul devine depozit”:

1. hol (de la 2 dormitoare) → 2. al doilea modul de living → 3. a doua baie (de la 3 dormitoare) → 4. terasă, dacă e dorită → 5. birou, dacă e cerut → 6. al doilea modul la dormitorul părinților → 7. **maximum un** depozit → 8. **stop**: propunem o casă mai mică și spunem de ce.

Ordinea de micșorare: depozit → birou → al doilea modul al dormitorului → terasă (**cu avertisment**) → al doilea modul de living → a doua baie. Holul rămâne la 3+ dormitoare.

### Planuri de referință (verificate cu un script pe regulile dure)

```
P1: 1 dormitor, 4 module       P2: 1 dormitor, 6 module       P3: 2 dormitoare, 7 module
                                                              (compact)
  D B                            B H D                          B H D
  K L                            K L ·                          K L D
                                 · T ·                          · T ·

P4: 2 dormitoare, 8 module     P5: 3 dormitoare, 10 module    P6: 3 dormitoare, 12 module
                                                              (confort)
  B D ·                          · B D B                        · B D D ·
  H H D                          · H H D                        · H H H B
  K L ·                          K L D ·                        K L L D ·
  · T ·                          · T · ·                        · T · · ·
```

| Plan | Închise + terasă | Laturi ext. (minim) | Raport | Hol | Observații |
|---|---|---|---|---|---|
| P1 | 4 + 0 | 8 (8) | 1,00 | 0 % | baia din living; dormitorul se deschide în zona de zi, dinspre bucătărie |
| P2 | 5 + 1 | 10 (10) | 1,00 | 20 % | intrare N; baie și bucătărie pe același perete; intră în limita gratuită de 6 |
| P3 | 6 + 1 | 10 (10) | 1,00 | 17 % | al doilea dormitor se deschide din living; fără terasă are 6 module |
| P4 | 7 + 1 | 12 (12) | 1,00 | 29 % | intrare V; ambele dormitoare din hol |
| P5 | 9 + 1 | 14 (12) | 1,17 | 22 % | a doua baie proprie unui dormitor; living încă mic |
| P6 | 11 + 1 | 16 (14) | 1,14 | 27 % | două module de living; toate dormitoarele din hol; nu are depozit separat |

Pentru 4 dormitoare: P6 cu `B D D B` pe primul rând și `D` în capătul holului (12 + 1 module, raport 1,14).

Compară cu planul pe care îl dă azi exemplul G1 (12 module, 3 dormitoare):

```
  L · · · · S
  K · · · · S      26 de laturi exterioare (raport 1,86), casa tăiată de terasă,
  T · · · · O      niciun dormitor lângă hol, două depozite
  B D D D B H
```

## 7. Camere de grădină și anexe (1–2 module)

Cele mai multe reguli de casă nu se aplică. Rămân acestea:

1. **O funcție principală.** Fără hol, fără zonare zi / noapte.
2. **Latura deschisă sau vitrată spre grădină și soare** (S, SE, SV). Biroul de grădină și atelierul de artist preferă N sau E, pentru lumină uniformă.
3. **Ușa** pe latura dinspre casă sau alee, ferită de vânt.
4. **Două module: unul lângă altul, cu sens.** Cameră + terasă, sau cameră + baie. Baia se deschide din cameră, iar camera nu se traversează ca să ajungi la altă funcție.
5. **Sauna**: zona uscată (schimb, odihnă) e între ușă și cabină, iar ușa se deschide spre exterior (regula SAU-05, deja în cod).
6. **Bucătăria de vară** stă spre casă sau terasă. Grătarul rămâne în aer liber (ANX-01, deja în cod).
7. **Ferestrele nu privesc spre vecin** la mică distanță. Regulile de distanță sunt juridice: vezi R3 și R9.
8. **Compactitatea** contează puțin: la 1–2 module nu există decât linia.

## 8. Scorul pentru generator

**Principiu:** regulile dure resping. Punctele moi aleg între planurile rămase. Dacă nimic nu trece, păstrăm planul cu cele mai puține încălcări și **îi spunem clientului ce nu s-a putut**; nu tăcem.

Definiții: `închise` = toate modulele fără terasă; `zona de zi` = grupul L + K lipite; `circulație` = H + zona de zi; `laturi ext.` = laturi fără vecin închis.

### Reguli dure

| ID | Regula | Cum se verifică pe grilă |
|---|---|---|
| **PLC-01** | Casa închisă e o singură bucată, **fără să numărăm terasa** | parcurgere din orice modul închis, doar prin module închise: le atinge pe toate |
| **PLC-02** | Fiecare cameră e accesibilă din interior | de la ușa de intrare, prin uși și laturi deschise; nu se trece **prin** D, B, S, O, T |
| **PLC-03** | Bucătăria e lipită de living | fiecare K are un vecin L sau K legat de L |
| **PLC-04** | Livingul e o singură încăpere | modulele L formează un singur grup cu K |
| **PLC-05** | Fiecare cameră de locuit are lumină | ≥ 1 latură ext. pe încăpere (L + K, D, O) |
| **PLC-06** | O baie e accesibilă tuturor | ≥ 1 B cu ușă spre H sau L; excepție la 1 dormitor |
| **PLC-07** | Baia nu se deschide în bucătărie | nicio ușă B–K |
| **PLC-08** | Hol de la 3 dormitoare | `D ≥ 3 → H ≥ 1`; modulele H sunt lipite; fiecare D are ușă la H |
| **PLC-09** | Holul are laturi destule | laturile grupului H ≥ camere deservite + 1 (intrarea) |
| **PLC-10** | Holul leagă zona de zi și are ușă afară | ≥ 1 H vecin cu L sau K; ≥ 1 H cu latură ext. |
| **PLC-11** | Terasa e în afara casei, lipită de zona de zi | T vecină cu L sau K; ≥ 2 laturi libere; scoasă din plan, PLC-01 rămâne adevărată |
| **PLC-12** | Cel mult un depozit | `S ≤ 1` |
| **PLC-13** | Contur rezonabil | raport laturi ext. ≤ 1,40, dacă nu s-a cerut curte |

### Puncte moi (penalizări; mai puțin e mai bine)

| ID | Principiu | Greutate | Calcul |
|---|---|---|---|
| **PLC-20** | Compactitate | 10 | `10 × (raport − 1) / 0,4` |
| **PLC-21** | Living la soare | 8 | 0 dacă L are latură liberă S · 3 doar E / V · 8 doar N |
| **PLC-22** | Dormitoare din hol, nu din living | 6 / dormitor | +6 pentru ușă în L, +8 în K (se aplică la ≤ 2 dormitoare) |
| **PLC-23** | Zona de noapte grupată | 5 | +5 pentru fiecare grup separat de D + B în plus, trecând și prin H |
| **PLC-24** | Terasa spre soare | 5 | pe latura S a livingului 0 · E / V 2 · N 5 |
| **PLC-25** | Holul cu măsură | 5 | 0 până la 20 % · liniar până la 5 la 30 % · +5 peste |
| **PLC-26** | Intrarea spre stradă | 4 | stradă cunoscută: 0 pe latura ei, 4 altfel; necunoscută: 0 pe N, 1 pe E / V, 3 pe S |
| **PLC-27** | Dormitoare E / SE | 3 / dormitor | latură E 0 · S sau V 1 · doar N 3 |
| **PLC-28** | Conducte scurte | 3 | 0 dacă B e lipită de K sau de altă B · 3 altfel |
| **PLC-29** | Servicii pe partea rece | 2 / modul | B sau S care ocupă o latură S liberă |
| **PLC-30** | Terasa nu stă în fereastra dormitorului | 4 | +4 pe latură T–D sau T–B |
| **PLC-31** | Liniște | 2 | +2 pentru fiecare perete D–L sau D–K |
| **PLC-32** | Lumină din două părți | −2 | bonus dacă L + K are ferestre pe două fațade diferite |
| **PLC-33** | Nu intri prin bucătărie | 3 | +3 dacă drumul intrare → L trece obligatoriu prin K |

Greutățile sunt [MCA]: un punct de plecare de calibrat pe planurile P1–P6. **Pe direcții**: rândul 0 e nordul doar dacă proiectul are orientare reală. Fără teren, presupunem nordul sus și scriem asta în propunere.

**Uși:** PLC-02, 06, 07 și 22 se verifică **după** calculul pereților (`computeHouseWalls`), fiindcă acolo se decide ce vecinătate devine ușă. O latură „shared” în date înseamnă latură *deschisă*, nu perete comun închis.

### Teste „de aur”

1. **Planul U de azi pică.** `L····S / K····S / T····O / BDDDBH` încalcă PLC-01, 02, 08, 11, 12 și 13. Dacă trece, scorul e greșit.
2. **P1–P6 trec** toate regulile dure.
3. **Scoate terasa** din orice propunere: casa rămâne o singură bucată și toate camerele rămân accesibile.
4. **3 dormitoare, 12 module**: cel mult un depozit, ≥ 2 module de living, fiecare dormitor cu ușă la hol, ≤ 18 laturi exterioare.
5. **Limita gratuită (6 module), 1 dormitor, terasă cerută**: terasa apare (P2) sau clientul vede un avertisment. Nu dispare în tăcere.
6. **Fiecare număr de la 4 la 16 module**, cu 1–4 dormitoare cât încap: nicio regulă dură încălcată fără avertisment, raport ≤ 1,20 ca țintă.
7. **Nicio trecere prin dormitor**: scoți pe rând câte un dormitor din graful ușilor; toate celelalte camere rămân accesibile (excepție: baia proprie).
8. **Aceleași răspunsuri dau același plan**, iar oglindirea est–vest schimbă doar punctele de orientare.

## 9. Ce acoperim deja și ce lipsește

**Motorul de reguli** (`src/features/design/rules/`, 29 de reguli) lucrează **numai în interiorul unei camere**: mobilă, uși, treceri, dimensiuni. Nu știe nimic despre poziția camerelor în casă. Verificarea pe încăperi din mai multe module (`houseRoom.ts`) e tot despre mobilă.

**Pereții automați** (`houseWalls.ts`, A2) acoperă o parte, dar **după** ce planul e fixat. Ei pot alege ușa cea mai bună, nu pot repara o amplasare proastă.

| Principiu | Azi | Unde / ce lipsește |
|---|---|---|
| Bucătărie deschisă spre living | ✅ dacă sunt vecine | `sameSpace` |
| Baia nu se deschide în bucătărie | ✅ | `BATH_TARGETS` |
| Ușile duc spre circulație; dormitorul nu are ușă afară dacă există drum interior | ✅ | `RANK`, `INSIDE_ONLY` |
| Baie cu fereastră înaltă, N preferat | ✅ | `BATH_WINDOW` |
| Ferestre la camerele de locuit | 🟡 | le pune pe laturile libere, dar nu respinge o cameră fără nicio latură |
| Orientare | 🟡 | doar latura de acces (implicit sud) și fereastra băii |
| Pereți comuni, suprafață | ✅ ca măsurare | `sharedWalls.ts`; nu intră în alegerea planului |
| Lățimea holului | 🟡 | modulul o asigură; nicio regulă după mobilare (HAL-01 e necodat) |
| PLC-01, 02, 05, 06, 08–13 | ❌ în `master` | generatorul nu le verifică |
| Programul pe mărimi | ❌ | restul devine depozit; livingul e mereu un singur modul |

### Alinierea cu 8.05

Am citit varianta de lucru a sesiunii 8.05 (`houseLayout.ts`, 12 dec, încă necomisă). Direcția e aceeași: contur compact, zone, terasa la urmă, drumul verificat prin uși. Diferențe de discutat:

| Subiect | În ciorna 8.05 | Propunerea R14 |
|---|---|---|
| Intrarea | sud cel mai bine, nord cel mai prost | spre stradă; necunoscută → nord, ca livingul să păstreze sudul (PLC-26) |
| Orientarea dormitoarelor și băilor | nu intră în scor | PLC-27, PLC-29 |
| Capacitatea holului | rezultă indirect din scor | verificare directă, care cere și numărul corect de module H (PLC-09) |
| Aer la terasă | cost pe vecini | în plus: ≥ 2 laturi libere (PLC-11) |

### Șabloanele actuale au aceeași problemă

Din `BUILDING_PRESETS` (`src/shared/types/index.ts`), verificate pe grilă:

| Șablon | Problema |
|---|---|
| `house-family` | 2 din 3 dormitoare nu ating holul sau zona de zi: ajungi la ele prin alt dormitor sau prin baie |
| `house-lshape` | 2 din 3 dormitoare la fel; biroul se atinge numai prin dormitoare |
| `house-compact` | baia se deschide doar din dormitor (acceptabil la 1 dormitor); descrierea spune „2BR”, planul are unul |
| `studio-loft`, `cabin-retreat`, `cabin-lakehouse` | nu au baie |
| `studio-artist` | bucătăria nu e lipită de living |

### De corectat separat (găsite pe drum, nerezolvate aici)

- `rules/houseRoom.ts` folosește încă pasul de 3,00 m (`PITCH = 300`). După decizia cu pereții comuni e 2,75 m, deci încăperile din mai multe module sunt verificate cu 25 cm prea lungi la fiecare îmbinare.
- Biblioteca spune „bucătărie la E / SE” (`solar-orientation.md`); Neufert spune NE / NV. De armonizat.

## 10. Mobilarea, cameră cu cameră

Toate cifrele sunt în **cm**, dacă nu scrie altfel. „Minim” = sub el locul nu funcționează. „Confort” = ținta noastră. Unde nu am găsit o sursă, scrie [MCA].

### Cât loc avem de fapt

| Încăpere | Interior | Arie |
|---|---|---|
| 1 modul | 250 × 250 | 6,25 m² |
| 2 module în linie | 525 × 250 | 13,1 m² |
| 3 module în linie | 800 × 250 | 20,0 m² |
| 4 module în pătrat | 525 × 525 | 27,6 m² |

La 2 module încăperea crește în lungime, dar **lățimea rămâne 250**. Multe repere cer 275–350 pe latura scurtă, deci nu le atingem nici cu 3 module în linie. Camerele confortabile se fac în L sau în pătrat.

### Reguli comune

| Ce | Minim | Confort | Sursă |
|---|---|---|---|
| Trecere pentru o persoană | 60 | 70 | corpul în mișcare ≈ 69 [N p. 29] |
| Trecere principală, între uși | 90 | 120 | [N p. 147], [WD p. 13] |
| Ușă de cameră / baie / intrare (gol liber) | 80 / 70 / 90 | 90 | [N p. 113] |
| Raza ușii | liberă complet | + 30 în plus în dreptul patului | [MCA] |
| Suprafața ferestrei | 1/8 din podea | o fereastră de-a noastră (2,5 m²) ajunge la 3 module | [KB]; pentru bucătărie [N p. 150] |

**Ordinea de mobilare:** ușa și drumul ei → piesa mare (pat, canapea, blat) pe perete plin → piesa legată de fereastră (birou, masă) → depozitarea pe peretele rămas.

### Living

| Distanță | Minim | Confort | Sursă |
|---|---|---|---|
| Lățimea zonei de stat | 300 (1–2 persoane) | 350 (de la 3) | [LHS C2.6]; noi avem 250 |
| Canapea – măsuță | 35 | 45 | [KB] |
| Ochi – ecran | 1,5 × diagonala | 2 × | [MCA] |
| Trecere pe lângă grup | 60 | 90 | ca mai sus |

- **1 modul:** canapea de 2–3 locuri, măsuță, un TV de cel mult ≈ 43″. Fără masă de mese. E un colț de stat, nu livingul unei familii.
- **2 module:** un modul de stat + un modul de masă (4–6 locuri). **O singură canapea și un singur TV.**
- **3–4 module:** grupul de stat în mijloc sau în L, masa lângă bucătărie, o bibliotecă pe peretele de nord.
- **Fereastra:** ecranul stă perpendicular pe ea. Nici în fața ferestrei (contralumină), nici vizavi (reflexii). Canapeaua poate sta cu spatele la o fereastră doar dacă spătarul rămâne sub parapet. [MCA]
- Drumul dintre uși nu trece între canapea și măsuță. [MCA]

### Locul de masă

| Distanță | Minim | Confort | Sursă |
|---|---|---|---|
| Loc la masă, de persoană | 60 × 40 | 65 × 40 | [N p. 154] |
| De la masă la perete, cu scaun ocupat | 45–50 | 80, ca să te ridici | [N p. 154] |
| Trecere prin spatele celui așezat | 55 în plus | 60 în plus | [N p. 154] |
| Masă rotundă, 4 persoane | ⌀ 90 | ⌀ 110–125 | [N p. 154] |

- **1 modul:** masă 120 × 75–80 cu 4 scaune, sau masă cu banchetă pe o latură (banca se lipește de perete și câștigă loc). Șase scaune încap pe hârtie, dar nu te mai ridici de la masă.
- **2 module:** masă pentru 6, plus bufet cu 80 liber în față.
- **Fereastra:** lumină de pe latura mesei, cu acces spre terasă. Vest sau sud pentru cină, est pentru micul dejun. [N p. 154]
- **Orice casă are un loc de masă**, în bucătărie sau în living. [WD p. 12]

### Bucătărie

| Distanță | Minim | Confort | Sursă |
|---|---|---|---|
| Culoar de lucru | 120 (noi acceptăm azi 90–100) | 150 | [N p. 149] |
| Blat între chiuvetă și plită | 60 | 90–120 | [N p. 149] |
| Blat de partea cealaltă a plitei | 30 | 60 | [N p. 149] |
| Blat de așezat lângă frigider | 40 | 60 | [KB] |
| Plită – hotă | 65 | 75 | [N p. 150], producător |
| Triunghi chiuvetă–plită–frigider | laturi 120–270 | suma ≤ 660 | [KB], nu e în Neufert |

- **Ordinea pe blat:** frigider → blat → chiuvetă → **blat ≥ 60** → plită → blat ≥ 30. Plita nu e niciodată lipită de chiuvetă, de frigider sau de un perete lateral.
- **1 modul:** două fronturi de 60 cu 120–130 între ele (încap exact în 250), sau L cu masă mică pentru 2. Insula nu încape.
- **2 module:** front lung sau L, plus loc de masă pentru 4. Insulă doar cu 120 pe toate laturile de lucru, deci nu în 250 lățime. **O singură chiuvetă și o singură plită.**
- **Fereastra:** deasupra blatului sau a chiuvetei, cu parapetul peste blat, ca să se deschidă. Plita nu stă sub fereastră. [N p. 150], [MCA]

### Dormitor

| Distanță | Minim | Confort | Sursă |
|---|---|---|---|
| Pat de o persoană / de două | 90 × 200 / 140 × 200 | 90 / 160 × 200 | [N p. 158], [KB] |
| Lângă pat, pe latura folosită | 60 | 75 | [KB]; 75 la [LHS C1.1] |
| A doua latură, la pat dublu | 0 (compact) | 60–75 | la fel |
| La picioarele patului | 50 | 75 | la fel |
| Dulap: adâncime | 55 | 60–65 | [N p. 159] |
| Dulap: lungime de persoană | 60 (copil) | 100 | [WD p. 17], [KB] |
| În fața dulapului | 60 uși glisante | 80 uși batante | [MCA] |

- **1 modul, o persoană:** pat 90, dulap 60 × 100, birou 120 × 60 sub fereastră sau lângă ea.
- **1 modul, doi adulți (compact):** pat 140 pe colț, acces pe o latură, dulap 60 × 100. Funcționează, dar e sub reperele de 12–13 m². [N p. 157], [WD p. 17]
- **2 module, doi adulți:** pat 160 cu capul pe peretele lung, 75 pe ambele laturi și 50 la picioare. Dulap 60 × 200 pe peretele scurt, lângă ușă. Ușa dă în jumătatea cu dulapul.
- **Copii, 2 paturi:** paturi suprapuse într-un modul, sau 2 paturi + 2 birouri în două module.
- **Fereastra:** capul patului **nu** stă sub fereastră (curent, frig, nu ajungi la mâner), nici pe peretele cu ușa. Patul stă cu latura spre fereastră sau o vede din față. [WD p. 10], [MCA]
- Dulapul pe perete exterior cere izolație bună și aer în spate. Preferă peretele interior. [N p. 159]

### Baie

| Distanță | Minim | Confort | Sursă |
|---|---|---|---|
| În fața vasului WC | 55 (pragul nostru de blocare) | 75 | [N p. 161] |
| Din axul vasului la perete | 40 | 45 | [N p. 160] |
| În fața lavoarului și a dușului | 60 | 75 | [N p. 161], [KB] |
| Duș | 80 × 80 sau 90 × 75 | 90 × 90 | [N p. 160] |
| Lângă cadă | 55 | 75 | [N p. 161] |
| Baie cu duș, în total | 160 × 200 | 160 × 215 cu mașină de spălat | [N p. 161] |
| Baie accesibilă | 315 × 245, cerc 150 | 95 liber lângă vas | [N p. 161] |

- **1 modul:** duș + lavoar + WC + mașină de spălat, sau cadă + lavoar + WC. **Cadă și duș separate nu încap corect în 250 × 250**: Neufert cere 315 lungime.
- **2 module:** baie completă, sau baie + spălătorie. O baie accesibilă la reperul Neufert cere tot 2 module.
- **Fereastra:** sus, cu parapet înalt; nu deasupra căzii. Ușa deschide preferabil în afară. [WD p. 11]

### Birou în casă și birou de grădină

| Distanță | Minim | Confort | Sursă |
|---|---|---|---|
| Blat | 120 × 60 (laptop) | 120–160 × 80 | [N p. 236], [KB] |
| În spatele biroului, pentru scaun | 80 | 100 | [N p. 235] |
| Loc liber la post | 1,5 m² | 2 m² | [N p. 236] |
| Ochi – ecran | 50 | 70–80 | [N p. 236] |

- **1 modul:** un post de 160 × 80 + bibliotecă, sau două posturi unul lângă altul cu scaunele pe aceeași parte. Două posturi spate în spate nu încap.
- **2 module:** două posturi + masă rotundă de discuții. Masa de 80 cu 2 scaune cere ≈ 220 în lățime. [N p. 236]
- **Fereastra:** lumina vine **din lateral**, privirea e paralelă cu fereastra. Cu fața la geam obosești (contrast), cu spatele ai reflexii. [N p. 236]
- La biroul de grădină, fereastra principală spre est sau vest, biroul pe peretele de nord. E deja implicit la noi.

### Hol

- **Lățime liberă după mobilare:** minim 90, confort 120, 130 unde trafic mare. [N p. 147], [WD p. 13]
- **La intrare:** 120 × 120 liber [MCA], loc de salutat musafiri cam 130 × 200 la confort. [N p. 148]
- **1 modul:** cuier sau dulap 60 × 140, bancă de pantofi, oglindă. Mobila doar pe un perete fără uși.
- **2 module:** dulap continuu pe un perete. Restul rămâne liber: holul e trecere, nu cameră.

### Depozit și spațiu tehnic

- Rafturi de 40–60, culoar 75 (minim 60). Ușa deschide în afară. Dulap nu mai adânc de 100. [N p. 162], [WD p. 13]
- **Echipamente:** 60 liber în față la mașină de spălat, boiler, pompă. Tabloul electric: 80–90 liber. [KB]
- **Spălătorie în 1 modul:** mașină + uscător + chiuvetă pe un front, blat de ≈ 120 pentru împăturit, uscător de rufe. Două fronturi cer 120 între ele. [N p. 163]

### Saună

- **Cabina:** 200 × 120 pentru o persoană întinsă sau două așezate; 200 × 160 pentru două întinse. Înălțime 200–230. [N p. 372–373]
- **Bănci:** 50–60 adâncime, treapta de jos la ≈ 45–50, iar de la banca de sus la tavan 100 (minim 90). [N p. 372–373]
- Ușa deschide în afară. Lângă cabină: loc de schimbat, duș, un loc de odihnă. [N p. 373–374]
- **1 modul:** cabină + antecameră de schimbat. Cu duș și odihnă interioară: 2 module.
- Fereastra e în antecameră sau îngustă în cabină, spre vedere, nu spre vecin. [MCA]

### Atelier și studio

- **Banc de lucru:** 120–200 × 60–100, cu 90 liber în față. [N p. 274–280], [MCA]
- **Mașini:** 40–50 până la perete, pentru curățenie și reparații. Piesele lungi au nevoie de spațiu în linia lucrului. [N p. 280]
- **Fereastra:** parapet de 100–135 deasupra bancului, lumină din lateral. Aspirație pentru praf. [N p. 274–280]
- **Studio de pictură sau desen:** lumină de nord, constantă și fără soare direct. Șevaletul are 150–200 liber în spate, ca să te dai înapoi. [KB], [MCA]

### Terasă, pavilion, bucătărie de vară

- **Adâncime:** minim 120–150, confort 180–250. [N p. 155], [LHS C10]
- **Arie:** 5 m² pentru 1–2 persoane, +1 m² de persoană. [LHS C10]
- **1 modul:** masă pentru 4 **sau** canapea cu măsuță, nu amândouă. **2 module:** masă pentru 6 + zonă de relaxare.
- Drum liber de 90 de la ușa casei la marginea deschisă.
- **Bucătărie de vară:** aceleași reguli de blat ca în casă. Grătarul sau plita stau departe de pereți combustibili, după fișa producătorului.

## 11. Ce lipsește în regulile și preseturile noastre (brief pentru 2.23)

**Cum am verificat.** Am trecut toate cele 56 de preseturi prin motorul de reguli, cu pragurile de azi și cu cele din surse, și am măsurat ce regulile nu verifică. Apoi am mobilat automat planurile P1–P6 din §6 cu același cod pe care îl folosește site-ul. Nimic nu e schimbat în cod.

### Concluzia

**Regulile de azi apără bine distanțele dintr-un modul. Nu știu ce înseamnă o cameră bună.** Preseturile trec aproape toate, dar alegerea automată produce greșeli pe care un arhitect le vede din prima:

| Ce iese azi automat | Unde | De ce |
|---|---|---|
| **Capul patului sub fereastră** în 5 din 12 dormitoare | P1, P2, P4, P5, P6 | nicio regulă (BED-01 e necodată) |
| **Pat de 120 pentru părinți** în 11 din 12 dormitoare | toate | `rest` (pat 140) ia un avertisment, deci câștigă `rest-120` |
| **Living din 2 module = două canapele și două televizoare**, fără masă | casa de probă `HK / LL`; în P6 iese bine (masă + canapea), dar din întâmplare | fiecare modul își ia singur presetul |
| **Bucătărie din 2 module = două chiuvete, două plite** | casa de probă `HL / KK` | la fel |
| **Plita lipită de chiuvetă** | aproape toate bucătăriile (`l-shape` e primul ales) | regula există doar la bucătăria de vară |
| **Ecranul vizavi de fereastră, nicio masă în casă** | P1 (`media` + `island`) | LIV-03 și LIV-06 necodate |
| **Canapea-pat în loc de pat, cu capul spre ușa băii** | P5, dormitorul cu două uși și fereastră | niciun preset nu încape; alegerea ia răul cel mai mic și nu spune nimic |

**Descoperirea cea mai utilă:** preseturile se pot **roti**, dar nu se pot **oglindi**. În dormitoarele de colț cu fereastră pe N și E și ușă pe V (P2, P4) niciun preset rotit nu ține capul patului departe de fereastră. Cu varianta în oglindă apar soluții (`window-bed`, pat 160; `social`). Oglindirea dublează variantele fără mobilă nouă.

### A. Reguli care există, cu altă valoare

| Regulă | La noi (trece / blochează) | Referință | Preseturi afectate |
|---|---|---|---|
| **KIT-01** culoar | 100 / 90 | 120 / 90 [N p. 149] | `kitchen/l-shape` (110), `kitchen/island` (100), `summer-kitchen/line` (100), `summer-kitchen/galley` (100) |
| **OFF-02** scaun | 80 / 70 | 100 / 80 [N p. 235] | `bedroom/workspace` (80), `office/dual` (80, primul birou) |
| **BTH-01** în fața WC | 60 / 55 | 75 / 55 [N p. 161] | **niciunul** (toate au ≥ 100) |
| **BTH-04** duș | doar latura scurtă, 80 | acceptă și 90 × 75 [N p. 160] | niciunul |
| **SUM-01, SUM-02** blat la plită | 30 și 60, doar la bucătăria de vară | aceleași valori, în orice bucătărie | vezi KIT-08 mai jos |

### B. Reguli care lipsesc

ID-urile sunt cele din R1, unde există deja textul RO/EN. Cele cu **PRG** sunt noi: se uită la toată încăperea sau casa, nu la o piesă.

| Regulă | Valoare | Gravitate propusă | Ce prinde azi |
|---|---|---|---|
| **PRG-01** o încăpere = un singur set | cel mult 1 plită, 1 chiuvetă, 1 grup TV, 1 masă mare pe încăpere | blochează la chiuvetă / plită; avertisment la rest | living și bucătărie de 2+ module |
| **PRG-02** dormitorul are pat adevărat și dulap | pat ≥ 90 × 200 fiecare; cuplu ≥ 140; dulap prezent | avertisment | `social`, `window-bed`, `twin-guest` (fără dulap), `rest-120` (pentru cuplu) |
| **PRG-03** casa are loc de masă (= LIV-06) | masă ≥ 80 × 60 cu scaune, în bucătărie sau living | avertisment | P1 |
| **BED-01** capul patului | perete plin; nu sub fereastră, nu pe peretele cu ușă | avertisment | `rest-120`, `workspace`, `twin-guest` după rotire |
| **KIT-08** plită – chiuvetă | ≥ 60; niciodată 0 | blochează la 0, avertisment sub 60 | `l-shape` (0), `island` (0), `u-shape` (25) |
| **KIT-06** sprijin lângă plită | ≥ 30 pe ambele laturi | avertisment | `island` (plita între chiuvetă și perete), `l-shape` |
| **LIV-03** ecran și fereastră | nici în fața ei, nici vizavi | recomandare | `living/lounge`, `living/media` cu fereastră la est |
| **OFF-03** birou și fereastră | fereastra în lateral | recomandare | `office/dual`, `office/long-worktop`, `garden-office/desk-wide`, `desk-sofa` cu fereastră la nord |
| **BED-06** adâncimea dulapului | ≥ 55, țintă 60 | avertisment | `rest`, `rest-120` (50); `alcove-guest`, `bunk`, `bathroom/dressing` (51) |
| **BED-07** lungimea dulapului | 100 de adult | recomandare | toate dulapurile din dormitoare au 80 |
| **BTH-03** în fața lavoarului și dușului | trece 75, blochează sub 55 | avertisment | `bathroom/dressing` (60), `bathroom/spa` (65) |
| **KIT-11** loc la masă | 45 minim, 75–80 țintă în spatele scaunului | avertisment sub 45, recomandare sub 75 | `living/dining` (45 N, 40 V), `dining-six` (40 N), `dining-nook` (40), `office/meeting` (40), `summer-kitchen/line` (45) |
| **OFF-01** blatul biroului | 120 × 60 minim, 80 țintă | recomandare | 60 adâncime: `bedroom/workspace`, `office/dual`, `office/long-worktop`, `garden-office/desk-sofa`, `desk-daybed`, `artist-studio/drawing`; 70: `office/single`, `desk-shelf` |
| **LIV-02** distanța la ecran | 1,5 × diagonala | recomandare | `living/media` (167, ar trebui ≈ 275), `lounge` (164, la limită) |
| **LIV-01** canapea – măsuță | 35–50 | recomandare | `living/lounge` (30) |
| **STO-01** în fața rafturilor | 60 | avertisment | `workshop/garden-shed` (36), `workshop/creative` (33) |
| **STO-02** loc la echipamente | 60 în față | avertisment | `storage/utility` (boiler, 30) |
| **BTH-09** baie accesibilă | cerc 150; 95 lângă WC | avertisment | `bathroom/accessible` (85 lângă WC, bara în spate, nu lateral) |

**Nu merită codate acum:** GEN-09, HAL-01 și HAL-02. Preseturile le respectă deja, iar ferestrele noastre depășesc de trei ori minimul pe un modul.

### C. Lista de reparații, în ordine

Efort: **S** sub o oră · **M** o jumătate de zi · **L** o zi sau mai mult.

**Prioritatea 1: se vede din prima că e greșit**

| # | Reparația | Reguli | Efort |
|---|---|---|---|
| 1 | **Mobilarea pe încăpere, nu pe modul.** Seturi pentru 2 module: living (stat + masă), bucătărie (un front + loc de masă), dormitor (pat 160 + dulap 200). `fitRoomLayouts` alege setul, nu suma modulelor | PRG-01 | L |
| 2 | **BED-01 și oglindirea preseturilor** în `bestLayout` (4 rotiri × 2), împreună. Doar regula, fără oglindire, împinge dormitoarele de colț spre canapea-pat | BED-01 | M |
| 3 | **`kitchen/l-shape`, `island`, `u-shape` redesenate**: ≥ 60 blat între chiuvetă și plită, ≥ 30 de partea cealaltă, culoar 120. `island` devine set de 2 module sau dispare din 1 modul | KIT-08, KIT-06, KIT-01 | M |
| 4 | **Dormitorul principal primește pat ≥ 140 și dulap 60 adânc.** Canapeaua-pat rămâne doar pentru oaspeți | PRG-02, BED-06 | M |
| 5 | **Verificare la nivel de casă:** un loc de masă și niciun preset cu încălcări care blochează. Dacă nu se poate, spune-i clientului | PRG-03 | S |

**Prioritatea 2: confort și credibilitate**

| # | Reparația | Reguli | Efort |
|---|---|---|---|
| 6 | Ecranul și biroul perpendicular pe fereastră | LIV-03, OFF-03 | S |
| 7 | Praguri noi, **după** ce preseturile de la 3 și 8 sunt reparate. BTH-01 poate intra imediat | KIT-01, OFF-02, BTH-01 | S |
| 8 | Birouri de 80 adâncime unde încape; 100 pentru scaun în `workspace` și `dual` | OFF-01, OFF-02 | S |
| 9 | Mesele: 4 locuri într-un modul, 6 doar la 2 module | KIT-11 | S |
| 10 | Dulapuri de 60 × 100 în dormitoare | BED-06, BED-07 | S |
| 11 | `bathroom/spa` mutat la 2 module, sau fără duș separat; `dressing` cu 75 în fața dușului | BTH-03, BTH-10 | S |

**Prioritatea 3: cazuri mici**

| # | Reparația | Reguli | Efort |
|---|---|---|---|
| 12 | `living/media`: ecran de cel mult ≈ 100 lățime la 1 modul; `lounge` cu 35–45 la măsuță | LIV-01, LIV-02 | S |
| 13 | `bathroom/accessible`: bară laterală și 95 liber, sau alt nume („cu duș la nivel”) | BTH-09 | S |
| 14 | `storage/utility`: boilerul cu 60 în față | STO-02 | S |
| 15 | Raftul din colț blocat la `workshop/garden-shed` (36 liber) și `workshop/creative` (33) | STO-01, și în atelier | S |
| 16 | `houseRoom.ts`: pasul de 300 → 275 (din §9). **De făcut înainte de 1**, altfel seturile de 2 module se verifică pe o cameră prea lungă | – | S |

**Ordinea pentru 2.23:** 16 → 2 → 3 → 4 → 1 → 5, apoi prioritatea 2. Pragurile se strâng la urmă: dacă le schimbăm întâi, alegerea automată sare la alte preseturi fără să fie mai bune.

### D. Cum știm că e gata

1. Toate preseturile de 1 modul trec fără nicio încălcare care blochează, cu noile reguli.
2. Pe P1–P6 mobilate automat: niciun cap de pat sub fereastră sau pe peretele cu ușă, unde există o variantă (rotită sau oglindită) fără.
3. Orice încăpere din 2–4 module: o singură chiuvetă, o singură plită, cel mult un televizor.
4. Orice casă generată are o masă cu scaune și, pentru cuplu, un pat ≥ 140.
5. Plita are blat pe ambele laturi în toate preseturile de bucătărie.
6. Cazul P5 (dormitor cu două uși și fereastră): fie un preset care încape, fie un avertisment vizibil, fie baia părinților primește un dormitor de 2 module.

**Limitele verificării:** am măsurat preseturile pe codul din 12 dec, cu pereți de 25 cm. La pereți de 30 cm interiorul scade la 240 și două fronturi de bucătărie lasă exact 120. Soluțiile de mobilare propuse aici sunt gândite pe cifre, nu desenate; 2.23 le trece prin verificator.

## 12. De decis de Costin

1. **Dormitorul părinților.** Un modul are 6,25 m², sub reperul de 12–13 m² pentru dublu. **Recomandare:** un modul în varianta compactă, două module la „confort”, după ce livingul are două.
2. **Terasa în limita planului.** Azi consumă un modul din cele 6 gratuite, deci costă o cameră. **Recomandare:** limita numără doar module închise.
3. **Strada.** Fără ea ghicim intrarea. **Recomandare:** o întrebare în Express („În ce parte e strada?”), cu „nu știu” → nord.
4. **Pragurile mai stricte** (§11 A): culoar de bucătărie 120, scaun de birou 100, WC 75. **Recomandare:** da, ca avertisment, nu ca blocare, după ce reparăm preseturile afectate.

Pentru arhitectul partener: dacă minimele din L114 (living 18 m², coridor 1,20 m) obligă o casă privată modulară.

## Surse

- Neufert, *Architects' Data*, ed. 4 (engleză), p. 29, 113, 138, 143–145, 147–150, 154, 155, 157–163, 235–236, 274–280, 372–374, 492. Exemplar privat; aici sunt doar idei reformulate și cifre. Paginile cu orientarea (138), holul (147), locul de masă (154), dormitoarele (157) și băile (161) sunt verificate pe imagine, restul pe textul OCR.
- Greater London Authority, [Housing Design Standards LPG, iunie 2023](https://wandsworth.gov.uk/media/large/Glassmills/CD5/CD5.28_GLA_LPG_Housing_Design_Standards_%282023%29.pdf): C2–C6, C10, tabelul A1.1. Scris mai ales pentru locuințe dense; C2.8, C3.3 și C4.8 sunt „bună practică”, nu minime.
- West Dunbartonshire Council, [Design Standard, oct. 2020](https://west-dunbarton.gov.uk/media/4319775/west-dunbartonshire-council-design-standard-19-oct-2020-2.pdf): p. 7, 9–13, 17.
- [Legea 114/1996, anexa 1](https://legeaz.net/legea-114-1996-locuintei/anexa-nr-1): text neoficial (2011), neverificat în Monitorul Oficial.
- GreenSpec, [Heat Loss Form Factor](https://greenspec.co.uk/building-design/heat-loss-form-factor/).
- Shiksha, Anand, Shekhawat, Agrawal, [Automated generation of circulations within a floorplan](https://www.cambridge.org/core/product/17830B95C3A0B8120CE87C6F8610AA66/core-reader), AI EDAM 39 (2025), e9: citită doar introducerea.
- Biblioteca noastră: `pattern-language`, `solar-orientation`, `natural-light-ventilation`, `room-dimensions`.
- **Necitite**: ghidul irlandez *Quality Housing for Sustainable Communities* și NP 057-02. Site-ul irlandez refuză citirea automată, iar textul NP 057-02 nu l-am găsit.
