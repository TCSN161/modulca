/**
 * Terms of use, one text per language. Same order and same meaning in all three.
 * Section titles stay in the messages files (legal.terms.sections.<id>.title).
 *
 * Small markup: "- " starts a list item, "~ " a small print line,
 * **bold** and [label](address) work inside any line.
 */
export const TERMS_SECTIONS = [
  "provider", "acceptance", "description", "accounts", "billing", "betaBonus", "referral",
  "content", "ai", "acceptableUse", "liability", "termination", "law", "contact",
] as const;

export type TermsSectionId = (typeof TERMS_SECTIONS)[number];
export type TermsContent = Record<TermsSectionId, string[]>;

const CONTACT = "[contact@modulca.eu](mailto:contact@modulca.eu)";
const BILLING = "[billing@modulca.eu](mailto:billing@modulca.eu)";
const PRIVACY = "[privacy@modulca.eu](mailto:privacy@modulca.eu)";

const en: TermsContent = {
  provider: [
    "The ModulCA Platform is operated by:",
    "- **Legal entity:** ATELIER DE PROIECTARE MCA S.R.L.",
    "- **Registered address:** Str. Lacul Plopului nr. 10, Sector 5, București, 051735, România",
    "- **Registration (ONRC):** J40/14760/2015",
    "- **CUI:** 35294600",
    `- **Email:** ${CONTACT}`,
    "~ This disclosure is provided in accordance with Romanian Law 365/2002 on e-commerce and EU Directive 2000/31/EC.",
  ],
  acceptance: [
    "By accessing or using ModulCA (\"the Platform\"), you agree to be bound by these Terms of Service. If you do not agree, please do not use the Platform.",
  ],
  description: [
    "ModulCA is an online platform, partly based on AI, where you design small buildings and homes from 3 × 3 m timber modules. You can see them in 3D, make images and drawings, and get an indicative cost and indicative information about permits. ModulCA does not manufacture and does not build.",
    "The Platform is currently in **Beta**. Features may change, and the service may experience downtime or bugs.",
  ],
  accounts: [
    "- You must provide accurate information when creating an account",
    "- You are responsible for maintaining the security of your account credentials",
    "- You must be at least 16 years old to create an account",
    "- One person may not maintain more than one free account",
  ],
  billing: [
    "ModulCA offers free and paid subscription tiers (Explorer, Premium, Architect, Constructor). Paid plans are billed monthly or yearly via Stripe.",
    "- You may upgrade or downgrade your plan at any time via the Customer Portal.",
    "- Downgrades take effect at the end of the current billing period.",
    "- Prices are displayed in EUR and are final. MCA SRL is not registered for VAT (Romanian Fiscal Code art. 310), so no VAT is added. If this changes, the price shown at checkout will already include any VAT due.",
    "- Subscriptions renew automatically until cancelled.",
    `**Right of withdrawal (consumer purchases, EU Directive 2011/83).** If you are an EU consumer, you have the right to withdraw from a paid subscription within **14 days** of purchase without giving any reason. To exercise this right, email ${BILLING} within 14 days. Refunds are issued within 14 days of receipt of your withdrawal request using the original payment method.`,
    "**Digital-service waiver.** By starting to use paid features during the 14-day period (for example, generating AI renders, exporting drawings, or downloading content), you expressly consent to immediate performance of the service and acknowledge that you lose the right of withdrawal once the service has been fully performed, as permitted under Article 16(m) of Directive 2011/83/EU.",
    "**Out-of-court dispute resolution.** We do not commit to using alternative dispute resolution bodies unless required by law.",
  ],
  betaBonus: [
    "New free accounts created until 31 January 2027 receive 3 months of Premium-level features at no cost. Accounts created from 1 February 2027 receive 1 month. People who asked to join the beta before that date and are on our list receive 3 months. The period starts on the day the account is created, applies once per account and requires a confirmed email address. No card is needed and nothing is charged automatically. Afterwards, the account continues on the free Explorer tier, or you may choose a paid plan.",
  ],
  referral: [
    "**Who can take part.** Every ModulCA account holder gets a personal link. You send it to whoever you like; ModulCA never sends invitations on your behalf. The link is used when creating a new account. You cannot refer yourself or keep more than one free account. A friend can be referred only once, and their email address must not have been used with ModulCA before. A code is accepted only for an account created at most 7 days earlier.",
    "**What your friend gets.** After confirming their email address, your friend gets 30 days of Premium for free, with no card and no automatic renewal. While ModulCA is in beta, the link works as a beta invite: instead of the 30 days, the beta promotion applies (3 months at Premium level), on the same terms: no card and no automatic renewal. Someone who already has a paid plan or a beta invite gets no additional benefit.",
    "**What you get.**",
    "- **One Premium month** when your friend saves a first project with at least one module within 30 days of signing up. Granted only if you are on the Explorer plan, after a 7-day check.",
    "- **One more month** when your friend pays a first invoice and 14 days pass without a refund. Granted only if you are on the Explorer plan.",
    "**Limits.** At most 6 months earned per calendar year and at most 10 pending invitations at a time. No rewards are granted beyond these limits. Earned months add up and are used one after another, after the beta promotion if you have one. They do not expire, have no cash value, cannot be redeemed for money and cannot be transferred.",
    "**No reward.** Accounts with disposable email addresses earn no rewards. There is no payment reward if your friend uses the same card as you or is refunded. Bulk sign-ups from the same link or IP address are reviewed before any reward, and the reward may be withheld.",
    "**When earned months end.** We delete nothing. Projects over your plan's limit become locked: you can view, export and delete them, but not edit them. You choose which projects stay active (one change every 30 days), or move to a paid plan, which unlocks all of them.",
    "**Personal data.** You see only the number and status of your invitations, never your friends' names or email addresses. To prevent abuse we keep a fingerprint of the IP address for at most 30 days. See the [Privacy Policy](/privacy).",
    "**Changes.** We may change or end the programme, with notice on this page. Months already granted stay valid, and rewards for conditions met before the notice are granted under the rules in force at that time. In case of fraud or abuse we may cancel rewards obtained that way. The programme does not affect your statutory consumer rights, including the right of withdrawal.",
  ],
  content: [
    "You retain ownership of all designs, configurations, and project data you create on ModulCA. By using the Platform, you grant us a limited license to store and process your content solely for providing the service.",
    "We do not claim ownership over your designs and will not use them for marketing without your explicit written consent.",
    `**AI-generated renders and the public gallery.** Images produced by the AI render pipeline are not protected by classical copyright under EU law because they lack a sufficient human creative input. If you choose to publish a render to our public gallery (via the "Share publicly" checkbox at save time), you grant ModulCA a non-exclusive, perpetual, royalty-free license to display the image alongside visible attribution (QR code or watermark linking back to ModulCA). Commercial reuse by third parties without preserving this attribution is not permitted. You may withdraw a render from the public gallery at any time by emailing ${PRIVACY}.`,
  ],
  ai: [
    "ModulCA uses AI services to generate renders, recommendations, and architectural analysis. AI-generated content is provided \"as is\" and should not be considered professional architectural or engineering advice.",
    "Always consult a licensed architect or structural engineer before making construction decisions based on ModulCA outputs.",
  ],
  acceptableUse: [
    "You agree not to:",
    "- Use the Platform for any unlawful purpose",
    "- Scrape, bulk-copy, or resell ModulCA content or designs",
    "- Abuse AI generation features (excessive requests, harmful content)",
    "- Share account credentials with unauthorized users",
    "- Use automated tools to access the Platform without permission",
    "~ Nothing in this clause restricts your rights to decompile or observe the software for the purpose of interoperability to the extent permitted by Article 6 of Directive 2009/24/EC (EU Software Directive) or by mandatory local law.",
  ],
  liability: [
    "ModulCA is a design tool, not a construction or engineering service. We are not responsible for:",
    "- Construction outcomes based on Platform designs",
    "- Cost estimates accuracy (these are indicative, not quotes)",
    "- Building permit approvals or regulatory compliance",
    "- Third-party builder performance or quality",
    "To the maximum extent permitted by law, our total liability is limited to the amount you paid for the service in the 12 months preceding the claim. Nothing in these Terms limits liability for fraud, gross negligence, death or personal injury caused by negligence, or any other liability that cannot be limited under applicable Romanian or EU consumer law.",
  ],
  termination: [
    "We may suspend or terminate your account if you violate these terms. You may delete your account at any time by contacting us. Upon termination, your project data will be deleted within 30 days.",
  ],
  law: [
    "These terms are governed by the laws of Romania and the European Union. Any disputes will be resolved in the courts of Romania.",
  ],
  contact: [`For questions about these terms, contact us at ${CONTACT}.`],
};

