/**
 * Library search by SECTION (27 Dec 2026). Before, the consultant chose whole
 * articles by title and tags and sent only their first lines, so an answer in
 * the middle of a long article never reached the model.
 *
 * The articles are cut at their headings, long parts again at paragraph / table
 * rows, and ranked with BM25. The index is made once per server instance, at
 * the first question, from the same .md files (about 0.7 MB of text).
 */
import { readFile } from "fs/promises";
import { join } from "path";
import { ARTICLES } from "@/knowledge/_index";
import type { KBDocumentMeta } from "@/knowledge/_types";
import { questionWords, textWords } from "./words";

const KB_ROOT = join(process.cwd(), "src", "knowledge");
/** Longest piece sent as one, characters. */
export const MAX_SECTION_CHARS = 1100;

export interface Section {
  article: KBDocumentMeta;
  /** position in the article */
  order: number;
  heading: string;
  text: string;
}

/** Article body without the frontmatter; "" when the file cannot be read. */
export async function loadArticleContent(filePath: string): Promise<string> {
  try {
    const raw = (await readFile(join(KB_ROOT, filePath), "utf-8")).replace(/\r\n/g, "\n");
    const match = raw.match(/^---\n[\s\S]*?\n---\n([\s\S]*)$/);
    return (match ? match[1] : raw).trim();
  } catch {
    return "";
  }
}

const isRow = (l: string) => l.trimStart().startsWith("|");

/** Cut a long part between lines; a table that continues gets its two header lines again. */
function cutLong(text: string): string[] {
  if (text.length <= MAX_SECTION_CHARS) return [text];
  const out: string[] = [];
  let cur: string[] = [], size = 0, header: string[] = [];
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    if (isRow(line) && !isRow(lines[i - 1] ?? "")) header = lines.slice(i, i + 2);
    if (!isRow(line)) header = [];
    if (size + line.length > MAX_SECTION_CHARS && cur.length > 0) {
      out.push(cur.join("\n"));
      cur = isRow(line) && !header.includes(line) ? [...header] : [];
      size = cur.join("\n").length;
    }
    cur.push(line);
    size += line.length + 1;
  });
  if (cur.length) out.push(cur.join("\n"));
  return out;
}

/** Headings that only list sources or related pages: nothing to answer from. */
const NO_ANSWER = /^(references?|sources?|further reading|related( articles)?|surse|referinte|bronnen)\b/i;

/** Pure: an article body → its sections, in order. */
export function splitSections(body: string): { heading: string; text: string }[] {
  const out: { heading: string; text: string }[] = [];
  let h2 = "", heading = "", lines: string[] = [];
  const flush = () => {
    const text = lines.join("\n").trim();
    lines = [];
    if (!text || NO_ANSWER.test(h2)) return;
    for (const t of cutLong(text)) out.push({ heading, text: t.trim() });
  };
  for (const line of body.split("\n")) {
    const m = line.match(/^(#{1,4})\s+(.*)$/);
    if (!m) { lines.push(line); continue; }
    flush();
    if (m[1].length <= 2) h2 = m[2].trim();
    heading = m[1].length <= 2 || !h2 ? m[2].trim() : `${h2} › ${m[2].trim()}`;
  }
  flush();
  return out;
}

interface Indexed extends Section { counts: Map<string, number>; length: number }
interface Index { sections: Indexed[]; df: Map<string, number>; avg: number; bodies: Map<string, string> }

let indexPromise: Promise<Index> | null = null;

async function buildIndex(): Promise<Index> {
  const bodies = new Map<string, string>();
  await Promise.all(ARTICLES.map(async (a) => { if (a.filePath) bodies.set(a.id, await loadArticleContent(a.filePath)); }));
  const sections: Indexed[] = [];
  const df = new Map<string, number>();
  for (const article of ARTICLES) {
    const about = textWords(`${article.title} ${article.tags.join(" ")}`);
    splitSections(bodies.get(article.id) ?? "").forEach((s, order) => {
      const counts = new Map<string, number>();
      const add = (words: string[], weight: number) => { for (const w of words) counts.set(w, (counts.get(w) ?? 0) + weight); };
      const own = textWords(s.text);
      add(own, 1);
      add(textWords(s.heading), 2);
      add(about, 1);
      for (const w of counts.keys()) df.set(w, (df.get(w) ?? 0) + 1);
      sections.push({ article, order, heading: s.heading, text: s.text, counts, length: own.length });
    });
  }
  const avg = sections.reduce((n, s) => n + s.length, 0) / Math.max(1, sections.length);
  return { sections, df, avg, bodies };
}

/** One index per server instance; a failed build is tried again at the next question. */
export function getIndex(): Promise<Index> {
  indexPromise ??= buildIndex().catch((e) => { indexPromise = null; throw e; });
  return indexPromise;
}

const K1 = 1.2, B = 0.5;
/** A word found in this many sections is a word of the library itself (see questionWords). */
const COMMON_SECTIONS = 12;

/** Not about the asked country, or a quiz profile: still found, but after the others. */
function articleWeight(a: KBDocumentMeta, region: string | null): number {
  if (a.category === "quiz") return 0.5;
  if (!a.region || a.region === "EU") return 1;
  if (region) return a.region === region ? 1.5 : 0.4;
  return a.region === "RO" ? 1 : 0.6;
}

export interface ScoredSection extends Section { score: number }

export async function searchSections(
  question: string, region: string | null, boost: (a: KBDocumentMeta) => number = () => 0,
): Promise<ScoredSection[]> {
  const { sections, df, avg } = await getIndex();
  const words = [...questionWords(question, (w) => (df.get(w) ?? 0) >= COMMON_SECTIONS)].filter(([w]) => df.has(w));
  const n = sections.length;
  return sections
    .map((s) => {
      let score = 0;
      for (const [w, weight] of words) {
        const f = s.counts.get(w);
        if (!f) continue;
        const idf = Math.log(1 + (n - df.get(w)! + 0.5) / (df.get(w)! + 0.5));
        score += weight * idf * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * s.length) / avg)));
      }
      score *= articleWeight(s.article, region);
      if (score > 0) score += boost(s.article);
      return { article: s.article, order: s.order, heading: s.heading, text: s.text, score };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);
}

/**
 * The best sections that fit: at most `maxArticles` articles and `maxChars`
 * characters. Grouped by article (best first), in reading order inside each.
 */
export function pickSections(found: ScoredSection[], maxArticles: number, maxChars: number): { article: KBDocumentMeta; sections: ScoredSection[] }[] {
  const byArticle = new Map<string, { article: KBDocumentMeta; sections: ScoredSection[] }>();
  let left = maxChars;
  for (const s of found) {
    const group = byArticle.get(s.article.id);
    if (!group && byArticle.size >= maxArticles) continue;
    const size = s.text.length + s.heading.length + 6;
    if (size > left) continue;
    left -= size;
    if (group) group.sections.push(s);
    else byArticle.set(s.article.id, { article: s.article, sections: [s] });
    if (left < 200) break;
  }
  const groups = [...byArticle.values()];
  for (const g of groups) g.sections.sort((a, b) => a.order - b.order);
  return groups;
}

export const sectionText = (sections: Section[]) => sections.map((s) => `### ${s.heading}\n${s.text}`).join("\n\n");
