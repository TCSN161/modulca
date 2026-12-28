# R16 — Ce variante de acoperiș oferim

**27 dec 2026 · pentru Costin, inginer și arhitect.** Doar cercetare, fără cod. Nimic nu este verificat de inginer sau de arhitect. Tot ce ține de rezistență este **de confirmat de inginer**.

Legendă: ✅ citit pe sursă · 🟡 doar din rezumat de căutare · 🧮 calculat aici din geometrie · ❓ presupunere / de confirmat.

---

## 0. Pe scurt

**Decis de Costin, 27 dec 2026:** „începem cu plat cu margine și într-o apă, și în 2 ape, standard, și o să adăugăm și în 4 ape și fluturele după.”

| Lot | Varianta | Soluția propusă aici | Pentru |
|---|---|---|---|
| **Primul** | **Plat, cu margine dreaptă** | panta de 2 % nu se vede din față, jgheab în spate | mediu, înalt, terase acoperite; orice formă de plan |
| **Primul** | **Într-o apă** | 5°, EPDM | mediu, înalt, terase acoperite; un singur rând |
| **Primul** | **În două ape** | 15°, EPDM, coama în lungul rândului (§3.4) | mediu, înalt, terase acoperite; un singur rând |
| **După** | **În patru ape** | 15°, folosește piesele de la două ape (§3.5) | mediu, înalt |
| **După** | **Fluture** (cel japonez) | 5°, după răspunsul inginerului și un prototip (§3.6) | mediu, înalt; un singur rând |
| Nedecis | Atic pe 4 laturi · verde | | |
| Nu | Terasă pe care se urcă, în modulul standard | | |

- **De văzut cu ochiul:** [macheta 3D](roof-mockup/2026-12-27-R16-macheta-acoperisuri.html) a celor trei forme din primul lot (se descarcă și se deschide în browser; machetă, neverificată de inginer; sursa este în `roof-mockup/`).
- **Modulele de cel mult 2,50 m rămân plate.** Nu au rezervă pentru nimic în plus.
- **O singură alcătuire pentru tot primul lot:** aceleași straturi și același EPDM, doar altă înclinare. Pereții rămân identici, se schimbă numai piesa de deasupra.
- **Fluturele cere cea mai multă atenție:** strânge apa exact deasupra camerei (§3.6).
- **Traseul de autorizare nu se schimbă** la mediu și înalt din cauza formei (§5). Înălțimea maximă din regulamentul local trebuie verificată.

Unghiurile și materialele de mai sus sunt recomandarea acestei note; decizia lui Costin privește formele și ordinea lor.

![Secțiuni](img/2026-12-27-R16-sectiuni.png)

![Drumul apei](img/2026-12-27-R16-drumul-apei.png)

---

## 1. Două înțelesuri pentru „terasă”

| Înțeles | Ce înseamnă | Ce facem |
|---|---|---|
| **Terasă = modul fără pereți** (ca în aplicație) | Azi are două opțiuni: fără acoperiș sau cu acoperiș plat. Poate primi aceleași forme ca și camerele | cele trei forme din primul lot se aplică și la terasa acoperită, după calculul la vânt |
| **Terasă = acoperiș plat pe care se urcă** | Alt produs: încărcare de oameni, balustradă, scară, pardoseală peste membrană | nu în modulul standard (§3.9) |

CATUC folosește cuvântul în ambele feluri: „terase acoperite” la anexe (art. 294 și 299) și „tip terasă” pentru acoperișul orizontal (definiția „Acoperiș”) ✅. Pachetul nostru scrie deja „terasă **necirculabilă**”; păstrăm formularea.

---

## 2. Baza comună

### 2.1 Straturile

Toate variantele recomandate folosesc acoperișul cald din R10 și R13. De la interior la exterior:

| # | mm | Strat | Observație |
|---|---|---|---|
| 1 | 12,5 | tavan (opțional) | nu intră în cei 20 cm |
| 2 | 120 | grinzi, gol neventilat | secțiunea: inginerul |
| 3 | 18 | OSB/3 | |
| 4 | ~0 | barieră de vapori, continuă | |
| 5 | 60 azi; 100–120 recomandat de R13 | PIR | +4…6 cm față de cotele de mai jos |
| 6 | 1,14 | EPDM lipit | |

**Condens:** toată izolația stă deasupra platelajului, deci platelajul rămâne cald (R13 §4.1). Forma nu schimbă concluzia, cu o excepție: în dolia fluturelui izolația nu are voie să se subțieze. Baia și sauna se calculează separat ❓.

