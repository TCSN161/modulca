"use client";

import { usePathname } from "next/navigation";
import { useDesignStore } from "@/features/design/store";
import { isAnnexProject } from "./annexDossier";

/** Page of the annex file when the open project is an annex; null outside a project and for a house. */
export function useAnnexPackageHref(): string | null {
  const id = /^\/project\/([^/]+)\//.exec(usePathname() ?? "")?.[1];
  const annex = useDesignStore((s) => isAnnexProject(s.modules));
  return id && id !== "new" && annex ? `/project/${id}/package` : null;
}
