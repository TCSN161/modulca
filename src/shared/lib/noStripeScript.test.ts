import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(n) && !/\.test\./.test(n) ? [p] : [];
  });

it("no page loads Stripe's script: it sets cookies before the visitor chooses", () => {
  const guilty = files("src").filter((f) => /from "@stripe\/(stripe|react-stripe)-js/.test(readFileSync(f, "utf8")));
  expect(guilty).toEqual([]);
});
