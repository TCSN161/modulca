export type LightingMode = "daylight" | "evening" | "night";
export type { CameraPreset as CameraAngle } from "./cameraPresets";
export type RenderMode = "template" | "ai";
export type ViewMode = "single" | "all";
/** AI input: prompt only, 3D view + prompt, uploaded image + prompt (BUG-ST03) */
export type RenderInputMode = "text" | "scene" | "upload";
export type PromptTemplate = "magazine" | "cozy" | "realestate" | "blueprint" | "custom";
export type RenderResolution = "draft" | "standard" | "high";
export type AiEngine =
  | "auto"
  // Free engines
  | "together" | "cloudflare" | "huggingface" | "pollinations" | "ai-horde"
  // Low-cost / mid engines
  | "fal" | "fireworks" | "segmind" | "deepinfra" | "replicate" | "leonardo"
  // Premium engines
  | "blackforest" | "stability" | "openai"
  // Ultra-cheap
  | "prodia"
  // Image → Image with structure (3.06 / 3.07)
  | "cloudflare-klein" | "replicate-depth" | "stability-structure"
  // Paid, allow-listed users only (server guard: engines/geminiBudget.ts)
  | "gemini";

export type EngineCapability = "text2img" | "img2img";

export interface EngineMetadata {
  label: string;
  speed: string;
  capabilities: EngineCapability[];
}

/** What a client needs to know about an engine; prices, quotas and suppliers' terms stay in docs/AI_PROVIDERS.md. */
export const ENGINE_HINTS = {
  picture: "Can start from your 3D view or your photo.",
  text: "Makes the image from your description only.",
  fallback: "If it is not available, we use another one automatically.",
} as const;

export const engineHint = (engine: AiEngine): string =>
  AI_ENGINES[engine].capabilities.includes("img2img") ? ENGINE_HINTS.picture : ENGINE_HINTS.text;

export const AI_ENGINES: Record<AiEngine, EngineMetadata> = {
  auto:        { label: "Auto (Best Available)", speed: "", capabilities: ["text2img", "img2img"] },
  // ── Image → Image, keeps the 3D geometry (bake-off 3.06, 3.07) ──
  "cloudflare-klein":    { label: "FLUX.2 klein (Cloudflare)", speed: "Fast", capabilities: ["img2img"] },
  "replicate-depth":     { label: "FLUX Depth (Replicate)", speed: "Medium", capabilities: ["img2img"] },
  "stability-structure": { label: "Stability Structure", speed: "Medium", capabilities: ["img2img"] },
  gemini:      { label: "Nano Banana (Google)", speed: "Medium", capabilities: ["text2img", "img2img"] },
  // ── Free ──
  together:    { label: "Together.ai FLUX",  speed: "Fast", capabilities: ["text2img", "img2img"] },
  cloudflare:  { label: "Cloudflare AI",     speed: "Fast", capabilities: ["text2img"] },
  huggingface: { label: "Hugging Face",      speed: "Medium", capabilities: ["text2img"] },
  pollinations:{ label: "Pollinations AI",   speed: "Fast", capabilities: ["text2img"] },
  // ── Low-cost ──
  fal:         { label: "fal.ai",            speed: "Fast", capabilities: ["text2img", "img2img"] },
  fireworks:   { label: "Fireworks AI",      speed: "Fast", capabilities: ["text2img"] },
  segmind:     { label: "Segmind",           speed: "Medium", capabilities: ["text2img"] },
  deepinfra:   { label: "DeepInfra",         speed: "Fast", capabilities: ["text2img"] },
  // ── Mid ──
  replicate:   { label: "Replicate",         speed: "Medium", capabilities: ["text2img", "img2img"] },
  leonardo:    { label: "Leonardo.ai",       speed: "Medium", capabilities: ["text2img"] },
  // ── Premium ──
  blackforest: { label: "Black Forest Labs", speed: "Medium", capabilities: ["text2img"] },
  stability:   { label: "Stability AI",      speed: "Medium", capabilities: ["text2img", "img2img"] },
  openai:      { label: "OpenAI GPT Image",  speed: "Medium", capabilities: ["text2img"] },
  // ── Ultra-cheap ──
  prodia:      { label: "Prodia",            speed: "Fast", capabilities: ["text2img"] },
  // ── Always available ──
  "ai-horde":  { label: "AI Horde",          speed: "Slow", capabilities: ["text2img"] },
};

export const PROMPT_TEMPLATES: Record<PromptTemplate, { label: string; description: string; suffix: string }> = {
  magazine: {
    label: "Magazine Cover Shot",
    description: "Wide angle, dramatic lighting",
    suffix: "wide angle lens, dramatic lighting, award-winning editorial architectural photography, clean image without any text or lettering, ultra high resolution, cinematic composition",
  },
  cozy: {
    label: "Cozy Interior",
    description: "Warm lighting, detail focused",
    suffix: "warm ambient lighting, cozy atmosphere, soft textures, hygge style, detail focused macro photography, shallow depth of field, inviting space",
  },
  realestate: {
    label: "Real Estate Listing",
    description: "Bright, clean, professional",
    suffix: "bright natural daylight, clean and airy, professional real estate photography, HDR, wide angle, well-staged, inviting and spacious feel",
  },
  blueprint: {
    label: "Blueprint Overlay",
    description: "Technical + render hybrid",
    suffix: "architectural blueprint overlay, technical drawing blended with photorealistic render, wireframe accents, engineering precision, hybrid visualization",
  },
  custom: {
    label: "Custom",
    description: "Edit prompt freely",
    suffix: "",
  },
};

