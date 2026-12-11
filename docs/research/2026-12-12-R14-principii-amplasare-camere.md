# R14: Principii de amplasare a camerelor (wizard, șabloane, Express)

**Sesiune**: 2.22 (Neufert) · **Data**: 12 dec 2026 · **Pentru**: Costin, apoi sesiunea 8.05 (generatorul) · **Stare**: propunere, nerevizuită de un arhitect · **Doar document, fără cod**

## 0. Pe scurt

**De ce a ieșit prost primul plan Express.** Am rulat generatorul de azi pe cele trei exemple Express și pe patru gospodării tipice. Lista de camere (living, bucătărie, **terasă**, hol, dormitoare…) e turnată în ordine pe un contur fix (linie, L, T, U). De aici vin toate problemele:

- **Terasa taie casa în două** în toate cele șase planuri cu terasă: din bucătărie în restul casei treci doar pe afară.
- **Holul nu leagă nimic.** Ajunge într-un colț, lângă birou și o baie.
- **Conturul U irosește pereți.** La 12 module are 26 de laturi exterioare. Cu același număr de module se poate cu 16.
- **Modulele în plus devin depozite** (până la 3), în loc să mărească livingul.

**Ideea centrală a documentului:** întâi se alege programul (ce camere), apoi se pune holul ca nod, apoi zona de zi spre soare, zona de noapte de cealaltă parte, iar terasa **la urmă**, în afara casei închise, lipită de living.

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

## 10. De decis de Costin

1. **Dormitorul părinților.** Un modul are 6,25 m², sub reperul de 12–13 m² pentru dublu. **Recomandare:** un modul în varianta compactă, două module la „confort”, după ce livingul are două.
2. **Terasa în limita planului.** Azi consumă un modul din cele 6 gratuite, deci costă o cameră. **Recomandare:** limita numără doar module închise.
3. **Strada.** Fără ea ghicim intrarea. **Recomandare:** o întrebare în Express („În ce parte e strada?”), cu „nu știu” → nord.

Pentru arhitectul partener: dacă minimele din L114 (living 18 m², coridor 1,20 m) obligă o casă privată modulară.

## Surse

- Neufert, *Architects' Data*, ed. 4 (engleză), p. 138, 143–145, 147–150, 155, 157, 160, 162, 492. Exemplar privat; aici sunt doar idei reformulate și cifre. Paginile cu orientarea (138) și holul (147) sunt verificate pe imagine, restul pe textul OCR.
- Greater London Authority, [Housing Design Standards LPG, iunie 2023](https://wandsworth.gov.uk/media/large/Glassmills/CD5/CD5.28_GLA_LPG_Housing_Design_Standards_%282023%29.pdf): C2–C6, C10, tabelul A1.1. Scris mai ales pentru locuințe dense; C2.8, C3.3 și C4.8 sunt „bună practică”, nu minime.
- West Dunbartonshire Council, [Design Standard, oct. 2020](https://west-dunbarton.gov.uk/media/4319775/west-dunbartonshire-council-design-standard-19-oct-2020-2.pdf): p. 7, 9–13, 17.
- [Legea 114/1996, anexa 1](https://legeaz.net/legea-114-1996-locuintei/anexa-nr-1): text neoficial (2011), neverificat în Monitorul Oficial.
- GreenSpec, [Heat Loss Form Factor](https://greenspec.co.uk/building-design/heat-loss-form-factor/).
- Shiksha, Anand, Shekhawat, Agrawal, [Automated generation of circulations within a floorplan](https://www.cambridge.org/core/product/17830B95C3A0B8120CE87C6F8610AA66/core-reader), AI EDAM 39 (2025), e9: citită doar introducerea.
- Biblioteca noastră: `pattern-language`, `solar-orientation`, `natural-light-ventilation`, `room-dimensions`.
- **Necitite**: ghidul irlandez *Quality Housing for Sustainable Communities* și NP 057-02. Site-ul irlandez refuză citirea automată, iar textul NP 057-02 nu l-am găsit.
