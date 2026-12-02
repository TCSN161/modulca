/**
 * Leonardo prepaid-token guard (3.14, 2026-12-02).
 *
 * Costin's decision (2 Dec, "(e) + (a)"): Leonardo may only spend the API
 * tokens ALREADY on the account (≈ 2,917 on 27 Nov). No top-up, no plan
 * change, no new money. This module is the one place that decides whether a
 * Leonardo call is allowed:
 *
 *   1. key present (LEONARDO_API_KEY) and the engine not killed;
 *   2. balance floor: the remaining API tokens, read from GET /me (cached
 *      10 min, minus what this instance spent since), must stay ≥
 *      LEONARDO_MIN_TOKENS (default 100) AFTER the next render;
 *   3. monthly cap for the 3D fallback (`leonardo-depth`): at most
 *      LEONARDO_DEPTH_MONTHLY_CAP renders per UTC month per server instance
 *      (default 60). The balance floor is the hard limit across instances.
 *   4. a 401/402/403 parks Leonardo for 30 min.
 *
 * Unknown balance (no successful /me yet) = NOT allowed (fail closed): we
 * never spend prepaid tokens blind. Nothing here can buy tokens; the only
 * Leonardo endpoints the code calls are /me, /init-image, /generations.
 */
import { isEngineDisabled } from "./killSwitch";

type Env = Record<string, string | undefined>;

export const LEONARDO_API = "https://cloud.leonardo.ai/api/rest/v1";
/** Bake-off 27 Nov: Vision XL + Depth ControlNet, 1024 px, no alchemy = 12 tokens. */
export const LEONARDO_DEPTH_TOKENS_PER_RENDER = 12;
export const DEFAULT_MIN_TOKENS = 100;
export const DEFAULT_DEPTH_MONTHLY_CAP = 60;
export const BALANCE_TTL_MS = 10 * 60_000;
export const PARK_MS = 30 * 60_000;

interface BalanceRead { at: number; tokens: number }

let balance: BalanceRead | null = null;
/** Tokens spent by this instance since the last /me read. */
let spentSinceRead = 0;
let parkedUntil = 0;
let monthly = { month: "", renders: 0, tokens: 0 };

function intEnv(env: Env, name: string, dflt: number): number {
  const n = Number.parseInt(env[name] ?? "", 10);
  return Number.isFinite(n) && n >= 0 ? n : dflt;
}

export function leonardoKey(env: Env = process.env): string {
  return (env.LEONARDO_API_KEY || "").trim();
}

export function minTokens(env: Env = process.env): number {
  return intEnv(env, "LEONARDO_MIN_TOKENS", DEFAULT_MIN_TOKENS);
}

export function depthMonthlyCap(env: Env = process.env): number {
  return intEnv(env, "LEONARDO_DEPTH_MONTHLY_CAP", DEFAULT_DEPTH_MONTHLY_CAP);
}

function monthOf(now: number): string {
  return new Date(now).toISOString().slice(0, 7);
}

function monthState(now: number) {
  const m = monthOf(now);
  if (monthly.month !== m) monthly = { month: m, renders: 0, tokens: 0 };
  return monthly;
}

/** API tokens from a GET /me body (paid + subscription API tokens). */
export function tokensFromMe(body: unknown): number | null {
  const d = (body as { user_details?: Array<Record<string, unknown>> })?.user_details?.[0];
  if (!d) return null;
  const paid = Number(d.apiPaidTokens ?? 0);
  const sub = Number(d.apiSubscriptionTokens ?? 0);
  if (!Number.isFinite(paid) && !Number.isFinite(sub)) return null;
  return (Number.isFinite(paid) ? paid : 0) + (Number.isFinite(sub) ? sub : 0);
}

/**
 * Remaining API tokens (estimate), or null when unknown. Reads /me at most
 * once per BALANCE_TTL_MS; between reads, subtracts this instance's spend.
 */
export async function leonardoTokensLeft(env: Env = process.env, now = Date.now()): Promise<number | null> {
  if (balance && now - balance.at < BALANCE_TTL_MS) return balance.tokens - spentSinceRead;
  const key = leonardoKey(env);
  if (!key) return null;
  try {
    const res = await fetch(`${LEONARDO_API}/me`, { headers: { Authorization: `Bearer ${key}`, accept: "application/json" } });
    if (isUnfundedStatus(res.status)) {
      parkLeonardo(now);
      return null;
    }
    if (res.ok) {
      const tokens = tokensFromMe(await res.json());
      if (tokens !== null) {
        balance = { at: now, tokens };
        spentSinceRead = 0;
        return tokens;
      }
    }
  } catch {
    /* network error: fall through to the stale value */
  }
  // /me failed: a stale read minus our spend is still a safe lower bound.
  return balance ? balance.tokens - spentSinceRead : null;
}

export function isUnfundedStatus(status: number): boolean {
  return status === 401 || status === 402 || status === 403;
}

export function parkLeonardo(now = Date.now()): void {
  parkedUntil = now + PARK_MS;
}

/**
 * Gate shared by `leonardo` (text2img, paid tiers only) and `leonardo-depth`:
 * key, kill switch, park, and the balance floor. Never throws, never spends.
 */
export async function isLeonardoBalanceOk(
  engineId: string,
  env: Env = process.env,
  now = Date.now(),
  tokensNeeded = LEONARDO_DEPTH_TOKENS_PER_RENDER,
): Promise<boolean> {
  if (isEngineDisabled(engineId, env)) return false;
  if (!leonardoKey(env)) return false;
  if (parkedUntil > now) return false;
  const left = await leonardoTokensLeft(env, now);
  if (left === null) return false;
  return left - tokensNeeded >= minTokens(env);
}

/** Pre-call gate for the 3D fallback: balance floor + monthly render cap. */
export async function isLeonardoDepthAvailable(env: Env = process.env, now = Date.now()): Promise<boolean> {
  if (monthState(now).renders >= depthMonthlyCap(env)) return false;
  return isLeonardoBalanceOk("leonardo-depth", env, now);
}

/** Record tokens spent by one Leonardo call (from `sdGenerationJob.apiCreditCost`). */
export function recordLeonardoSpend(engineId: string, tokens: number | undefined, now = Date.now()): void {
  const t = Number.isFinite(tokens) && (tokens as number) >= 0 ? (tokens as number) : LEONARDO_DEPTH_TOKENS_PER_RENDER;
  spentSinceRead += t;
  const m = monthState(now);
  if (engineId === "leonardo-depth") m.renders += 1;
  m.tokens += t;
  const left = balance ? balance.tokens - spentSinceRead : null;
  // Always logged (prod too): the only per-call record of prepaid token use.
  console.info(
    `[leonardo-tokens] engine=${engineId} tokens=${t} left≈${left ?? "?"} month=${m.month} depthRenders=${m.renders} monthTokens=${m.tokens}`,
  );
}

/** Read-only snapshot (admin / tests). */
export function getLeonardoBudgetState() {
  return { balance, spentSinceRead, parkedUntil, monthly: { ...monthly } };
}

/** Test hook. */
export function __resetLeonardoBudget(): void {
  balance = null;
  spentSinceRead = 0;
  parkedUntil = 0;
  monthly = { month: "", renders: 0, tokens: 0 };
}
