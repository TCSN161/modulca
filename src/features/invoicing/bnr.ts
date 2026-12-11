/**
 * 4.10 — BNR reference rate (RON per 1 EUR) for the invoice: the invoice is in
 * EUR and shows the RON total at the BNR rate (R12 §0). Public XML, no key:
 * https://www.bnr.ro/nbrfxrates.xml (published on banking days around 13:00).
 *
 * The rate of the last publication is used (R12 §8 q.7 asks the accountant
 * whether it must be the rate of the payment day or of the day before).
 */
export const BNR_URL = "https://www.bnr.ro/nbrfxrates.xml";

export interface BnrRate {
  /** RON per 1 unit (multiplier already applied). */
  rate: number;
  /** Publication date YYYY-MM-DD. */
  date: string;
}

/** Pure: read one currency's rate out of the BNR XML. */
export function parseBnrXml(xml: string, currency = "EUR"): BnrRate | null {
  const date = /<Cube\s+date="(\d{4}-\d{2}-\d{2})"/.exec(xml)?.[1];
  const re = new RegExp(`<Rate\\s+currency="${currency.toUpperCase()}"(?:\\s+multiplier="(\\d+)")?\\s*>([\\d.]+)</Rate>`);
  const m = re.exec(xml);
  if (!date || !m) return null;
  const rate = Number(m[2]) / (m[1] ? Number(m[1]) : 1);
  return Number.isFinite(rate) && rate > 0 ? { rate, date } : null;
}

const cache = new Map<string, { at: number; value: BnrRate }>();

/** Fetch the latest BNR rate (cached 1 h per currency). Throws when unavailable. */
export async function fetchBnrRate(currency = "EUR", fetchImpl: typeof fetch = fetch): Promise<BnrRate> {
  const hit = cache.get(currency);
  if (hit && Date.now() - hit.at < 3_600_000) return hit.value;
  const res = await fetchImpl(BNR_URL, { headers: { Accept: "application/xml" } });
  if (!res.ok) throw new Error(`BNR rates unavailable (${res.status})`);
  const parsed = parseBnrXml(await res.text(), currency);
  if (!parsed) throw new Error(`BNR rate for ${currency} not found`);
  cache.set(currency, { at: Date.now(), value: parsed });
  return parsed;
}

/** RON total in bani (cents), rounded half-up, from cents of the foreign currency. */
export function toRonCents(amountCents: number, rate: number): number {
  return Math.round(amountCents * rate);
}
