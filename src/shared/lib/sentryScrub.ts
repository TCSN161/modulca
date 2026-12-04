/**
 * GDPR scrubbing for server-side Sentry events (used by sentry.server.config.ts).
 *
 * Kept free of @sentry imports so it can be unit-tested. Server events carry the raw request
 * headers, and on Vercel several of them hold the visitor's IP address (seen in MODULCA-WEB-8:
 * `Forwarded: for=<ip>`), so those are dropped along with auth headers and cookies.
 */

const PII_URL_PATTERNS: [RegExp, string][] = [
  [/\/project\/[^/?#]+/g, "/project/[REDACTED]"],
  [/\/user\/[^/?#]+/g, "/user/[REDACTED]"],
  [/\/account\/[^/?#]+/g, "/account/[REDACTED]"],
  [/[?&]email=[^&]+/gi, "&email=[REDACTED]"],
  [/[?&]token=[^&]+/gi, "&token=[REDACTED]"],
];

export function redactUrl(url: string | undefined): string | undefined {
  if (!url) return url;
  let out = url;
  for (const [pattern, replacement] of PII_URL_PATTERNS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

/** Header names (lower case) removed from server events: credentials and anything carrying the client IP. */
const DROPPED_HEADERS = new Set([
  "authorization",
  "cookie",
  "forwarded",
  "x-forwarded-for",
  "x-real-ip",
  "x-vercel-forwarded-for",
  "x-vercel-proxied-for",
  "cf-connecting-ip",
  "true-client-ip",
]);

/** Prefixes of header names removed as well (Vercel geo headers: city, lat/long, postal code). */
const DROPPED_HEADER_PREFIXES = ["x-vercel-ip-"];

function isDroppedHeader(name: string): boolean {
  const lower = name.toLowerCase();
  return DROPPED_HEADERS.has(lower) || DROPPED_HEADER_PREFIXES.some((p) => lower.startsWith(p));
}

/** Minimal shape of the event fields this scrubber touches (structurally compatible with Sentry's ErrorEvent). */
export interface ScrubbableEvent {
  user?: { email?: string; ip_address?: string | null };
  request?: {
    url?: string;
    headers?: Record<string, string>;
    cookies?: Record<string, string>;
    env?: Record<string, string>;
  };
}

/** Removes PII from a server event in place and returns it. */
export function scrubServerEvent<T extends ScrubbableEvent>(event: T): T {
  if (event.user) {
    delete event.user.email;
    delete event.user.ip_address;
  }

  const request = event.request;
  if (request) {
    if (request.url) request.url = redactUrl(request.url) || request.url;
    if (request.headers) {
      for (const name of Object.keys(request.headers)) {
        if (isDroppedHeader(name)) delete request.headers[name];
      }
    }
    if (request.cookies) delete request.cookies;
    if (request.env?.REMOTE_ADDR) request.env.REMOTE_ADDR = "[REDACTED]";
  }

  return event;
}
