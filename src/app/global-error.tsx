"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

/**
 * Global error boundary — catches unhandled errors in the root layout.
 * Reports to Sentry and shows a friendly fallback UI. The layout with the
 * translations is gone at this point, so the three languages are here.
 */
const TEXT = {
  ro: { title: "Ceva nu a mers", text: "Pagina nu a putut fi afișată. Încearcă din nou.", again: "Încearcă din nou", contact: "Dacă se repetă, scrie-ne:" },
  en: { title: "Something went wrong", text: "The page could not be shown. Please try again.", again: "Try again", contact: "If it happens again, write to us:" },
  nl: { title: "Er ging iets mis", text: "De pagina kon niet worden getoond. Probeer het opnieuw.", again: "Opnieuw proberen", contact: "Gebeurt het weer, schrijf ons dan:" },
};

function cookieLocale(): keyof typeof TEXT {
  const found = typeof document === "undefined" ? null : /(?:^|; )modulca-locale=(ro|en|nl)/.exec(document.cookie);
  return (found?.[1] as keyof typeof TEXT) ?? "ro";
}

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const locale = cookieLocale();
  const t = TEXT[locale];
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang={locale}>
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#FAF8F5", color: "#1B3A4B" }}>
        <div style={{ maxWidth: 480, margin: "120px auto", textAlign: "center", padding: "0 24px" }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 12 }}>
            {t.title}
          </h1>
          <p style={{ color: "#666", marginBottom: 24, lineHeight: 1.6 }}>
            {t.text}
          </p>
          <button
            onClick={reset}
            style={{
              background: "#4A6741",
              color: "#fff",
              border: "none",
              borderRadius: 12,
              padding: "12px 32px",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {t.again}
          </button>
          <p style={{ marginTop: 16, fontSize: 12, color: "#999" }}>
            {t.contact}{" "}
            <a href="mailto:contact@modulca.eu" style={{ color: "#4A6741" }}>
              contact@modulca.eu
            </a>
          </p>
        </div>
      </body>
    </html>
  );
}
