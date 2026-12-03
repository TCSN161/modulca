// @vitest-environment node
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const SCRIPT = resolve(process.cwd(), "scripts/build-knowledge.mjs");
const tempDirs: string[] = [];

const FIXTURES: Record<string, string[]> = {
  "01-fundamentals/sample.md": [
    "---",
    "title: Sample article",
    "category: fundamentals",
    "tags: [a, b]",
    "sources:",
    '  - "Some source"',
    "proOnly: true",
    "---",
    "",
    "Body text.",
  ],
  "06-regulations/ro/_meta.yaml": [
    "name: Romania",
    "code: RO",
    "status: complete",
    "key_legislation:",
    "  - Legea 50/1991",
  ],
};

/** Run the build script on the fixtures and return the index without timestamps. */
function buildIndex(eol: "\n" | "\r\n"): string {
  const root = mkdtempSync(join(tmpdir(), "kb-build-"));
  tempDirs.push(root);
  const knowledge = join(root, "src", "knowledge");

  for (const [file, lines] of Object.entries(FIXTURES)) {
    const path = join(knowledge, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, lines.join(eol) + eol, "utf-8");
  }

  execFileSync(process.execPath, [SCRIPT], { cwd: root, stdio: "pipe" });
  return readFileSync(join(knowledge, "_index.ts"), "utf-8").replace(
    /\d{4}-\d{2}-\d{2}T[\d:.]+Z/g,
    "<timestamp>",
  );
}

describe("scripts/build-knowledge.mjs", () => {
  afterAll(() => {
    for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true });
  });

  it("builds the same index from CRLF inputs as from LF inputs", () => {
    const lf = buildIndex("\n");
    expect(lf).toContain('"title": "Sample article"');
    expect(lf).toContain('"Legea 50/1991"');
    expect(buildIndex("\r\n")).toBe(lf);
  });
});