export const RENDER_RESOLUTIONS: Record<RenderResolution, { label: string; width: number; height: number; note: string }> = {
  draft: { label: "Draft", width: 512, height: 288, note: "Fast" },
  standard: { label: "Standard", width: 1024, height: 576, note: "Default" },
  high: { label: "High", width: 1536, height: 864, note: "Slower" },
};

/** Pinterest-style recommendation images per style */
export interface StylePin {
  label: string;
  h: number;
  color: string;
  cat: string;
  /**
   * OPTIONAL image URL. When unset, the pin shows as a clean color swatch +
   * label + category badge. Previously populated with generic Unsplash URLs
   * that didn't match the label (e.g. "Light Wood Flooring" showing ocean waves).
   * Unreliable third-party photos are worse than no photo — adding photos back
   * requires curation (prefer images hosted under /public/images/inspiration/
   * so we can verify and version them).
   */
  img?: string;
}

export const STYLE_PINS: Record<string, StylePin[]> = {
  scandinavian: [
    { label: "Nordic Living Room", h: 220, color: "#E8DFD0", cat: "Living" },
    { label: "Oak Side Table", h: 160, color: "#D4A76A", cat: "Furniture" },
    { label: "Linen Curtains", h: 180, color: "#F0EDE5", cat: "Textile" },
    { label: "Birch Bookshelf", h: 240, color: "#D4B896", cat: "Furniture" },
    { label: "Ceramic Pendant", h: 150, color: "#C8CDD0", cat: "Lighting" },
    { label: "Wool Throw Blanket", h: 170, color: "#E0D8C8", cat: "Textile" },
    { label: "Minimalist Kitchen", h: 200, color: "#F5F3EF", cat: "Kitchen" },
    { label: "White Stone Vase", h: 140, color: "#EDEBE5", cat: "Decor" },
    { label: "Light Wood Flooring", h: 190, color: "#C8A878", cat: "Flooring" },
    { label: "Simple Desk Setup", h: 210, color: "#D0C8B8", cat: "Office" },
    { label: "Fog Grey Sofa", h: 180, color: "#B8BCC0", cat: "Furniture" },
    { label: "Clean Bathroom", h: 230, color: "#E8E4DC", cat: "Bathroom" },
  ],
  industrial: [
    { label: "Exposed Brick Loft", h: 230, color: "#B5654A", cat: "Living" },
    { label: "Steel Shelf Unit", h: 200, color: "#5A5A5A", cat: "Furniture" },
    { label: "Edison Bulb Cluster", h: 150, color: "#C87941", cat: "Lighting" },
    { label: "Concrete Countertop", h: 170, color: "#B0AFA8", cat: "Kitchen" },
    { label: "Leather Club Chair", h: 190, color: "#8B5E3C", cat: "Furniture" },
    { label: "Iron Pipe Rack", h: 160, color: "#4A4A4A", cat: "Storage" },
    { label: "Distressed Wood Table", h: 210, color: "#7B5B3A", cat: "Furniture" },
    { label: "Metal Pendant Lamp", h: 140, color: "#3A3A3A", cat: "Lighting" },
    { label: "Raw Concrete Floor", h: 180, color: "#9A9890", cat: "Flooring" },
    { label: "Copper Faucet", h: 150, color: "#C87941", cat: "Fixture" },
    { label: "Wire Frame Mirror", h: 220, color: "#6A6A6A", cat: "Decor" },
    { label: "Canvas Art Print", h: 200, color: "#444", cat: "Decor" },
  ],
  "warm-contemporary": [
    { label: "Walnut Dining Room", h: 220, color: "#7B5B3A", cat: "Dining" },
    { label: "Bouclé Armchair", h: 180, color: "#F2EBD9", cat: "Furniture" },
    { label: "Sage Velvet Cushions", h: 150, color: "#8FAE8B", cat: "Textile" },
    { label: "Brass Floor Lamp", h: 210, color: "#C8A96E", cat: "Lighting" },
    { label: "Terracotta Tiles", h: 170, color: "#C4735C", cat: "Flooring" },
    { label: "Fluted Glass Panel", h: 190, color: "#D4DDD2", cat: "Fixture" },
    { label: "Curved Wood Console", h: 160, color: "#8B6B4A", cat: "Furniture" },
    { label: "Textured Wall Art", h: 230, color: "#A08868", cat: "Decor" },
    { label: "Warm Bedroom Setup", h: 200, color: "#D4B898", cat: "Bedroom" },
    { label: "Green Plant Corner", h: 140, color: "#6A8A6A", cat: "Decor" },
    { label: "Stone Basin Sink", h: 180, color: "#B0A898", cat: "Bathroom" },
    { label: "Woven Pendant Light", h: 160, color: "#C4A882", cat: "Lighting" },
  ],
};
