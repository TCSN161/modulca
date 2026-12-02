/**
 * E2E mock render mode (8.03) — 0 engine calls, 0 quota.
 *
 * `E2E_MOCK_RENDERS=1` makes GET/POST /api/ai-render answer at once with a
 * small static PNG (a house sketch, 128×72, ~5 KB) and the same headers a
 * real render sends (`X-AI-Engine: e2e-mock`, cost 0, plus `X-AI-Mock: 1`).
 * Used by the Playwright Express test (`playwright.express.config.ts`).
 *
 * Guards:
 * - never on by default: only the exact value "1" or "true" turns it on;
 * - ignored on a production deployment (`VERCEL_ENV=production`) unless
 *   `E2E_MOCK_RENDERS_ALLOW_PROD=1` is set too (explicit, double opt-in).
 *   A local `next start` (NODE_ENV=production, no VERCEL_ENV) is allowed,
 *   so the E2E can run against a production build.
 */
import { deflateSync } from "node:zlib";

const on = (v: string | undefined) => v === "1" || v === "true";

export function isE2EMockRenders(env: NodeJS.ProcessEnv = process.env): boolean {
  if (!on(env.E2E_MOCK_RENDERS)) return false;
  if (env.VERCEL_ENV === "production" && !on(env.E2E_MOCK_RENDERS_ALLOW_PROD)) return false;
  return true;
}

export const E2E_MOCK_ENGINE = "e2e-mock";
const W = 128;
const H = 72;

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const x of buf) c = CRC_TABLE[(c ^ x) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

/** Deterministic RGB PNG: sky, gabled house, grass, light noise (so it is > 500 B like a real image). */
function drawMockPng(): Buffer {
  let seed = 7;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const row = W * 3 + 1;
  const raw = Buffer.alloc(row * H);
  for (let y = 0; y < H; y++) {
    raw[y * row] = 0; // filter: none
    for (let x = 0; x < W; x++) {
      const house = x > 40 && x < 88 && y > 30 && y <= 50;
      const roof = y > 16 && y <= 30 && Math.abs(x - 64) < (y - 16) * 2 + 4;
      const [r, g, b] = house ? [225, 220, 205] : roof ? [60, 70, 80] : y > 50 ? [90, 140, 80] : [150 + y, 190 + y / 2, 235];
      const n = Math.floor(rnd() * 3);
      const o = y * row + 1 + x * 3;
      raw[o] = Math.min(255, r + n);
      raw[o + 1] = Math.min(255, g + n);
      raw[o + 2] = Math.min(255, b + n);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: RGB
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

let cached: Buffer | null = null;

export function e2eMockPng(): Buffer {
  return (cached ??= drawMockPng());
}

/** Same shape + headers as a real image answer from the route. */
export function e2eMockResponse(mode: "text2img" | "img2img"): Response {
  const png = e2eMockPng();
  return new Response(new Uint8Array(png), {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Content-Length": String(png.length),
      "X-AI-Engine": E2E_MOCK_ENGINE,
      "X-AI-Cost-Usd": "0",
      "X-AI-Latency-Ms": "0",
      "X-AI-Mock": "1",
      "X-AI-Mode": mode,
      "Cache-Control": "no-store",
    },
  });
}
