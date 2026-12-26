/**
 * "Din ce e făcut peretele": the 25 cm timber wall, layer by layer, in RO, EN and NL.
 * Text approved by Costin on 27 Dec 2026. The layers are a working solution, to be
 * confirmed by an engineer: keep them equal to design/specs/tierBuildUps.ts and the
 * prices equal to FINISH_LEVELS (basic shown rounded).
 */
import type { BlogArticle } from "./articles";

const BASE = {
  slug: "perete-anexa-din-lemn",
  date: "2027-01-11",
  readMinutes: 4,
};
const image = (lang: string, alt: string) => ({ image: { src: `/images/blog/perete-25-cm-${lang}.png`, alt, width: 1500, height: 860 } });

export const WALL_ARTICLE_RO: BlogArticle = {
  ...BASE,
  title: "Din ce e făcut peretele unei anexe din lemn, strat cu strat",
  excerpt:
    "Nouă straturi într-un perete de 25 cm: la ce folosește fiecare, ce lipsește din varianta mai ieftină și ce să întrebi înainte să compari oferte.",
  author: "Echipa ModulCA",
  tags: ["anexă din lemn", "perete", "izolație", "ghid"],
  sections: [
    {
      body: "",
      blocks: [
        { text: "Doi pereți din lemn pot arăta la fel pe dinafară și pot fi complet diferiți pe dinăuntru. Diferența o simți iarna și o vezi în preț." },
        { text: "Mai jos este peretele de 25 cm la care lucrăm noi pentru o anexă folosită tot anul. Este o soluție de lucru: un inginer o verifică înainte să construim ceva." },
        image("ro", "Secțiune prin peretele de 25 cm, cu cele nouă straturi"),
      ],
    },
    {
      heading: "Cele nouă straturi, de afară spre interior",
      body: "",
      blocks: [
        {
          table: {
            head: ["", "Stratul", "Grosime", "La ce folosește"],
            rows: [
              ["1", "Lambriu de lemn", "20 mm", "Primește ploaia și soarele. Este fața casei."],
              ["2", "Strat de aer, pe șipci", "25 mm", "Lasă lambriul să se usuce pe spate."],
              ["3", "Folie de fațadă", "sub 1 mm", "Oprește apa și vântul care trec de lambriu."],
              ["4", "Placă din fibră de lemn", "55 mm", "Ține căldura și acoperă cadrul, pe unde s-ar pierde."],
              ["5", "Cadru de lemn, cu vată minerală", "100 mm", "Lemnul ține casa. Vata dintre stâlpi ține căldura."],
              ["6", "Placă OSB", "12 mm", "Face cadrul rigid și oprește curenții de aer."],
              ["7", "Folie pentru vapori", "sub 1 mm", "Controlează cât abur din cameră intră în perete."],
              ["8", "Gol pentru instalații", "25 mm", "Pe aici trec cablurile, fără să găurești folia."],
              ["9", "Placă la interior", "12,5 mm", "Este peretele pe care îl vezi și îl vopsești."],
            ],
          },
        },
        { text: "Adunate, fac cam 25 cm." },
        { text: "La interior poți pune și lambriu de lemn în locul plăcii vopsite. Izolația și grosimea rămân la fel. Nu îl pune însă în zona de duș și nici lângă plită sau sobă." },
      ],
    },
    {
      heading: "Trei lucruri care nu se văd, dar contează",
      body: "",
      blocks: [
        { text: "**Aerul din spatele lambriului.** Lemnul se udă, oricât de bine l-ai vopsi. Dacă are aer în spate, se usucă. Dacă este lipit direct de perete, apa rămâne acolo." },
        { text: "**Folia dinspre cameră.** Când gătești, faci duș sau doar respiri, aerul se încarcă cu apă. Iarna, aerul cald care ajunge în perete se răcește și lasă apa acolo. Folia, lipită bine la îmbinări, este cea care îl oprește." },
        { text: "**Izolația de peste cadru.** Lemnul pierde mai multă căldură decât vata. De aceea punem un strat și peste stâlpi, nu doar între ei." },
      ],
    },
    {
      heading: "Trei pereți, trei prețuri",
      body: "",
      blocks: [
        { text: "Nu orice anexă are nevoie de același perete. Noi lucrăm cu trei niveluri:" },
        {
          table: {
            head: ["", "De bază", "Standard", "Premium"],
            rows: [
              ["Grosimea peretelui", "cam 19,5 cm", "25 cm", "30 cm"],
              ["Potrivit pentru", "primăvară–toamnă", "tot anul", "tot anul, cu mai multă izolație"],
              ["Ce se schimbă", "nu are placa din fibră de lemn", "toate cele nouă straturi", "izolație și în golul de instalații, două plăci la interior"],
              ["Latura interioară a unui modul de 3 × 3 m", "cam 2,61 m", "2,50 m", "2,40 m"],
              ["Preț orientativ pentru un modul", "6.000 €", "9.300 €", "12.600 €"],
            ],
          },
        },
        { text: "Începem cu nivelurile de bază și standard. Premium este deocamdată informativ, ca să vezi ce ai câștiga în plus." },
        { text: "Prețurile sunt orientative și cuprind modulul, nu doar peretele. Nu sunt o ofertă. Proiectul, transportul, montajul și pregătirea terenului se plătesc separat." },
        { text: "**Un detaliu ușor de scăpat:** modulul are aceeași mărime pe dinafară. Un perete mai gros ia din cameră. Între nivelul de bază și premium pierzi cam 20 cm pe fiecare direcție." },
      ],
    },
    {
      heading: "Pe care îl alegi?",
      body: "",
      blocks: [
        { text: "Pornește de la cum folosești spațiul:" },
        {
          list: [
            "**Unelte, biciclete, mobilă de grădină:** nivelul de bază este, de obicei, destul. Nu are rost să plătești izolație pentru o greblă.",
            "**Atelier folosit din primăvară până în toamnă:** tot nivelul de bază.",
            "**Birou, sală de sport sau baie folosite și iarna:** de la nivelul standard în sus.",
            "**Stai acolo zilnic, toată iarna:** compară standardul cu premium. Întreabă cât scade consumul, nu doar cât crește prețul.",
          ],
        },
        { text: "Peretele nu lucrează singur. Podeaua, acoperișul și ferestrele trebuie să fie pe măsura lui." },
      ],
    },
    {
      heading: "Cinci întrebări pentru orice constructor",
      body: "",
      blocks: [
        { text: "Pune-le tuturor celor de la care ceri ofertă. Altfel, compari prețuri pentru lucruri diferite." },
        {
          ordered: true,
          list: [
            "Care sunt straturile peretelui, în ordine, cu grosimea fiecăruia?",
            "Este aer în spatele lambriului?",
            "Unde este folia de vapori și cum se lipește la îmbinări?",
            "Izolația este doar între stâlpi sau și peste ei?",
            "Pe unde trec cablurile?",
          ],
        },
        { text: "Dacă răspunsul este „perete izolat, de calitate”, mai întreabă o dată." },
      ],
    },
    {
      heading: "Ce faci acum",
      body: "",
      blocks: [
        { text: "Alege ce vrei în curte și vezi prețul orientativ pentru fiecare nivel." },
        { link: { href: "/calculator-anexa", label: "Calculează cât costă anexa ta" } },
        { note: "Straturile și grosimile descriu soluția la care lucrează ModulCA în ianuarie 2027. Pot fi modificate după verificarea inginerului." },
      ],
    },
  ],
};

