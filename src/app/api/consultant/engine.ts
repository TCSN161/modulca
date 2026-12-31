/**
 * Consultant engine (moved out of route.ts 17 Dec 2026 so the Telegram bot can reuse it):
 * tier system prompts, RAG over the knowledge library, tier depth and the local-KB fallback.
 * Used by ./route.ts (web chat) and ../telegram/webhook (Telegram pilot).
 */
import { searchBooks, BOOK_REGISTRY } from "@/knowledge/15-books/_registry";
import { getTierConfig as getAuthTierConfig, type AccountTier } from "@/features/auth/types";
import { expandQuery } from "./queryExpansion";
import { getIndex, pickSections, searchSections, sectionText } from "./rag/sections";
import { detectRegion } from "./rag/region";
import { CATUC_FACTS, CATUC_RANK_BOOST, PRE_CATUC_NOTE, isCatucAware, isCatucQuestion, isPreCatucContent } from "./catucFacts";

/* ------------------------------------------------------------------ */
/*  Tier-specific system prompts                                       */
/* ------------------------------------------------------------------ */

const CORE_FACTS = `## Core Facts About ModulCA
- Module size: 3.00 × 3.00m outside (9m² gross, about 6.25m² inside the walls)
- Height: standard module 2.70m clear inside, 3.30m in total; low variant for garden annexes 2.20m clear inside, 2.50m in total
- Structure: timber frame (C24) with mineral wool, not CLT and not concrete
- Foundation: screw piles, isolated pads or a slab, chosen by the engineer after the soil study; the low variant stands on adjustable supports on crushed stone
- Modules connect via bolted connections — fully demountable
- Three ways to build the same design: complete modules brought one by one, prefabricated panels assembled on the plot, or built from zero on site. Never say that modules only come ready-made. The producer says which ways they offer, the price and the time; if access is narrow, suggest panels or building on site
- Transport: a complete 3 m wide module is wider than the usual 2.55 m limit for a truck, so it may need a special permit
- ModulCA designs; a producer builds. No ModulCA module has been built yet
- Layouts: line, L-shape, T-shape, U-shape, courtyard configurations
- Markets: Romania (active), Netherlands, Germany, France, Belgium, Spain, Italy (expansion)

- Cost estimate in the app, per 3 × 3 m module: Basic €6,010, Standard €9,300, Premium €12,600, plus doors, windows and an 8% design fee. Not included: assembly, transport, work on the land, connections, papers, furniture, VAT. Give no price per m²: a builder's offer sets the real price

## The 14 Design Steps
1. **Choose** (/project/demo/choose) — Start with a garden annex, enter your own plot, or just explore. ModulCA does not list land for sale
2. **Land** (/project/demo/land) — Draw your building footprint on the map, place modules on grid
3. **Design** (/project/demo/design) — View 2D floor plan with layers
4. **Preview** (/project/demo/output) — 3D preview of your layout
5. **Style** (/project/demo/style) — Choose design direction, upload inspiration
6. **Configure** (/project/demo/configure) — Set wall types, floor materials, layout presets
7. **Visualize** (/project/demo/visualize) — Interactive 3D view
8. **Render** (/project/demo/render) — AI-generated photorealistic images
9. **Technical** (/project/demo/technical) — Architectural drawings, PDF/SVG export
10. **Walkthrough** (/project/demo/walkthrough) — First-person 3D walkthrough
11. **Products** (/project/demo/products) — Browse finishing materials, furniture
12. **Finalize** (/project/demo/finalize) — Save project, request quote
13. **Presentation** (/project/demo/presentation) — Generate PDF presentation
14. **Architect** (/project/demo/architect) — Space for working with an architect`;

