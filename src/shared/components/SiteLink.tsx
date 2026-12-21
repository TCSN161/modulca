"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";

/**
 * next/link that loads the target page in advance only when the visitor reaches for it (mouse, touch or keyboard).
 *
 * Plain <Link> does it for every link that scrolls into view. Our pages are rendered per request (the language
 * comes from a cookie), so each of those was a billed server call on Vercel: 20 to 45 for one page visit.
 */
export default function SiteLink({ onMouseEnter, onTouchStart, onFocus, ...props }: Omit<ComponentProps<typeof Link>, "prefetch">) {
  const [wanted, setWanted] = useState(false);
  return (
    <Link
      {...props}
      prefetch={wanted ? null : false}
      onMouseEnter={(e) => {
        setWanted(true);
        onMouseEnter?.(e);
      }}
      onTouchStart={(e) => {
        setWanted(true);
        onTouchStart?.(e);
      }}
      onFocus={(e) => {
        setWanted(true);
        onFocus?.(e);
      }}
    />
  );
}
