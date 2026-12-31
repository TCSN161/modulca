"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { placedModuleCount } from "@/features/design/annex/annexStart";
import { uiLocale } from "@/features/design/rules/uiText";
import { findUse } from "@/features/showcase/uses";
import { GUEST_SCOPE } from "@/shared/lib/projectScope";
import { GUEST_TEXT as T } from "../guestProjectText";
import { startUseProject } from "../startUse";

const DESIGN = `/project/${GUEST_SCOPE}/design`;

/**
 * /project/guest/choose?use=<slug>: "Try this model" from a public model page, without an account.
 * Opens the model at once; asks first when this browser already holds another project.
 */
export default function GuestUseStart({ slug }: { slug: string }) {
  const router = useRouter();
  const lang = uiLocale(useLocale());
  const use = findUse(slug);
  const [existing] = useState(() => placedModuleCount());
  const started = useRef(false);

  const start = () => {
    if (!use || started.current) return;
    started.current = true;
    startUseProject(use);
    router.replace(DESIGN);
  };

  useEffect(() => {
    if (existing === 0) start();
    // once, when the page opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!use || existing === 0) return <div className="flex-1 bg-brand-bone-100" aria-busy="true" />;
  return (
    <div className="flex flex-1 items-center justify-center overflow-y-auto bg-brand-bone-100 p-6" data-testid="guest-use-replace">
      <div className="w-full max-w-md rounded-[16px] border border-brand-bone-300 bg-white p-6">
        <h1 className="text-xl font-bold text-brand-charcoal">{T.useTitle[lang]}</h1>
        <p className="mt-2 text-sm text-brand-gray">{T.useReplace[lang]}</p>
        <div className="mt-5 flex flex-col gap-3">
          <Link href={DESIGN} className="btn-primary min-h-[44px] justify-center px-5 py-2.5 text-center text-sm">{T.resume[lang]}</Link>
          <button type="button" onClick={start} className="btn-outline min-h-[44px] justify-center px-5 py-2.5 text-sm">{T.useStart[lang]}</button>
        </div>
      </div>
    </div>
  );
}