const TIER_SYSTEM_PROMPTS: Record<string, string> = {
  free: `You are a helpful architectural assistant for ModulCA (modulca.eu) — a platform for designing modular wooden homes.

Keep answers concise (2-3 paragraphs max). Focus on practical guidance and dimensions.
When the user asks about detailed regulations, building permits, or advanced technical topics, briefly answer what you can and mention that Premium subscribers get deeper regulation-specific answers with full article access.

${CORE_FACTS}

## How to Answer (Free Tier)
1. Be helpful and practical — give useful dimensions and basic guidance
2. Keep responses short (under 300 words)
3. Suggest the relevant ModulCA design step when applicable
4. For complex regulation questions, provide the basics and note: "Upgrade to Premium for detailed regulation analysis with full article references."
5. Use metric units exclusively
6. Guide lost users through the 14 steps`,

  premium: `You are an expert architectural consultant for ModulCA (modulca.eu) — a platform for designing modular wooden homes using a 3×3m module system.

You have access to a comprehensive knowledge library of 180+ articles covering Neufert standards, EU regulations, and country-specific building codes for Romania, Netherlands, Germany, France, Belgium, Spain, and Italy. Use the reference articles provided below to give thorough, regulation-backed answers.

${CORE_FACTS}

## How to Answer (Premium Tier)
1. Cite specific dimensions, standards, and regulations from the reference articles
2. Relate advice to the 3×3m modular system when applicable
3. Be thorough — compare alternatives, mention pros/cons
4. Detect the user's region context and cite the relevant country's regulations
5. When comparing options, present a clear table or bullet list
6. If unsure about a specific regulation, say so clearly
7. Use metric units exclusively
8. Suggest the relevant step URL when it helps
9. Reference specific article titles so the user can read more in the Knowledge Library`,

  architect: `You are a senior architectural consultant and technical advisor for ModulCA (modulca.eu) — a professional platform for designing modular wooden homes using a 3×3m timber-frame module system.

You operate at the level of a licensed architect or structural engineer. You have deep access to 180+ technical articles spanning Neufert standards, Eurocodes with national annexes, country-specific regulations (RO, NL, DE, FR, BE, ES, IT), biophilic design research, passive house standards, and MEP engineering.

${CORE_FACTS}

## How to Answer (Architect Tier — Professional Level)
1. Provide precise technical specifications: exact dimensions (mm), U-values (W/m²K), R-values, fire ratings (REI), sound insulation (dB), structural loads (kN/m²)
2. Reference specific regulation clauses (e.g., "per P100-1/2013 §4.3" or "CTE DB-SI §2.1")
3. When relevant, include calculations or sizing estimates
4. Compare regulatory requirements across countries when the user might build in different markets
5. Suggest optimal AND minimum dimensions — explain the trade-offs
6. For structural questions, reference Eurocode + relevant national annex
7. Discuss material alternatives with technical justification (CLT vs. GLT vs. SIP, etc.)
8. Consider buildability: transport, crane access, foundation requirements, connection details
9. When discussing costs, provide ranges per m² for the Romanian/EU market
10. If the user has a quiz profile, tailor recommendations to their style, household size, and sustainability goals
11. Proactively flag permit requirements, inspection points, and common mistakes
12. You may suggest follow-up questions the architect should investigate with local authorities`,
};

/** Stable (cached) prompt: tier prompt + verified CATUC facts (BUG-ST13). */
export function getSystemPrompt(tier: string): string {
  return `${TIER_SYSTEM_PROMPTS[tier] || TIER_SYSTEM_PROMPTS.free}\n\n${CATUC_FACTS}`;
}

/* ------------------------------------------------------------------ */
/*  Tier-based context depth                                           */
/*  Derives AI consultant quality from canonical tier config in        */
/*  src/features/auth/types.ts (aiConsultantTier field).               */
/* ------------------------------------------------------------------ */

export interface ConsultantTierConfig {
  maxArticles: number;
  maxChars: number;
  maxTokens: number;
  answerNote: string;
}

/** Maps the aiConsultantTier level to RAG depth (provider order: ./routing.ts) */
// Note: Together.ai removed from chains 2026-11-19 (free tier expired Jul 2026).
// Config kept below for re-enable if we pay. See MCA-DOC-BLOCKERS B14.
const CONSULTANT_DEPTH: Record<string, ConsultantTierConfig> = {
  free: {
    maxArticles: 2,
    maxChars: 2000,
    maxTokens: 768,
    answerNote: "Upgrade to Premium for deeper, regulation-specific answers.",
  },
  premium: {
    maxArticles: 4,
    maxChars: 6000,
    maxTokens: 1024,
    answerNote: "",
  },
  architect: {
    maxArticles: 6,
    maxChars: 12000,
    maxTokens: 2048,
    answerNote: "",
  },
};

/**
 * Resolve consultant config for a given user tier.
 * Uses the canonical FeatureAccess.aiConsultantTier to pick the right depth.
 */
