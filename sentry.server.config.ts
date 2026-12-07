import * as Sentry from "@sentry/nextjs";
import { redactUrl, scrubServerEvent } from "./src/shared/lib/sentryScrub";

/**
 * Server-side Sentry init (loaded by src/instrumentation.ts).
 * PII scrubbing lives in src/shared/lib/sentryScrub.ts (unit-tested): user email/IP,
 * project ids and tokens in URLs, auth/cookie headers and every header carrying the client IP.
 */
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN || "",

  enabled: !!process.env.NEXT_PUBLIC_SENTRY_DSN,

  // Performance: sample 10% of server transactions
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,

  beforeSend(event) {
    return scrubServerEvent(event);
  },

  beforeSendTransaction(event) {
    if (event.request?.url) {
      event.request.url = redactUrl(event.request.url) || event.request.url;
    }
    return event;
  },

  environment: process.env.NODE_ENV || "development",
});