export const WALL_ARTICLE_EN: BlogArticle = {
  ...BASE,
  title: "What a timber annex wall is made of, layer by layer",
  excerpt:
    "Nine layers in a 25 cm wall: what each one does, what the cheaper version leaves out, and what to ask before you compare quotes.",
  author: "ModulCA Team",
  tags: ["timber annex", "wall", "insulation", "guide"],
  sections: [
    {
      body: "",
      blocks: [
        { text: "Two timber walls can look the same from outside and be completely different inside. You feel the difference in winter, and you see it in the price." },
        { text: "Below is the 25 cm wall we are working on for an annex used all year round. It is a working solution: an engineer checks it before we build anything." },
        image("en", "Section through the 25 cm wall, showing its nine layers"),
      ],
    },
    {
      heading: "The nine layers, from outside to inside",
      body: "",
      blocks: [
        {
          table: {
            head: ["", "Layer", "Thickness", "What it does"],
            rows: [
              ["1", "Timber cladding", "20 mm", "Takes the rain and the sun. It is the face of the house."],
              ["2", "Air gap, on battens", "25 mm", "Lets the back of the cladding dry."],
              ["3", "Outer membrane", "under 1 mm", "Stops water and wind that get past the cladding."],
              ["4", "Wood-fibre board", "55 mm", "Keeps the heat in and covers the frame, where heat would escape."],
              ["5", "Timber frame with mineral wool", "100 mm", "The timber holds the house up. The wool between the posts keeps the heat in."],
              ["6", "OSB board", "12 mm", "Makes the frame rigid and stops draughts."],
              ["7", "Vapour membrane", "under 1 mm", "Controls how much moisture from the room gets into the wall."],
              ["8", "Space for cables", "25 mm", "Cables run here, so nobody has to pierce the membrane."],
              ["9", "Inner board", "12.5 mm", "The wall you see and paint."],
            ],
          },
        },
        { text: "Together they make about 25 cm." },
        { text: "Inside, you can choose timber boards instead of the painted board. The insulation and the thickness stay the same. Just don't use them in the shower area or next to a hob or stove." },
      ],
    },
    {
      heading: "Three things you can't see, but that matter",
      body: "",
      blocks: [
        { text: "**The air behind the cladding.** Timber gets wet, however well you paint it. With air behind it, it dries. Fixed straight to the wall, the water stays there." },
        { text: "**The membrane on the room side.** When you cook, shower or simply breathe, the air fills with moisture. In winter, warm air that gets into the wall cools down and leaves its water there. The membrane, well taped at the joints, is what stops it." },
        { text: "**The insulation over the frame.** Timber loses more heat than mineral wool. That is why we also put a layer over the posts, not only between them." },
      ],
    },
    {
      heading: "Three walls, three prices",
      body: "",
      blocks: [
        { text: "Not every annex needs the same wall. We work with three levels:" },
        {
          table: {
            head: ["", "Basic", "Standard", "Premium"],
            rows: [
              ["Wall thickness", "about 19.5 cm", "25 cm", "30 cm"],
              ["Good for", "spring to autumn", "all year", "all year, with more insulation"],
              ["What changes", "no wood-fibre board", "all nine layers", "insulation in the cable space too, two boards inside"],
              ["Inside width of a 3 × 3 m module", "about 2.61 m", "2.50 m", "2.40 m"],
              ["Indicative price per module", "€6,000", "€9,300", "€12,600"],
            ],
          },
        },
        { text: "We are starting with Basic and Standard. Premium is for information only for now, so you can see what more you would get." },
        { text: "The prices are indicative and cover the module, not just the wall. They are not an offer. Design, transport, assembly and site preparation are paid separately." },
        { text: "**A detail that is easy to miss:** the module is the same size outside. A thicker wall takes space from the room. Between Basic and Premium you lose about 20 cm in each direction." },
      ],
    },
    {
      heading: "Which one should you choose?",
      body: "",
      blocks: [
        { text: "Start from how you will use the space:" },
        {
          list: [
            "**Tools, bicycles, garden furniture:** Basic is usually enough. There is no point paying for insulation for a rake.",
            "**A workshop used from spring to autumn:** Basic again.",
            "**An office, gym or bathroom used in winter too:** Standard or above.",
            "**You are there every day, all winter:** compare Standard with Premium. Ask how much less energy you would use, not only how much more it costs.",
          ],
        },
        { text: "The wall doesn't work alone. The floor, the roof and the windows have to match it." },
      ],
    },
    {
      heading: "Five questions for any builder",
      body: "",
      blocks: [
        { text: "Ask everyone who gives you a quote. Otherwise you are comparing prices for different things." },
        {
          ordered: true,
          list: [
            "What are the layers of the wall, in order, and how thick is each one?",
            "Is there air behind the cladding?",
            "Where is the vapour membrane, and how are its joints sealed?",
            "Is the insulation only between the posts, or over them too?",
            "Where do the cables run?",
          ],
        },
        { text: "If the answer is “a quality insulated wall”, ask again." },
      ],
    },
    {
      heading: "What to do now",
      body: "",
      blocks: [
        { text: "Choose what you want in your garden and see the indicative price for each level." },
        { link: { href: "/calculator-anexa", label: "Work out what your annex would cost" } },
        { note: "The layers and thicknesses describe the solution ModulCA is working on in January 2027. They may change after the engineer's check." },
      ],
    },
  ],
};