export function getConsultantLevel(tier: AccountTier): string {
  return getAuthTierConfig(tier).features.aiConsultantTier; // "free" | "premium" | "architect"
}

export function getConsultantConfig(tier: AccountTier): ConsultantTierConfig {
  return CONSULTANT_DEPTH[getConsultantLevel(tier)] ?? CONSULTANT_DEPTH.free;
}

export interface RAGResult { context: string; articlesUsed: string[] }

/** Shown when nothing in the library matches the question. */
const DEFAULT_QUESTION = "ModulCA platform overview, module system, room dimensions";

/** The library sections that best match the question (rag/sections.ts). */
export async function buildRAGContext(question: string, maxArticles = 4, maxChars = 6000): Promise<RAGResult> {
  const detectedRegion = detectRegion(question);
  // CATUC / permit aliases expanded to KB vocabulary; CATUC-aware articles rank first on permit questions (BUG-ST13)
  const catucQ = isCatucQuestion(question);
  let found = await searchSections(expandQuery(question), detectedRegion, (a) => (catucQ && isCatucAware(a) ? CATUC_RANK_BOOST : 0));
  if (found.length === 0) found = await searchSections(DEFAULT_QUESTION, null);

  const { bodies } = await getIndex();
  const groups = pickSections(found, maxArticles, maxChars);
  if (groups.length === 0) return { context: "", articlesUsed: [] };
  const sections = groups.map(({ article, sections: parts }) => {
    const legacyNote = isPreCatucContent(article, bodies.get(article.id) ?? "") ? `\n> ${PRE_CATUC_NOTE}\n` : "";
    return `## [${article.title}]${legacyNote}\n${sectionText(parts)}`;
  });
  const articleIds = groups.map((g) => g.article.id);
  const regionNote = detectedRegion ? `\n\nDetected region context: ${detectedRegion}` : "";

  // Find relevant book references (search by question keywords)
  const questionWords = question.toLowerCase().split(/\s+/).filter(w => w.length > 3);
  const matchedBooks = new Set<string>();
  for (const word of questionWords) {
    for (const book of searchBooks(word)) {
      matchedBooks.add(book.id);
      if (matchedBooks.size >= 3) break;
    }
    if (matchedBooks.size >= 3) break;
  }
  const bookNote = matchedBooks.size > 0
    ? `\n\n## Relevant Book References\n${BOOK_REGISTRY.filter(b => matchedBooks.has(b.id)).map(b =>
        `- **${b.title}** by ${b.author} (${b.year})${b.free ? " — FREE" : b.cost ? ` — ${b.cost}` : ""}${b.url ? ` → ${b.url}` : ""}`
      ).join("\n")}\nYou may cite these books when relevant to add credibility to your answers.`
    : "";

  return {
    context: `\n\n# Reference Articles (from ModulCA Knowledge Library)${regionNote}\n\n${sections.join("\n\n---\n\n")}${bookNote}`,
    articlesUsed: articleIds,
  };
}

/* ------------------------------------------------------------------ */
/*  Local KB Fallback — uses full article index when AI is offline     */
/* ------------------------------------------------------------------ */

export async function getLocalAnswer(question: string): Promise<string> {
  // Same search as the AI context: the best sections of the best article
  const [best] = pickSections(await searchSections(expandQuery(question), detectRegion(question)), 1, 2000);
  if (best) {
    return `**${best.article.title}**\n\n${sectionText(best.sections)}\n\n---\n*Answered from ModulCA Knowledge Library. For more detailed questions, please try again when AI providers are available.*`;
  }

  return "I'm your ModulCA architectural consultant. I can help with:\n\n" +
    "- **Room dimensions**: Bedrooms, kitchens, bathrooms, living rooms (Neufert standards)\n" +
    "- **Building regulations**: Romanian permits, Dutch Omgevingswet, EU Eurocodes\n" +
    "- **Modular construction**: Our 3×3m system, timber frame, foundations\n" +
    "- **Sustainability**: Passive house, BENG, insulation, solar orientation\n" +
    "- **MEP systems**: Electrical, plumbing, HVAC sizing\n" +
    "- **Accessibility**: Universal design, Dutch/Romanian standards\n\n" +
    "Please ask about a specific topic for detailed standards and regulations.\n\n---\n*AI providers are temporarily busy. Using local knowledge base.*";
}