const ro: TermsContent = {
  provider: [
    "Platforma ModulCA este administrată de:",
    "- **Societatea:** ATELIER DE PROIECTARE MCA S.R.L.",
    "- **Sediul social:** Str. Lacul Plopului nr. 10, Sector 5, București, 051735, România",
    "- **Număr de înregistrare (ONRC):** J40/14760/2015",
    "- **CUI:** 35294600",
    `- **E-mail:** ${CONTACT}`,
    "~ Informațiile sunt oferite potrivit Legii nr. 365/2002 privind comerțul electronic și Directivei 2000/31/CE.",
  ],
  acceptance: [
    "Prin accesarea sau folosirea ModulCA („Platforma”), accepți acești Termeni și condiții. Dacă nu ești de acord cu ei, te rugăm să nu folosești Platforma.",
  ],
  description: [
    "ModulCA este o platformă online, bazată parțial pe inteligență artificială (AI), în care proiectezi construcții mici și case din module de lemn de 3 × 3 m. Le poți vedea în 3D, poți face imagini și desene și primești un cost orientativ și informații orientative despre acte. ModulCA nu produce și nu construiește.",
    "Platforma este în versiune **Beta**. Funcțiile se pot schimba, iar serviciul poate avea întreruperi sau erori.",
  ],
  accounts: [
    "- Trebuie să dai informații corecte când îți creezi contul",
    "- Răspunzi de păstrarea în siguranță a datelor de conectare",
    "- Trebuie să ai cel puțin 16 ani ca să îți creezi un cont",
    "- O persoană nu poate avea mai mult de un cont gratuit",
  ],
  billing: [
    "ModulCA oferă abonamente gratuite și plătite (Explorer, Premium, Architect, Constructor). Abonamentele plătite se facturează lunar sau anual, prin Stripe.",
    "- Poți trece oricând la un abonament mai mare sau mai mic, din portalul pentru clienți.",
    "- Trecerea la un abonament mai mic are efect la sfârșitul perioadei de facturare în curs.",
    "- Prețurile sunt afișate în euro și sunt finale. MCA SRL nu este înregistrată în scopuri de TVA (art. 310 din Codul fiscal), deci nu se adaugă TVA. Dacă situația se schimbă, prețul afișat la plată va include deja TVA-ul datorat.",
    "- Abonamentele se reînnoiesc automat până la anulare.",
    `**Dreptul de retragere (cumpărături făcute de consumatori, Directiva 2011/83/UE).** Dacă ești consumator din UE, te poți retrage dintr-un abonament plătit în **14 zile** de la cumpărare, fără să dai vreun motiv. Pentru aceasta, scrie la ${BILLING} în cele 14 zile. Îți returnăm banii în 14 zile de la primirea cererii de retragere, prin aceeași metodă de plată.`,
    "**Pierderea dreptului de retragere la serviciile digitale.** Dacă începi să folosești funcțiile plătite în perioada de 14 zile (de exemplu, generezi imagini cu AI, exporți desene sau descarci conținut), îți dai acordul expres ca serviciul să înceapă imediat și confirmi că pierzi dreptul de retragere după ce serviciul a fost prestat complet, așa cum permite articolul 16 litera (m) din Directiva 2011/83/UE.",
    "**Soluționarea litigiilor în afara instanței.** Nu ne angajăm să apelăm la entități de soluționare alternativă a litigiilor, cu excepția cazurilor în care legea ne obligă.",
  ],
  betaBonus: [
    "Conturile gratuite noi, create până la 31 ianuarie 2027, primesc gratuit 3 luni de funcții la nivel Premium. Conturile create de la 1 februarie 2027 primesc 1 lună. Cei care au cerut să intre în beta înainte de această dată și sunt pe lista noastră primesc 3 luni. Perioada începe în ziua creării contului, se acordă o singură dată pentru fiecare cont și cere o adresă de e-mail confirmată. Nu este nevoie de card și nu se încasează nimic automat. După aceea, contul continuă pe planul gratuit Explorer sau poți alege un abonament plătit.",
  ],
  referral: [
    "**Cine poate participa.** Fiecare titular de cont ModulCA primește o legătură personală. O trimiți cui vrei tu; ModulCA nu trimite niciodată invitații în numele tău. Legătura se folosește la crearea unui cont nou. Nu te poți recomanda pe tine și nu poți avea mai mult de un cont gratuit. Un prieten poate fi recomandat o singură dată, iar adresa lui de e-mail nu trebuie să fi fost folosită înainte la ModulCA. Un cod este acceptat numai pentru un cont creat cu cel mult 7 zile înainte.",
    "**Ce primește prietenul tău.** După confirmarea adresei de e-mail, prietenul tău primește gratuit 30 de zile de Premium, fără card și fără reînnoire automată. Cât timp ModulCA este în beta, legătura funcționează ca invitație beta: în locul celor 30 de zile se aplică promoția beta (3 luni la nivel Premium), în aceleași condiții: fără card și fără reînnoire automată. Cine are deja un abonament plătit sau o invitație beta nu primește un avantaj în plus.",
    "**Ce primești tu.**",
    "- **O lună de Premium** când prietenul tău salvează un prim proiect cu cel puțin un modul, în 30 de zile de la înscriere. Se acordă numai dacă ești pe planul Explorer, după o verificare de 7 zile.",
    "- **Încă o lună** când prietenul tău plătește prima factură și trec 14 zile fără rambursare. Se acordă numai dacă ești pe planul Explorer.",
    "**Limite.** Cel mult 6 luni câștigate într-un an calendaristic și cel mult 10 invitații în așteptare în același timp. Peste aceste limite nu se acordă recompense. Lunile câștigate se adună și se folosesc una după alta, după promoția beta, dacă o ai. Nu expiră, nu au valoare în bani, nu pot fi schimbate în bani și nu pot fi transferate.",
    "**Când nu se acordă recompensa.** Conturile cu adrese de e-mail temporare nu aduc recompense. Nu există recompensă pentru plată dacă prietenul tău folosește același card ca tine sau primește banii înapoi. Înscrierile în număr mare de la aceeași legătură sau adresă IP sunt verificate înainte de orice recompensă, iar recompensa poate fi reținută.",
    "**Când se termină lunile câștigate.** Nu ștergem nimic. Proiectele peste limita planului tău se blochează: le poți vedea, exporta și șterge, dar nu le poți modifica. Tu alegi ce proiecte rămân active (o schimbare la 30 de zile) sau treci la un abonament plătit, care le deblochează pe toate.",
    "**Date personale.** Vezi numai numărul și starea invitațiilor tale, niciodată numele sau adresele de e-mail ale prietenilor. Ca să prevenim abuzurile, păstrăm o amprentă a adresei IP cel mult 30 de zile. Vezi [Politica de confidențialitate](/privacy).",
    "**Schimbări.** Putem schimba sau opri programul, cu anunț pe această pagină. Lunile deja acordate rămân valabile, iar recompensele pentru condiții îndeplinite înainte de anunț se acordă după regulile de la acel moment. În caz de fraudă sau abuz, putem anula recompensele obținute astfel. Programul nu îți afectează drepturile legale de consumator, inclusiv dreptul de retragere.",
  ],
  content: [
    "Proiectele, configurările și datele de proiect pe care le creezi în ModulCA rămân ale tale. Prin folosirea Platformei, ne dai o licență limitată de a păstra și prelucra conținutul tău, numai pentru a-ți oferi serviciul.",
    "Nu pretindem drepturi de proprietate asupra proiectelor tale și nu le folosim în reclame fără acordul tău scris și expres.",
    `**Imaginile generate cu AI și galeria publică.** Imaginile produse de sistemul nostru de randare cu AI nu sunt protejate de dreptul de autor clasic din UE, pentru că le lipsește o contribuție creativă umană suficientă. Dacă alegi să publici o imagine în galeria noastră publică (prin bifa de publicare de la salvare), acorzi ModulCA o licență neexclusivă, nelimitată în timp și gratuită de a afișa imaginea împreună cu o mențiune vizibilă a sursei (cod QR sau filigran cu trimitere la ModulCA). Refolosirea comercială de către alții, fără păstrarea acestei mențiuni, nu este permisă. Poți retrage oricând o imagine din galeria publică, scriind la ${PRIVACY}.`,
  ],
  ai: [
    "ModulCA folosește servicii de AI pentru imagini, recomandări și analize de arhitectură. Conținutul generat cu AI este oferit „ca atare” și nu trebuie considerat consultanță profesională de arhitectură sau inginerie.",
    "Consultă întotdeauna un arhitect cu drept de semnătură sau un inginer structurist înainte de a lua hotărâri de construcție pe baza rezultatelor din ModulCA.",
  ],
  acceptableUse: [
    "Te obligi să nu:",
    "- folosești Platforma în scopuri ilegale",
    "- extragi automat, copiezi în masă sau revinzi conținutul ori proiectele ModulCA",
    "- abuzezi de funcțiile de generare cu AI (cereri excesive, conținut dăunător)",
    "- dai datele de conectare unor persoane neautorizate",
    "- accesezi Platforma cu instrumente automate, fără permisiune",
    "~ Nimic din această clauză nu îți limitează dreptul de a decompila sau de a observa programul pentru interoperabilitate, în măsura permisă de articolul 6 din Directiva 2009/24/CE (Directiva privind programele pentru calculator) sau de legea locală imperativă.",
  ],
  liability: [
    "ModulCA este un instrument de proiectare, nu un serviciu de construcții sau de inginerie. Nu răspundem pentru:",
    "- rezultatul construcțiilor făcute după proiecte din Platformă",
    "- exactitatea estimărilor de cost (sunt orientative, nu oferte)",
    "- obținerea autorizației de construire sau respectarea reglementărilor",
    "- lucrările sau calitatea constructorilor terți",
    "În măsura maximă permisă de lege, răspunderea noastră totală este limitată la suma plătită de tine pentru serviciu în cele 12 luni dinaintea reclamației. Nimic din acești Termeni nu limitează răspunderea pentru fraudă, culpă gravă, deces sau vătămare corporală din culpă ori orice altă răspundere care nu poate fi limitată potrivit legislației române sau europene privind protecția consumatorilor.",
  ],
  termination: [
    "Îți putem suspenda sau închide contul dacă încalci acești termeni. Îți poți șterge contul oricând, contactându-ne. După închidere, datele proiectelor tale vor fi șterse în 30 de zile.",
  ],
  law: [
    "Acești termeni sunt guvernați de legislația din România și de dreptul Uniunii Europene. Litigiile se soluționează de instanțele din România.",
  ],
  contact: [`Pentru întrebări despre acești termeni, scrie-ne la ${CONTACT}.`],
};

