/** Richer article parts (picture, table, list, link) for sections that carry `blocks`. */
import Image from "next/image";
import Link from "@/shared/components/SiteLink";
import type { ArticleBlock } from "./articles";

/** `**bold**` inside a text → <strong>. */
function rich(text: string) {
  return text.split("**").map((part, i) => (i % 2 ? <strong key={i} className="font-semibold text-gray-800">{part}</strong> : part));
}

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="mb-4 overflow-x-auto" role="region" aria-label={head.filter(Boolean).join(", ")} tabIndex={0}>
      <table className="w-full border-collapse hyphens-auto text-left text-xs text-gray-600 sm:text-sm">
        <thead>
          <tr className="border-b-2 border-brand-teal-800 text-brand-teal-800">
            {head.map((h, i) => <th key={i} scope="col" className="px-1 py-2 sm:px-2 font-semibold">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="border-b border-gray-100 align-top">
              {row.map((cell, c) => c === 0
                ? <th key={c} scope="row" className="px-1 py-2 sm:px-2 font-semibold text-gray-800">{cell}</th>
                : <td key={c} className="px-1 py-2 sm:px-2">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ArticleBlocks({ blocks }: { blocks: ArticleBlock[] }) {
  return blocks.map((b, i) => {
    if ("text" in b) return <p key={i} className="mb-3 leading-relaxed text-gray-600">{rich(b.text)}</p>;
    if ("note" in b) return <p key={i} className="mt-6 text-sm italic text-gray-500">{b.note}</p>;
    if ("table" in b) return <Table key={i} {...b.table} />;
    if ("image" in b) return <Image key={i} {...b.image} alt={b.image.alt} unoptimized className="my-6 h-auto w-full rounded-lg border border-gray-100" />;
    if ("link" in b) {
      return (
        <p key={i} className="mb-3">
          <Link href={b.link.href} className="font-semibold text-brand-teal-800 underline underline-offset-4 hover:text-brand-teal-600">{b.link.label}</Link>
        </p>
      );
    }
    const List = b.ordered ? "ol" : "ul";
    return (
      <List key={i} className={`mb-3 space-y-2 pl-5 leading-relaxed text-gray-600 ${b.ordered ? "list-decimal" : "list-disc"}`}>
        {b.list.map((item, j) => <li key={j}>{rich(item)}</li>)}
      </List>
    );
  });
}