**Un singur material pentru orice pantă.** Ghidul Elevate arată EPDM lipit cu pantă „Unlimited” ✅ ([Elevate, ghid 2026](https://www.buildsite.com/pdf/elevate/Elevate-RubberGard-EPDM-Design-Guide-2950483.pdf), tabelul 1). Este un ghid pentru SUA; se cere confirmarea furnizorului din România ❓. Prin urmare, acoperișurile în pantă **nu au nevoie de tablă sau țiglă** ca să fie etanșe. Dispare și înălțimea în plus care scotea panta din discuție în R10 §7.

### 2.2 Panta minimă

| Soluție | Pantă minimă | Sursă |
|---|---|---|
| EPDM | 2 % recomandat (6,4 mm pe picior); obligatoriu scurgere completă, fără apă după 48 h | ✅ ghidul Elevate, p. 17 |
| Acoperiș plat, practica britanică | proiectat 1:40 ca să iasă cel puțin 1:80 | 🟡 [LRWA](https://www.lrwa.org.uk/wp-content/uploads/2024/02/Guidance-Note-No-7-v2-05.2020.pdf), [LABC](https://www.labcwarranty.co.uk/hubfs/Blog/Blog%20PDFs/labcw-zero-falls-flat-roofs-policy-1.pdf) |
| Tablă fălțuită click Lindab SRP25N | 8° | ✅ [Lindab](https://www.lindab.com/Catalog/building-products/roof/roofing/srp25n/) |
| Tablă Ruukki Classic C / D | 1:7 (≈ 8°) | ✅ [instrucțiuni Ruukki](https://media.voog.com/0000/0045/1684/files/Ruukki%20manual.pdf), p. 24 |
| Panou sandwich TeraSteel | 7 % | 🟡 [fișa](https://filge.ro/wp-content/uploads/2025/09/Fisa-Tehnica-TerraSteel-Acoperis.pdf) |
| Șindrilă bituminoasă IKO (UK) | 15° | 🟡 [IKO](https://ikogroup.co.uk/wp-content/uploads/2024/08/Technical-Data-Sheet-TDS-IKO-Armourshield-Plus-Shingles.pdf) |
| Țiglă Bramac Skandia | 15–17° | ✅ R10 §7 |

**De ce 5° la „o apă”:** diferența de cotă este de 26 cm pe un modul 🧮 (la 8° ar fi 42 cm). Se vede că e o formă aleasă, apa pleacă repede și înălțimea rămâne mică.

### 2.3 Zăpada: CR 1-1-3/2012

Citit pe [Portalul Legislativ](https://legislatie.just.ro/Public/DetaliiDocumentAfis/222554) ✅ (forma de bază; varianta consolidată din 2013 nu a fost citită ❓).

- Zăpada pe sol, tabelul A.1: **1,5 / 2,0 / 2,5 kN/m²**. Exemple: Cluj-Napoca, Timișoara, Constanța 1,5; București, Brașov 2,0; Iași, Tulcea 2,5. Peste 1000 m altitudine valoarea crește.
- Până la 30°, coeficientul este **0,8**, deci **plat, o apă și două ape au aceeași încărcare de bază**: 1,2 / 1,6 / 2,0 kN/m² 🧮. O pantă de 5–15° **nu** reduce zăpada de calcul.
- **Două ape:** codul cere și cazuri asimetrice, cu zăpadă aglomerată pe o singură parte (pct. 5.2) ✅. Grinda de coamă și prinderile se verifică și așa.
- **În dolie:** coeficientul urcă la 0,8 + 0,8·α/30. La 5° iese 0,93, adică ≈ **17 % mai mult** în mijloc 🧮. Codul dă formula la acoperișuri cu mai multe deschideri; dacă se aplică și la fluture spune inginerul ❓.
- **Lângă un atic:** regula 2·h / s_k, minimum 0,8. Un atic de 15 cm rămâne la minimum 🧮.
- **Lângă o casă mai înaltă** zăpada se poate aglomera mult: componenta de vânt merge de la 0,8 până la 4,0 (pct. 5.5). Asta contează la **orice** formă și este cea mai importantă întrebare de zăpadă pentru o anexă lipită de casă ❓.

### 2.4 Vântul: CR 1-1-4/2012

- La acoperișul plat cu margini drepte, coeficientul de sucțiune este **−1,8 la colțuri, −1,2 pe margine, −0,7 în câmp** ✅ (tabelul 4.2, aceeași pagină). Colțurile se prind mai des.
- Copertinele au reguli separate (cap. 4.3) ✅; valorile nu au putut fi citite ❓. **Terasa acoperită** este cazul delicat: vântul intră pe dedesubt și ridică acoperișul, iar modulul stă pe reazeme, fără fundație. Ancorarea se calculează separat.
- Valorile pentru una, două și patru ape și pentru fluture nu au putut fi citite ❓. Le ia inginerul din cod.

### 2.5 Înălțimi 🧮

Cota de azi, plus ce adaugă forma. Cu PIR 100–120 se adaugă încă 4–6 cm.

| Varianta | În plus | Mediu (azi 3,00) | Înalt (azi 3,30) | Jos / jos îngropat (max. 2,50) |
|---|---|---|---|---|
| Plat, margine dreaptă | +0,05 | **3,05** | **3,35** | rămâne marginea de azi |
| Într-o apă, 5° | +0,26 | **3,26** | **3,56** | nu |
| Fluture, 5° | +0,22 | **3,22** | **3,52** | nu |
| Atic pe 4 laturi (15 cm) | +0,15 | 3,15 | 3,45 | nu |
| **Două ape, 15°**, un rând | +0,40 | **3,40** | **3,70** | nu |
| Două ape, 15°, două rânduri sub o coamă | +0,77 | 3,77 | 4,07 | nu |
| Patru ape, 15°, un rând | +0,40 | 3,40 | 3,70 | nu |
| Verde | +0,20 | 3,20 | 3,50 | nu |
| Circulabil | ≈ +1,15 | ≈ 4,15 | ≈ 4,45 | nu |

La „o apă” există și varianta fără creștere: modulul înalt rămâne la 3,30 m, iar tavanul coboară de la 2,70 la ≈ 2,45 m spre spate. Cere însă pereți de înălțimi diferite, deci nu o propunem la început.

### 2.6 Transport

- Limita rutieră: **4,00 m înălțime**, **2,55 m lățime** 🟡 ([OG 43/1997, anexe](https://legeaz.net/og-43-1997-regimul-drumurilor/anexa-nr-2)).
- Fără spațiul de sub modul, corpul are 2,85 m (mediu) și 3,15 m (înalt). Platforma poate avea deci cel mult ≈ **1,15 m**, respectiv **0,85 m** 🧮. Cu „o apă” montată din fabrică rămân ≈ 0,89 și 0,59 m 🧮.
- **Propunere:** caseta plată merge montată; formele în pantă vin ca **piese separate**, puse pe teren. Membrana de la îmbinări se lipește atunci pe șantier ❓.
- Modulul de 3,00 m depășește lățimea normală de 2,55 m, oricare ar fi acoperișul. Condițiile de transport se verifică separat ❓.

---

## 3. Variantele

### 3.1 Plat cu EPDM, ca azi

- **Apa:** pantă de 1,5–2 % spre nord, jgheab exterior, burlan.
- **Plus:** cel mai ieftin și cel mai jos; merge în orice formă de plan.
- **Minus:** panta se vede pe laterale, lucru semnalat deja la feedback.
- **De verificat:** în desene, cei 6 cm de pantă pe un modul se scad din grindă, deci grinda de 12 cm ajunge la ≈ 6 cm la capătul de jos 🧮. Alternative: pene de PIR sau grindă înclinată. Este o întrebare pentru inginer.

### 3.2 Plat, cu margine dreaptă ← primul lot

O ramă orizontală pe **trei laturi**, cu ≈ 5 cm peste punctul înalt al membranei. Latura din spate rămâne deschisă spre jgheab.

- **Apa:** iese liber în spate. Dacă jgheabul se înfundă, apa curge pe lângă casă, nu în ea.
- **Răspunde la ideea lui Costin** cu „atic de jur împrejur”, fără guri prin atic și fără pericol de umplere.
- **Minus:** din spate se vede jgheabul.
- **Mai multe module:** în rând, un jgheab. În L, două. La două sau trei module pe adâncime panta se adună: 2 % înseamnă 12 cm la 5,75 m și 17 cm la 8,50 m 🧮. Trebuie pene de PIR sau pantă proprie pe fiecare rând.
- **Panouri solare:** da, cu lestare sau cleme. K2 cere 60 cm până la margine 🟡 ([K2 S-Dome](https://www.vpsolar.com/download/catalog/Strutture/K2/S-Dome-V-10/K2_S-Dome%20V%2010%20System_en.pdf)), deci pe un modul rămân utili ≈ 1,8 × 1,8 m 🧮.
- **Întreținere:** jgheab curățat, membrană verificată anual.

### 3.3 Într-o apă, 5° ← primul lot

Aceeași casetă, așezată pe o pană. Partea înaltă în față, jgheabul în spate.

- **Apa:** cea mai sigură scurgere dintre toate.
- **Pereții rămân neschimbați.** Triunghiul dintre perete și casetă se închide cu lambriu; pe fața înaltă poate veni mai târziu o fereastră îngustă.
- **Golul de sub pană** rămâne cald și neventilat, ca golul dintre grinzi de azi. De confirmat higrotermic ❓.
- **Mai multe module:** foarte bun în rând. La două module pe adâncime diferența ajunge la **50 cm** 🧮. La început: numai un rând.
- **Panouri solare:** bun dacă panta poate privi spre sud. Atunci jgheabul ajunge în față; clientul alege.
- **Tablă în loc de EPDM:** posibil de la 8°, cu +42 cm în loc de +26 🧮. Opțiune ulterioară.
- **Atenție:** apa nu are voie să cadă pe terenul vecinului (Codul civil art. 611 🟡, [text](https://notari.pro/noul-cod-civil-legea-287-2009/art-611-picatura-stresinii-limite-legale-limitele-juridice-ale-dreptului-de-proprietate-privata)).

### 3.4 În două ape ← primul lot

**Recomandare: 15°, cu EPDM lipit, coama în lungul rândului, din două casete plate rezemate pe o grindă de coamă.**

**Panta și învelitoarea, comparate** (un modul, jumătate de deschidere 1,50 m 🧮):

| Soluție | Urcă | Straturi | Pentru | Contra |
|---|---|---|---|---|
| Tablă la 8° | 21 cm + ≈ 5–8 cm de șipci și suport ❓ | altele: folie, șipci, strat ventilat, coamă ventilată | aspect cunoscut | chiar la limita minimă a producătorilor (8°) ✅; panta abia se vede; încă un meseriaș |
| Șindrilă la 15° | 40 cm + un al doilea platelaj peste PIR ❓ | altele: platelaj de cuie peste izolație, strat de bază | aspect tradițional | chiar la limita minimă IKO UK (15°) 🟡 |
| **EPDM lipit la 15°** | **40 cm** | **aceleași ca la plat și la o apă** | o singură alcătuire, un singur furnizor, fără strat ventilat | se vede o suprafață netedă, închisă la culoare |

**De ce 15°:** forma de casă se citește clar, apa pleacă repede și rămâne deschisă opțiunea de tablă. La 5° sau 8° ar arăta aproape plat; la 20° ar urca 55 cm. La 15° se poate pune mai târziu **tablă fălțuită peste EPDM**, ca supliment de aspect, cu 7° peste minimul producătorilor. Există sisteme de tablă de zinc montate direct pe acoperiș cald cu PIR 🟡 ([VMZINC](https://source.thenbs.com/product/vmzinc-standing-seam-warm-roofing/gagVwnzVouVuHv5ZTm17sX/j41oDTCDdVZ2Qp9DHoNLYj)); prinderea prin membrană și produsul din oțel se cer de la furnizor ❓.

**Straturile**, de la interior la exterior, sunt cele din §2.1: tavan opțional · grinzi 120 · OSB 18 · barieră de vapori · PIR · EPDM lipit. Diferențe:
- PIR-ul se taie la unghi la coamă, ca izolația să rămână continuă; bariera de vapori se lipește peste coamă.
- EPDM-ul trece dintr-o bucată peste coamă, unde membrana permite. Foaia unică, fără îmbinări, este recunoscută ca avantaj la pante mici 🟡 ([JLC](https://www.jlconline.com/how-to/roofing/installing-epdm-rubber-roofs_o)). Detaliul de coamă se cere furnizorului ❓.
- Pe margini: șorț de tablă la frontoane, șorț cu lacrimar la streașină.

**Structura:** căpriorii împing pereții în afară dacă nu sunt legați jos. Ghidurile americane cer grindă de coamă portantă la pante sub 3:12 (≈ 14°) sau când lipsesc legăturile de la tavan 🟡 ([Weyerhaeuser](https://www.weyerhaeuser.com/blog/ridge-board-or-ridge-beam-which-one-does-my-roof-need/), [JLC](https://www.jlconline.com/how-to/framing/ridge-beams-vs-ridge-boards_o)). La 15° suntem aproape de prag, de aceea propunem **grindă de coamă** rezemată pe pereții de capăt și pe pereții comuni. Unde două module sunt deschise unul spre altul, lipsește reazemul din mijloc: grindă mai mare sau stâlp. Totul de confirmat de inginer ❓.

**Înălțimi:** 3,40 m la mediu, 3,70 m la înalt; streașina rămâne la 3,00 / 3,30 m. Tavanul standard rămâne drept, la 2,40 / 2,70 m. Un tavan deschis până la coamă ar ajunge la ≈ 2,80 / 3,10 m, minus grinda 🧮; opțiune ulterioară.

**Direcția coamei și apa:**

| Plan | Coama | Unde merge apa | Când |
|---|---|---|---|
| **1 modul** | clientul o poate roti; implicit cu frontonul spre intrare, ca să nu fie jgheab deasupra ușii | 2 jgheaburi pe laturile joase | primul lot |
| **Un rând** | în lungul rândului | 2 jgheaburi drepte, față și spate; nicio dolie | primul lot |
| **Două rânduri** | o singură coamă, deasupra peretelui comun; +0,77 m 🧮 | 2 jgheaburi exterioare | mai târziu; modulul înalt ajunge la 4,07 m |
| Două rânduri, două coame | câte una pe rând | o dolie chiar peste peretele comun | **nu** |
| **În L** | două coame care se întâlnesc | o dolie în diagonală, ≈ 2,1 m în plan 🧮, spre colțul interior | mai târziu; la început rămâne plat |

La intrarea aflată sub streașină: jgheab deasupra ușii și, de discutat, opritori de zăpadă ❓.

**Montaj:** modulul vine cu tavanul închis și protejat provizoriu. Pe teren: 1 grinda de coamă și frontoanele · 2 cele două casete, fiecare de ≈ 3,00 × 1,55 m 🧮 · 3 izolația și membrana peste coamă · 4 șorțurile, jgheaburile și burlanele. Casetele încap la transport în lățimea normală de 2,55 m. Cum se ridică și ce protecție la ploaie are nevoie modulul între timp: ❓.

**Panouri solare:** pe o singură parte, dacă e orientată bine; suprafața este cam jumătate din acoperiș. Prinderea nu are voie să străpungă membrana fără detaliu de furnizor.

**Întreținere:** două jgheaburi în loc de unul; fără apă strânsă pe acoperiș.

### 3.5 În patru ape ← după primul lot

Apa curge spre toate cele patru laturi; nu există frontoane.

- **Pe un modul** iese o **piramidă**: patru triunghiuri cu vârful în mijloc. La 15° urcă tot 40 cm: 3,40 / 3,70 m 🧮. Potrivită mai ales la foișor.
- **Pe un rând:** coamă în mijloc și câte un capăt teșit. Coama are lungimea rândului minus 3,00 m: 2,75 m la două module, 5,50 m la trei 🧮. Casetele din mijloc sunt **aceleași ca la două ape**; numai capetele sunt piese noi.
- **În L:** muchii plus o dolie în diagonală. Ultimul caz de rezolvat.
- **Apa:** fără dolii la un modul sau un rând, dar cu **jgheab pe toate cele patru laturi**, inclusiv deasupra intrării.

**De ce vine după:**
1. Are nevoie de casete triunghiulare și de **patru grinzi de muchie** pe diagonală, de ≈ 2,2 m fiecare 🧮, care se întâlnesc într-un singur punct. Nodul din vârf îl rezolvă inginerul ❓.
2. PIR-ul și membrana se taie oblic la fiecare muchie: mai multă manoperă și mai multe deșeuri.
3. Pentru panouri solare rămân triunghiuri mici.
4. Folosește piesele de la două ape, deci **se construiește natural după ele**.

**Ce îi trebuie:** detaliile de la două ape confirmate, calculul muchiilor și al vârfului, detaliul de membrană la muchie, schema de vânt și zăpadă pentru patru ape (necitită în cod ❓). Straturile sunt aceleași ca în §2.1.

### 3.6 Fluture (cel japonez) ← după primul lot, cu prototip

Două pante de 5° coboară spre o dolie în mijloc. Apa merge prin dolie spre capete și coboară pe burlane.

- **Dolia:** minimum 30 cm lățime și 6 cm adâncime, după practica din Noua Zeelandă 🟡 ([BRANZ](https://www.branz.co.nz/design-build/articles/membrane-internal-roof-gutters)). Panta de-a lungul ei: noi propunem 1:80, adică ≈ 4 cm pe modul 🧮.
- **Ieșiri:** câte una la fiecare capăt, de cel puțin 75 mm 🟡 ([BRANZ](https://www.branz.co.nz/design-build/articles/internal-gutters-and-flow-capacity)), prin peretele de capăt, cu burlanul **pe exterior**. Nu trecem țeava prin cameră.
- **Preaplin obligatoriu**, într-un loc vizibil, ca să anunțe înfundarea ✅ ([codul neozeelandez pentru acoperișuri metalice](https://www.metalroofing.org.nz/cop/roof-drainage/outlets)). Dimensionarea se face după EN 12056-3 ❓.
- **Dacă se înfundă de tot:** se pot aduna ≈ 0,55 m³ de apă, adică **peste o jumătate de tonă pe modul** 🧮.
- **Îngheț și frunze:** în Sapporo cele mai multe case noi au acoperiș plat sau în M; institutul de cercetare din Hokkaido spune că riscul de infiltrații este cunoscut 🟡 ([HRO](https://www.hro.or.jp/upload/51707/yanenoyukishori.pdf)). Frunzele și nisipul din canal fac apa să dea pe dinafară 🟡 ([Hokkaido Shimbun](https://www.hokkaido-np.co.jp/article/1347235/)). Acolo se montează des cabluri încălzite 🟡.
- **Plus real la mai multe module:** dolia merge drept prin tot rândul, iar la îmbinarea dintre rânduri nu ajunge apă.
- **În L:** fiecare rând cu dolia lui; capătul din colț cere detaliu separat. La început: numai în rând.
- **Panouri solare:** posibil, dar cu umbră și cu acces mai greu la dolie.
- **Întreținere:** curățare de cel puțin două ori pe an ❓. Trebuie scrisă în manualul clientului.

### 3.7 Atic pe toate cele 4 laturi

Arată ca o cutie perfectă, dar apa iese numai prin guri în atic.

- Hidroizolația trebuie ridicată: Elevate cere 20 cm ca regulă și acceptă mai puțin doar peste nivelul maxim posibil al apei ✅; practica britanică este 15 cm 🟡.
- Două guri, sau o gură și un preaplin 🟡 ([NHBC](https://www.scribd.com/document/646580193/NHBC-Standards-2011-Roofs)).
- Înfundat, un atic de 15 cm ține ≈ **1,2 tone de apă** 🧮.
- Din față arată la fel ca varianta 3.2, care este mai ieftină și mai sigură. **Nedecis**, eventual ca bază pentru acoperișul verde.

### 3.8 Acoperiș verde

- Un sistem Bauder pornește de la **125 mm și 115 kg/m²** saturat, fără plante și hidroizolație 🟡 ([fișă în arhiva Camden](https://camdocs.camden.gov.uk/CMWebDrawer/Record/10288927/file/document)).
- Înseamnă ≈ 1,15 kN/m² permanent, peste zăpada de 1,2–2,0. Grinzile se recalculează.
- **Nedecis**, eventual ca supliment peste acoperișul plat.

### 3.9 Acoperiș pe care se urcă

Cere încărcare de oameni, balustradă, scară și dale. Balustrada are 1,10 m în Marea Britanie 🟡; valoarea românească rămâne de confirmat ❓. Totalul trece de 4,4 m la modulul înalt. **Nu** în modulul standard; doar ca proiect separat.

### 3.10 Altele verificate

- **Panou sandwich metalic**, de la 7 %: rapid și ușor, dar arată industrial și face zgomot la ploaie ❓. Posibil doar la magazii.
- **Pergolă cu lamele** la terasa deschisă: nu este un acoperiș. Merită o discuție separată, pentru că pergolele demontabile au regimul lor (art. 299 alin. (2) lit. b) pct. 4).

---

## 4. Tabel comparativ

Costul este **relativ la acoperișul plat de azi**; nu avem oferte, deci nu dăm sume.

| | Cost în plus | Siguranța la apă | Mai multe module | Aspect | Solar | Lucru în aplicație |
|---|---|---|---|---|---|---|
| **Plat, margine dreaptă** | mic | bună | toate formele | modern, curat | bun | **mic** |
| **Într-o apă 5°** | mic–mediu | **foarte bună** | un rând | modern, cu formă | bun | **mediu** |
| **Două ape 15°** | mediu | foarte bună | un rând | tradițional | pe o parte | **mediu–mare** |
| Patru ape 15° | mediu–mare | foarte bună, 4 jgheaburi | un rând | clasic, pavilion | slab | mare |
| Fluture 5° | mediu–mare | atenție mare | în rând | cel mai special | posibil | mediu–mare |
| Atic pe 4 laturi | mediu | atenție mare | toate, cu guri multe | cutie perfectă | bun | mediu |
| Verde | mare | bună | ca la plat | verde | parțial | mediu |
| Circulabil | foarte mare | atenție mare | — | — | nu | mare |

### Ce înseamnă în aplicație

| Parte | Margine dreaptă | O apă | Două ape | Patru ape | Fluture |
|---|---|---|---|---|---|
| Alegerea formei și regulile (≤ 2,50 m = plat; un rând) | mic | mic | mic | mic | mic |
| 3D | mic | mediu | mediu | mediu | mediu |
| Fațade și secțiune | mic | mediu | mediu | mediu | mediu–mare |
| Planul acoperișului | mic | mic | mic–mediu | mediu | mediu |
| Detalii 1:5 și memoriu | mic | mediu | mediu | mare | mare |
| Cost și materiale | mic | mediu | mediu | mediu | mediu |
| Texte în 3 limbi | mic | mic | mic | mic | mic |

Două ape scade de la „mare” la „mediu” pe rândurile de desen, detalii și materiale pentru că păstrează aceleași straturi și se limitează la un singur rând.

**Ordinea decisă (Costin, 27 dec):** primul lot = plat cu margine dreaptă, într-o apă, în două ape. După el: patru ape și fluture.

### Reguli convenite pentru cod (27 dec)

1. **PR-uri separate, în ordinea aceasta:** (a) alegerea acoperișului + plat cu margine dreaptă; (b) într-o apă; (c) în două ape. Apoi patru ape, apoi fluture, după un prototip.
2. **Un acoperiș apare pe site numai când are tot:** 3D, fațade, secțiune, plan de acoperiș, materiale, cost și textele RO/EN/NL.
3. Modulele de 2,50 m rămân plate.
4. Proiectele salvate își păstrează acoperișul de azi.
5. La început, „într-o apă” și „în două ape” numai pentru module pe un rând. Formele în L și pătrat rămân plate.
6. Costin aprobă prețul fiecărei variante, după ce avem oferte.
7. Pachetele cu acoperiș nou nu se vând până nu confirmă inginerul.
8. Codul începe după ce site-ul este din nou pornit și după ce intră PR-urile deschise care ating aceleași fișiere (`store.ts`, `materials.ts`, `memoriu.ts`, `geometry.ts`, `ElevationDrawing.tsx`). **Nu ține în loc beta din 11 ianuarie.**

---

## 5. Autorizare

Citit în `docs/references/catuc/catuc-169-2026-text.md` ✅. Interpretările rămân de confirmat de arhitect.

| Situație | Ce spune textul | Efect |
|---|---|---|
| **Fără formalități** (art. 299 alin. (2) lit. c)) | anexe cumulat ≤ 20 mp, „înălțime 2,5 m”, fără fundație, demontabile | orice formă în plus depășește limita → **rămâne plat** |
| **Notificare** (art. 294 alin. (2) lit. a) pct. (i)) | anexe cumulat ≤ 50 mp, la sat; **nu apare o limită de înălțime**; se respectă documentația de urbanism | formele din primul lot (3,05–3,70 m) **nu schimbă traseul**; regulamentul local poate limita înălțimea |
| **Autorizație** | restul cazurilor | forma se vede în proiect |
| **Schimbarea ulterioară a acoperișului** (art. 294 alin. (2) lit. b) pct. (ii)) | înlocuire sau reconfigurare cu maximum 0,50 m în plus, prin notificare | o anexă plată poate primi mai târziu o altă formă |
| **Panouri solare** (art. 299 alin. (2) lit. a) pct. 13) | fără formalități, cu înștiințare prealabilă | valabil la orice formă; condițiile din articol se verifică |

**Unde se măsoară înălțimea:** definiția din CATUC pleacă de la terenul natural, din punctul cel mai de jos. Înălțimea totală merge până la cel mai înalt element; înălțimea fațadei, la acoperișul plat, merge până la **partea de sus a aticului**. Deci **aticul se numără în ambele cazuri**. Art. 299 nu spune care dintre ele se aplică ❓. Pe un teren în pantă, chiar și modulul de 2,50 m poate depăși limita, pentru că se măsoară din punctul cel mai de jos.

---

## 6. Întrebări pentru specialiști

Texte scurte, gata de trimis de Costin: [pentru inginer](2026-12-27-R16-intrebari-inginer.txt) · [pentru arhitect](2026-12-27-R16-intrebari-arhitect.txt). Lista completă:

**Inginer**
1. Panta acoperișului plat: grindă tăiată (12 → 6 cm), grindă înclinată sau pene de PIR? Dar la 2–3 module pe adâncime?
2. Caseta înclinată la 5° pe o pană peste pereții standard: cum se prinde și cum se contravântuiește triunghiul?
3. Fluture: grinzile reazemă pe o grindă de dolie de 3 m sau traversează modulul? Ce coeficient de zăpadă se ia în dolie?
4. Ce adâncime de apă se ia în calcul când ieșirile sunt înfundate (fluture, atic)?
5. Anexă lipită de o casă mai înaltă: cât crește zăpada și ce grinzi trebuie?
6. Terasa acoperită, fără pereți: ridicarea de la vânt la plat și la 5°; câte ancore?
7. Golul de sub pană: rămâne neventilat? Calcul higrotermic, inclusiv pentru dolie.
8. Acoperiș verde: ce grinzi pentru +1,15 kN/m² permanent?
9. Piesele de acoperiș montate pe teren: prinderi, ridicare, îmbinarea membranei.
10. **Două ape, 15°:** grindă de coamă portantă sau căpriori legați jos? Ce secțiune pe ≈ 2,75 m, inclusiv cu zăpadă doar pe o parte?
11. **Două ape:** unde reazemă grinda de coamă pe pereții de capăt și pe cei comuni? Ce se face când două module sunt deschise unul spre altul?
12. **Două ape:** frontonul triunghiular: cadru separat sau parte din casetă? Cum se prinde la vânt?
13. **Două ape:** pe EPDM neted, la 15°, sunt necesari opritori de zăpadă deasupra intrării?
14. **Patru ape:** grinzile de muchie și nodul din vârf, pe un modul de 3 × 3 m; reazeme la colțuri pe stâlpii de 10 × 10?

**Arhitect**
1. Marginea dreaptă pe trei laturi este suficientă vizual sau vreți atic complet?
2. La art. 299, cei 2,5 m se măsoară până la cel mai înalt element? Dar pe teren în pantă?
3. Pe traseul notificării, ce limită de înălțime apare de obicei în regulamentele locale?
4. La „o apă”: partea înaltă în față sau spre grădină? Lăsăm clientul să o rotească?
5. În ce zone se cere acoperiș în două sau patru ape? Se cere și o pantă sau o învelitoare anume (țiglă, tablă)?
6. La două ape: 15° cu EPDM la vedere este acceptabil estetic sau tabla deasupra ar trebui să fie standard?
7. Cu frontonul sau cu streașina spre intrare? Cât de mare să fie streașina?

**Furnizorul de membrană**
1. EPDM lipit la 5° și în dolie: detaliu standard, garanție, distribuitor în România?
2. Cum se face îmbinarea de șantier între module?
3. Detaliul peste coamă și peste muchie; membrană dintr-o bucată pe un rând de module?
4. Se poate monta tablă fălțuită peste EPDM, la 15°? Cum se prinde?

---

## 7. Observații găsite pe drum (nu s-au reparat)

- **Panta la module pe adâncime.** Desenele limitează căderea la 6 cm. La 5,75 m iese ≈ 1 %, la 8,50 m ≈ 0,7 % 🧮, iar textul spune „1,5–2 %” (`sectionSheet.tsx:121`, `viewSheets.tsx:38`, `elevationOpen.tsx:72`). De corectat odată cu acoperișul cu margine dreaptă.
- **Izolația:** aplicația are încă PIR 60; R13 recomandă 100–120. Dacă se decide, se schimbă înălțimile și merită făcut în același pas.

## 8. Limitele acestei note

- Nu s-au cerut oferte și nu există prețuri.
- Valorile britanice, neozeelandeze și japoneze arată buna practică, nu norma din România. Normativul românesc pentru hidroizolații (NP 040) nu a putut fi citit ❓.
- Valorile de vânt pentru pante și copertine nu au fost citite ❓.
- Schițele sunt schematice, nu detalii de execuție.
