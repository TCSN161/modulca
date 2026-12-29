/**
 * Probe questions for the library search (test data, not shipped to users).
 * `fact` is text of the library that answers the question: the search is good
 * when that text reaches the model. Written BEFORE the section search, so the
 * same list measures "before" and "after". `check` questions were kept aside
 * and not looked at while tuning.
 * A fact here is what our article says, not a verified norm.
 */
export interface Probe { q: string; fact: RegExp; set: "tune" | "check" }

const t = (q: string, fact: RegExp): Probe => ({ q, fact, set: "tune" });
const c = (q: string, fact: RegExp): Probe => ({ q, fact, set: "check" });

export const PROBES: Probe[] = [
  t("Ce adâncime trebuie să aibă un șurub de fundație (pilot înșurubat)?", /1\.5–3\.0m/),
  t("Cât de groasă trebuie să fie vata minerală la acoperiș?", /25–30 cm mineral wool between/),
  t("Ce spațiu îi trebuie macaralei pe teren?", /8m x 8m level hardstanding/),
  t("Cât costă o fosă septică?", /septic system \(1,500–4,000 EUR\)/),
  t("Ce gard oprește cel mai bine zgomotul de la stradă?", /Acoustic masonry wall \| 20-30 dB/),
  t("Ce volum de infiltrare îmi trebuie pentru apa de ploaie de pe un acoperiș de 80 m²?", /80 m² \| 4\.0 m³/),
  t("La ce distanță de vecin pot pune grătarul?", /BBQ distance from boundary/),
  t("Când trece ultimul îngheț la București?", /Bucharest: April 5-10/),
  t("Cât plătesc la notar când cumpăr un teren?", /Notary fee \| 0\.5–1%/),
  t("Ce iluminare trebuie pe birou?", /500 lux/),
  t("How wide must the site access road be for the delivery truck?", /Site access road width \| ≥ 3\.5m/),
  t("What thickness of wood fiber insulation reaches the passive house U-value?", /0\.15 W\/m²K \(Passive House\) \| 220mm \| 155mm \| 265mm/),
  t("How do I reduce impact noise from the floor in a CLT house?", /CLT \+ floating floor on rubber pads/),
  t("What pressure test should the water pipes pass?", /1\.5x operating pressure/),
  t("How heavy is a semi-intensive green roof?", /Semi-intensive \| 150-300 mm \| 170-350 kg/),
  t("Which climbing plants are safe on a timber wall?", /safe on timber/),
  t("How much wardrobe space does one adult need?", /1\.0-1\.5m hanging/),
  t("How much of the price should I pay the builder upfront?", /never pay more than 30% upfront/),
  t("How long does a new electricity connection take if a transformer is needed?", /new transformer needed\) \| 6–12 months/),
  t("What is the guarantee period for finishes on a modular house in Romania?", /Finishes \| 2 years/),

  c("Ce pantă trebuie să aibă țeava de scurgere?", /min 1% slope/),
  c("Ce lățime minimă are blatul la o bucătărie de afară?", /Min counter run \| 1\.50 m/),
  c("Câte prize trebuie în dormitor?", /Socket outlets \(bedroom\) \| 4–6/),
  c("Cât durează construcția unei case modulare față de una clasică?", /Total construction time/),
  c("Ce izolație se pune sub placă la o casă pasivă?", /15–20 cm XPS under slab/),
  c("What air tightness does a passive house need?", /max 0\.6 ACH50/),
  c("How much does it cost to connect to the municipal sewer?", /Sewage \(municipal\) \| 1–3 months/),
  c("How much of construction waste is saved by building in a factory?", /5–10% \(optimized cutting\)/),
  c("What reverberation time should a living room have?", /0\.4-0\.6s/),
  c("How tall should a hedge be for privacy from the neighbours?", /Living hedge \(laurel, thuja\) \| 1\.50-3\.00 m/),
];
