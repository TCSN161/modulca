/**
 * 4.10 — tiny in-memory stand-in for the supabase-js query builder used by
 * store.ts / issue.ts (insert / upsert / update / select / eq / single /
 * maybeSingle). Unique keys raise 23505 like Postgres. Tests only.
 */
type Row = Record<string, unknown>;

export function fakeSb(tables: Record<string, Row[]>, unique: Record<string, string[]> = {}) {
  let seq = 0;
  const from = (name: string) => {
    tables[name] ??= [];
    const rows = tables[name];
    const filters: [string, unknown][] = [];
    let op: "select" | "insert" | "update" | "upsert" = "select";
    let payload: Row | null = null;
    const match = () => rows.filter((r) => filters.every(([k, v]) => r[k] === v));
    const run = (): { data: Row[] | null; error: { code: string; message?: string } | null } => {
      if (op === "insert" || op === "upsert") {
        const row: Row = { id: `row${++seq}`, ...payload };
        for (const col of unique[name] ?? []) {
          const clash = rows.find((r) => r[col] !== undefined && r[col] === row[col]);
          if (clash) {
            if (op === "upsert") { Object.assign(clash, payload); return { data: [{ ...clash }], error: null }; }
            return { data: null, error: { code: "23505", message: `duplicate ${col}` } };
          }
        }
        rows.push(row);
        return { data: [{ ...row }], error: null };
      }
      const hit = match();
      if (op === "update" && payload) for (const r of hit) Object.assign(r, payload);
      return { data: hit.map((r) => ({ ...r })), error: null };
    };
    const q = {
      insert(p: Row) { op = "insert"; payload = p; return q; },
      upsert(p: Row) { op = "upsert"; payload = p; return q; },
      update(p: Row) { op = "update"; payload = p; return q; },
      select() { return q; },
      eq(k: string, v: unknown) { filters.push([k, v]); return q; },
      single() { const r = run(); return Promise.resolve({ data: r.data?.[0] ?? null, error: r.error }); },
      maybeSingle() { const r = run(); return Promise.resolve({ data: r.data?.[0] ?? null, error: r.error }); },
      then(res: (v: unknown) => unknown, rej?: (e: unknown) => unknown) { return Promise.resolve(run()).then(res, rej); },
    };
    return q;
  };
  return { from, tables };
}
