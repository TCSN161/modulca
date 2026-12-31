import Link from "next/link";
import { useLocale } from "next-intl";
import type { Locale } from "@/i18n/config";
import { WITHDRAWAL_PATH } from "../contracts";
import { WITHDRAWAL_UI } from "../i18n";

/** The way into the withdrawal function, with the label the law prescribes. Works in server and browser components. */
export default function WithdrawalLink({ className }: { className?: string }) {
  const lang = useLocale() as Locale;
  return <Link href={WITHDRAWAL_PATH} className={className}>{WITHDRAWAL_UI.link[lang]}</Link>;
}