const nl: TermsContent = {
  provider: [
    "Het ModulCA-platform wordt beheerd door:",
    "- **Rechtspersoon:** ATELIER DE PROIECTARE MCA S.R.L.",
    "- **Statutair adres:** Str. Lacul Plopului nr. 10, Sector 5, București, 051735, Roemenië",
    "- **Registratie (ONRC):** J40/14760/2015",
    "- **CUI (Roemeens fiscaal nummer):** 35294600",
    `- **E-mail:** ${CONTACT}`,
    "~ Deze informatie wordt verstrekt volgens de Roemeense wet 365/2002 inzake elektronische handel en Richtlijn 2000/31/EG.",
  ],
  acceptance: [
    "Door ModulCA (\"het Platform\") te bezoeken of te gebruiken, ga je akkoord met deze voorwaarden. Ga je niet akkoord, gebruik het Platform dan niet.",
  ],
  description: [
    "ModulCA is een online platform, deels gebaseerd op AI, waarop je kleine gebouwen en woningen ontwerpt met houten modules van 3 × 3 m. Je kunt ze in 3D bekijken, beelden en tekeningen maken en je krijgt indicatieve kosten en indicatieve informatie over vergunningen. ModulCA produceert niet en bouwt niet.",
    "Het Platform is momenteel in **bèta**. Functies kunnen veranderen en de dienst kan storingen of fouten hebben.",
  ],
  accounts: [
    "- Je moet juiste gegevens opgeven wanneer je een account maakt",
    "- Je bent zelf verantwoordelijk voor de beveiliging van je inloggegevens",
    "- Je moet minstens 16 jaar oud zijn om een account te maken",
    "- Eén persoon mag niet meer dan één gratis account hebben",
  ],
  billing: [
    "ModulCA biedt gratis en betaalde abonnementen (Explorer, Premium, Architect, Constructor). Betaalde abonnementen worden maandelijks of jaarlijks via Stripe gefactureerd.",
    "- Je kunt op elk moment via het klantenportaal naar een hoger of lager abonnement gaan.",
    "- Een lager abonnement gaat in aan het einde van de lopende factuurperiode.",
    "- Prijzen worden in euro getoond en zijn definitief. MCA SRL is niet btw-plichtig geregistreerd (art. 310 van de Roemeense belastingwet), dus er komt geen btw bij. Verandert dit, dan bevat de prijs bij het afrekenen al de verschuldigde btw.",
    "- Abonnementen worden automatisch verlengd tot je opzegt.",
    `**Herroepingsrecht (aankopen door consumenten, Richtlijn 2011/83/EU).** Ben je consument in de EU, dan kun je een betaald abonnement binnen **14 dagen** na aankoop zonder opgave van reden herroepen. Stuur daarvoor binnen 14 dagen een e-mail naar ${BILLING}. Je krijgt je geld terug binnen 14 dagen na ontvangst van je verzoek, via dezelfde betaalmethode.`,
    "**Verval van het herroepingsrecht bij digitale diensten.** Als je binnen de 14 dagen betaalde functies gaat gebruiken (bijvoorbeeld AI-beelden maken, tekeningen exporteren of inhoud downloaden), stem je er uitdrukkelijk mee in dat de dienst meteen begint en erken je dat je het herroepingsrecht verliest zodra de dienst volledig is uitgevoerd, zoals toegestaan in artikel 16, onder m), van Richtlijn 2011/83/EU.",
    "**Buitengerechtelijke geschillenbeslechting.** Wij verbinden ons niet aan instanties voor alternatieve geschillenbeslechting, tenzij de wet dat vereist.",
  ],
  betaBonus: [
    "Nieuwe gratis accounts die uiterlijk op 31 januari 2027 zijn gemaakt, krijgen 3 maanden gratis functies op Premium-niveau. Accounts vanaf 1 februari 2027 krijgen 1 maand. Wie zich vóór die datum voor de bèta heeft aangemeld en op onze lijst staat, krijgt 3 maanden. De periode begint op de dag waarop het account is gemaakt, geldt één keer per account en vereist een bevestigd e-mailadres. Er is geen kaart nodig en er wordt niets automatisch afgeschreven. Daarna gaat het account verder op het gratis Explorer-plan, of je kiest een betaald abonnement.",
  ],
  referral: [
    "**Wie kan meedoen.** Elke accounthouder van ModulCA krijgt een persoonlijke link. Je stuurt die naar wie je wilt; ModulCA verstuurt nooit uitnodigingen namens jou. De link wordt gebruikt bij het maken van een nieuw account. Je kunt jezelf niet aanbevelen en niet meer dan één gratis account hebben. Een vriend kan maar één keer worden aanbevolen en het e-mailadres mag niet eerder bij ModulCA zijn gebruikt. Een code wordt alleen geaccepteerd voor een account dat hoogstens 7 dagen eerder is gemaakt.",
    "**Wat je vriend krijgt.** Na bevestiging van het e-mailadres krijgt je vriend 30 dagen gratis Premium, zonder kaart en zonder automatische verlenging. Zolang ModulCA in bèta is, werkt de link als bèta-uitnodiging: in plaats van de 30 dagen geldt de bètapromotie (3 maanden op Premium-niveau), onder dezelfde voorwaarden: zonder kaart en zonder automatische verlenging. Wie al een betaald abonnement of een bèta-uitnodiging heeft, krijgt geen extra voordeel.",
    "**Wat jij krijgt.**",
    "- **Eén maand Premium** wanneer je vriend binnen 30 dagen na aanmelding een eerste project met minstens één module opslaat. Alleen als je het Explorer-plan hebt, na een controle van 7 dagen.",
    "- **Nog een maand** wanneer je vriend een eerste factuur betaalt en er 14 dagen zonder terugbetaling voorbijgaan. Alleen als je het Explorer-plan hebt.",
    "**Limieten.** Maximaal 6 verdiende maanden per kalenderjaar en maximaal 10 openstaande uitnodigingen tegelijk. Daarboven worden geen beloningen gegeven. Verdiende maanden worden opgeteld en na elkaar gebruikt, na de bètapromotie als je die hebt. Ze vervallen niet, hebben geen geldwaarde, kunnen niet voor geld worden ingewisseld en zijn niet overdraagbaar.",
    "**Geen beloning.** Accounts met tijdelijke e-mailadressen leveren geen beloning op. Er is geen beloning voor een betaling als je vriend dezelfde kaart gebruikt als jij of het geld terugkrijgt. Grote aantallen aanmeldingen via dezelfde link of hetzelfde IP-adres worden vóór een beloning gecontroleerd en de beloning kan worden ingehouden.",
    "**Als de verdiende maanden op zijn.** We verwijderen niets. Projecten boven de limiet van je plan worden vergrendeld: je kunt ze bekijken, exporteren en verwijderen, maar niet bewerken. Jij kiest welke projecten actief blijven (één wijziging per 30 dagen) of je neemt een betaald abonnement, dat alles ontgrendelt.",
    "**Persoonsgegevens.** Je ziet alleen het aantal en de status van je uitnodigingen, nooit de namen of e-mailadressen van je vrienden. Om misbruik te voorkomen bewaren we een vingerafdruk van het IP-adres, hoogstens 30 dagen. Zie het [privacybeleid](/privacy).",
    "**Wijzigingen.** We kunnen het programma wijzigen of beëindigen, met een aankondiging op deze pagina. Al toegekende maanden blijven geldig en beloningen voor voorwaarden die vóór de aankondiging zijn vervuld, worden gegeven volgens de regels van dat moment. Bij fraude of misbruik kunnen we zo verkregen beloningen intrekken. Het programma doet niets af aan je wettelijke rechten als consument, waaronder het herroepingsrecht.",
  ],
  content: [
    "Alle ontwerpen, configuraties en projectgegevens die je in ModulCA maakt, blijven van jou. Door het Platform te gebruiken, geef je ons een beperkte licentie om je inhoud op te slaan en te verwerken, uitsluitend om de dienst te leveren.",
    "We claimen geen eigendom van je ontwerpen en gebruiken ze niet voor marketing zonder je uitdrukkelijke schriftelijke toestemming.",
    `**AI-beelden en de openbare galerij.** Beelden uit ons AI-rendersysteem vallen in de EU niet onder het klassieke auteursrecht, omdat er onvoldoende menselijke creatieve inbreng is. Als je ervoor kiest een beeld in onze openbare galerij te publiceren (met het vakje voor openbaar delen bij het opslaan), geef je ModulCA een niet-exclusieve, eeuwigdurende, kosteloze licentie om het beeld te tonen met een zichtbare bronvermelding (QR-code of watermerk met verwijzing naar ModulCA). Commercieel hergebruik door anderen zonder deze bronvermelding is niet toegestaan. Je kunt een beeld altijd uit de openbare galerij laten halen via ${PRIVACY}.`,
  ],
  ai: [
    "ModulCA gebruikt AI-diensten voor beelden, aanbevelingen en architectonische analyses. Door AI gemaakte inhoud wordt geleverd zoals die is en is geen professioneel advies van een architect of ingenieur.",
    "Raadpleeg altijd een bevoegde architect of constructeur voordat je op basis van resultaten uit ModulCA besluit te bouwen.",
  ],
  acceptableUse: [
    "Je gaat ermee akkoord dat je niet:",
    "- het Platform voor onwettige doelen gebruikt",
    "- inhoud of ontwerpen van ModulCA automatisch verzamelt, massaal kopieert of doorverkoopt",
    "- misbruik maakt van de AI-functies (buitensporig veel verzoeken, schadelijke inhoud)",
    "- inloggegevens deelt met onbevoegden",
    "- het Platform zonder toestemming met geautomatiseerde middelen gebruikt",
    "~ Niets in deze bepaling beperkt je recht om de software te decompileren of te observeren met het oog op interoperabiliteit, voor zover toegestaan door artikel 6 van Richtlijn 2009/24/EG (softwarerichtlijn) of dwingend lokaal recht.",
  ],
  liability: [
    "ModulCA is een ontwerptool, geen bouw- of ingenieursdienst. Wij zijn niet verantwoordelijk voor:",
    "- het resultaat van bouwwerken op basis van ontwerpen uit het Platform",
    "- de juistheid van kostenramingen (die zijn indicatief, geen offertes)",
    "- het verkrijgen van een bouwvergunning of het voldoen aan regelgeving",
    "- het werk of de kwaliteit van externe bouwers",
    "Voor zover de wet dat toestaat, is onze totale aansprakelijkheid beperkt tot het bedrag dat je in de 12 maanden vóór de claim voor de dienst hebt betaald. Niets in deze voorwaarden beperkt de aansprakelijkheid voor fraude, grove nalatigheid, overlijden of letsel door nalatigheid, of andere aansprakelijkheid die volgens het Roemeense of Europese consumentenrecht niet kan worden beperkt.",
  ],
  termination: [
    "We kunnen je account opschorten of beëindigen als je deze voorwaarden schendt. Je kunt je account op elk moment laten verwijderen door contact met ons op te nemen. Na beëindiging worden je projectgegevens binnen 30 dagen verwijderd.",
  ],
  law: [
    "Op deze voorwaarden zijn het Roemeense recht en het recht van de Europese Unie van toepassing. Geschillen worden voorgelegd aan de rechter in Roemenië.",
  ],
  contact: [`Vragen over deze voorwaarden? Mail naar ${CONTACT}.`],
};

export const TERMS: Record<string, TermsContent> = { ro, en, nl };