export const WALL_ARTICLE_NL: BlogArticle = {
  ...BASE,
  title: "Waaruit bestaat de wand van een houten bijgebouw? Laag voor laag",
  excerpt:
    "Negen lagen in een wand van 25 cm: wat elke laag doet, wat er in de goedkopere versie ontbreekt en wat je vraagt voordat je offertes vergelijkt.",
  author: "Team ModulCA",
  tags: ["houten bijgebouw", "wand", "isolatie", "gids"],
  sections: [
    {
      body: "",
      blocks: [
        { text: "Twee houten wanden kunnen er van buiten hetzelfde uitzien en van binnen totaal verschillen. Dat merk je in de winter, en je ziet het aan de prijs." },
        { text: "Hieronder zie je de wand van 25 cm waaraan wij werken, voor een bijgebouw dat je het hele jaar gebruikt. Het is een werkoplossing: een constructeur controleert haar voordat we iets bouwen." },
        image("nl", "Doorsnede van de wand van 25 cm, met de negen lagen"),
      ],
    },
    {
      heading: "De negen lagen, van buiten naar binnen",
      body: "",
      blocks: [
        {
          table: {
            head: ["", "Laag", "Dikte", "Waarvoor"],
            rows: [
              ["1", "Houten gevelbekleding", "20 mm", "Vangt regen en zon op. Dit is het gezicht van het huis."],
              ["2", "Luchtlaag, op latten", "25 mm", "Laat de achterkant van de bekleding drogen."],
              ["3", "Gevelfolie", "minder dan 1 mm", "Houdt water en wind tegen die langs de bekleding komen."],
              ["4", "Houtvezelplaat", "55 mm", "Houdt de warmte binnen en bedekt het frame, waar warmte zou weglekken."],
              ["5", "Houten frame met minerale wol", "100 mm", "Het hout draagt het huis. De wol tussen de stijlen houdt de warmte binnen."],
              ["6", "OSB-plaat", "12 mm", "Maakt het frame stijf en houdt tocht tegen."],
              ["7", "Dampremmende folie", "minder dan 1 mm", "Regelt hoeveel vocht uit de kamer in de wand komt."],
              ["8", "Ruimte voor leidingen", "25 mm", "Hier lopen de kabels, zonder gaten in de folie."],
              ["9", "Binnenplaat", "12,5 mm", "De wand die je ziet en schildert."],
            ],
          },
        },
        { text: "Samen is dat ongeveer 25 cm." },
        { text: "Binnen kun je ook houten planken kiezen in plaats van de geschilderde plaat. De isolatie en de dikte blijven gelijk. Gebruik ze alleen niet bij de douche of naast een kookplaat of kachel." },
      ],
    },
    {
      heading: "Drie dingen die je niet ziet, maar die wel tellen",
      body: "",
      blocks: [
        { text: "**De lucht achter de bekleding.** Hout wordt nat, hoe goed je het ook schildert. Met lucht erachter droogt het. Zit het direct tegen de wand, dan blijft het water daar." },
        { text: "**De folie aan de kamerkant.** Als je kookt, doucht of gewoon ademt, komt er vocht in de lucht. In de winter koelt warme lucht die in de wand komt af en laat daar haar water achter. De folie, met goed afgeplakte naden, houdt die lucht tegen." },
        { text: "**De isolatie over het frame.** Hout verliest meer warmte dan minerale wol. Daarom leggen we ook een laag over de stijlen, niet alleen ertussen." },
      ],
    },
    {
      heading: "Drie wanden, drie prijzen",
      body: "",
      blocks: [
        { text: "Niet elk bijgebouw heeft dezelfde wand nodig. Wij werken met drie niveaus:" },
        {
          table: {
            head: ["", "Basis", "Standaard", "Premium"],
            rows: [
              ["Dikte van de wand", "ongeveer 19,5 cm", "25 cm", "30 cm"],
              ["Geschikt voor", "lente tot herfst", "het hele jaar", "het hele jaar, met meer isolatie"],
              ["Wat verandert er", "geen houtvezelplaat", "alle negen lagen", "ook isolatie in de leidingruimte, twee platen binnen"],
              ["Binnenmaat van een module van 3 × 3 m", "ongeveer 2,61 m", "2,50 m", "2,40 m"],
              ["Richtprijs per module", "€ 6.000", "€ 9.300", "€ 12.600"],
            ],
          },
        },
        { text: "We beginnen met Basis en Standaard. Premium is voorlopig alleen ter informatie, zodat je ziet wat je extra zou krijgen." },
        { text: "De prijzen zijn richtprijzen en gelden voor de module, niet alleen voor de wand. Ze zijn geen offerte. Ontwerp, transport, montage en het klaarmaken van het terrein betaal je apart." },
        { text: "**Een detail dat je makkelijk mist:** de module is van buiten altijd even groot. Een dikkere wand neemt ruimte van de kamer. Tussen Basis en Premium verlies je ongeveer 20 cm in elke richting." },
      ],
    },
    {
      heading: "Welke kies je?",
      body: "",
      blocks: [
        { text: "Begin bij hoe je de ruimte gebruikt:" },
        {
          list: [
            "**Gereedschap, fietsen, tuinmeubels:** Basis is meestal genoeg. Isolatie betalen voor een hark heeft geen zin.",
            "**Een werkplaats die je van lente tot herfst gebruikt:** ook Basis.",
            "**Een kantoor, sportruimte of badkamer die je ook in de winter gebruikt:** Standaard of hoger.",
            "**Je bent er elke dag, de hele winter:** vergelijk Standaard met Premium. Vraag hoeveel minder energie je verbruikt, niet alleen hoeveel meer het kost.",
          ],
        },
        { text: "De wand werkt niet alleen. De vloer, het dak en de ramen moeten erbij passen." },
      ],
    },
    {
      heading: "Vijf vragen voor elke bouwer",
      body: "",
      blocks: [
        { text: "Stel ze aan iedereen bij wie je een offerte vraagt. Anders vergelijk je prijzen voor verschillende dingen." },
        {
          ordered: true,
          list: [
            "Uit welke lagen bestaat de wand, op volgorde, en hoe dik is elke laag?",
            "Zit er lucht achter de gevelbekleding?",
            "Waar zit de dampremmende folie en hoe worden de naden afgeplakt?",
            "Zit de isolatie alleen tussen de stijlen, of ook eroverheen?",
            "Waar lopen de kabels?",
          ],
        },
        { text: "Is het antwoord “een goed geïsoleerde wand”? Vraag het dan nog een keer." },
      ],
    },
    {
      heading: "Wat doe je nu?",
      body: "",
      blocks: [
        { text: "Kies wat je in je tuin wilt en bekijk de richtprijs voor elk niveau." },
        { link: { href: "/calculator-anexa", label: "Bereken wat jouw bijgebouw kost" } },
        { note: "De lagen en diktes beschrijven de oplossing waaraan ModulCA in januari 2027 werkt. Ze kunnen veranderen na de controle door de constructeur." },
      ],
    },
  ],
};
