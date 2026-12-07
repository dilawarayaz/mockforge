"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DATASETS, datasetLabel, generateRows, tableName, type DatasetId, type Row } from "../lib/mock";
import { FORMATS, formatRows, prettyBytes, type FormatId } from "../lib/formats";

const PRESETS: { label: string; blurb: string; dataset: DatasetId; count: number; seed: string; format: FormatId }[] = [
  { label: "🛍️ E-commerce demo", blurb: "100 products for a shop demo", dataset: "products", count: 100, seed: "shop-demo", format: "json" },
  { label: "👥 SaaS users", blurb: "50 users for an admin dashboard", dataset: "users", count: 50, seed: "saas-users", format: "csv" },
  { label: "📝 Blog CMS", blurb: "25 posts with tags & read times", dataset: "posts", count: 25, seed: "blog-cms", format: "ts" },
  { label: "🧾 Orders + SQL", blurb: "40 orders as SQL INSERTs", dataset: "orders", count: 40, seed: "orders-sql", format: "sql" },
];

const STORAGE_KEY = "mockforge-settings-v1";

function randomSeed(): string {
  const words = ["alpha", "bravo", "comet", "delta", "ember", "falcon", "grove", "harbor", "ion", "jade", "kite", "lumen", "mist", "nova", "onyx", "pixel", "quill", "ridge", "solar", "tide"];
  return `${words[Math.floor(Math.random() * words.length)]}-${Math.floor(100 + Math.random() * 900)}`;
}

function cellText(v: string | number | boolean | string[]): string {
  if (Array.isArray(v)) return v.join(", ");
  if (typeof v === "boolean") return v ? "Yes" : "No";
  return String(v);
}

export default function Home() {
  const [dataset, setDataset] = useState<DatasetId>("users");
  const [count, setCount] = useState(25);
  const [seed, setSeed] = useState("mockforge-1");
  const [format, setFormat] = useState<FormatId>("json");
  const [selected, setSelected] = useState<Record<DatasetId, string[]>>(() => {
    const init = {} as Record<DatasetId, string[]>;
    for (const d of DATASETS) init[d.id] = d.fields.filter((f) => f.defaultOn).map((f) => f.key);
    return init;
  });
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const outputRef = useRef<HTMLPreElement>(null);

  // Restore last settings
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const s = JSON.parse(raw);
      if (s.dataset) setDataset(s.dataset);
      if (typeof s.count === "number") setCount(Math.min(500, Math.max(1, s.count)));
      if (s.seed) setSeed(s.seed);
      if (s.format) setFormat(s.format);
      if (s.selected) setSelected(s.selected);
    } catch {
      /* ignore corrupt storage */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ dataset, count, seed, format, selected }));
    } catch {
      /* storage unavailable */
    }
  }, [dataset, count, seed, format, selected]);

  const def = DATASETS.find((d) => d.id === dataset)!;
  const fields = selected[dataset];

  const rows = useMemo(() => {
    if (fields.length === 0) return [];
    return generateRows(dataset, count, fields, seed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataset, count, fields.join(","), seed]);

  const output = useMemo(() => {
    if (rows.length === 0) return "";
    const varName = `${dataset}Data`;
    return formatRows(rows, format, tableName(dataset), varName);
  }, [rows, format, dataset]);

  const fmtMeta = FORMATS.find((f) => f.id === format)!;
  const fileName = `mockforge-${dataset}.${fmtMeta.ext}`;

  function toggleField(key: string) {
    setSelected((prev) => {
      const cur = prev[dataset];
      const next = cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key];
      // keep at least one field on
      if (next.length === 0) return prev;
      // preserve the dataset's field order
      const ordered = def.fields.map((f) => f.key).filter((k) => next.includes(k));
      return { ...prev, [dataset]: ordered };
    });
  }

  function applyPreset(p: (typeof PRESETS)[number]) {
    setDataset(p.dataset);
    setCount(p.count);
    setSeed(p.seed);
    setFormat(p.format);
  }

  async function copyOutput() {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      outputRef.current?.focus();
      document.execCommand("selectAll");
    }
  }

  function download() {
    const blob = new Blob([output], { type: `${fmtMeta.mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  }

  const previewRows = rows.slice(0, 5);
  const keys = rows.length > 0 ? Object.keys(rows[0]) : [];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header */}
      <header className="text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-600">MockForge</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Realistic mock data, in one click
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-600">
          Stop hand-writing fake users and lorem ipsum. Generate believable users, products,
          orders, blog posts or comments — then export as JSON, CSV, SQL or TypeScript.
          Seedable, so the same seed always gives the same data.
        </p>
        <p className="mt-2 text-xs font-medium text-slate-500">
          Free · No sign-up · 100% client-side — your data never leaves your browser
        </p>
      </header>

      {/* Presets */}
      <section className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => applyPreset(p)}
            className="rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-indigo-400 hover:shadow-md"
          >
            <span className="text-sm font-bold text-slate-900">{p.label}</span>
            <span className="mt-1 block text-xs text-slate-500">{p.blurb}</span>
          </button>
        ))}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Controls */}
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-4 lg:self-start">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">1 · Dataset</h2>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {DATASETS.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setDataset(d.id)}
                  className={`rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                    dataset === d.id
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">{def.blurb}</p>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              2 · Rows: <span className="text-indigo-600">{count}</span>
            </h2>
            <input
              type="range"
              min={1}
              max={500}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="mt-3 w-full accent-indigo-600"
              aria-label="Number of rows"
            />
            <div className="flex justify-between text-xs text-slate-400">
              <span>1</span>
              <span>500 max</span>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">3 · Seed</h2>
            <div className="mt-2 flex gap-2">
              <input
                value={seed}
                onChange={(e) => setSeed(e.target.value || "seed")}
                className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                aria-label="Seed"
              />
              <button
                onClick={() => setSeed(randomSeed())}
                className="shrink-0 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                title="Random seed"
              >
                🎲 New
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Same seed + same settings = same data, every time. Great for repeatable tests.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">4 · Fields</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {def.fields.map((f) => {
                const on = fields.includes(f.key);
                return (
                  <button
                    key={f.key}
                    onClick={() => toggleField(f.key)}
                    aria-pressed={on}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                      on
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 bg-white text-slate-400 line-through"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">5 · Format</h2>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {FORMATS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFormat(f.id)}
                  className={`rounded-lg border px-2 py-2 text-xs font-bold transition ${
                    format === f.id
                      ? "border-indigo-600 bg-indigo-600 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Output */}
        <section className="min-w-0 space-y-5">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
              <p className="text-2xl font-extrabold text-indigo-600">{rows.length}</p>
              <p className="text-xs font-medium text-slate-500">rows generated</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
              <p className="text-2xl font-extrabold text-indigo-600">{keys.length}</p>
              <p className="text-xs font-medium text-slate-500">columns</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
              <p className="text-2xl font-extrabold text-indigo-600">{prettyBytes(new Blob([output]).size)}</p>
              <p className="text-xs font-medium text-slate-500">output size</p>
            </div>
          </div>

          {/* Preview table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h2 className="text-sm font-bold text-slate-800">Preview — first 5 {datasetLabel(dataset).toLowerCase()}</h2>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">live</span>
            </div>
            {previewRows.length === 0 ? (
              <p className="p-4 text-sm text-slate-500">Select at least one field to preview data.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500">
                      {keys.map((k) => (
                        <th key={k} className="whitespace-nowrap px-3 py-2 font-bold uppercase tracking-wide">
                          {k}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewRows.map((r, i) => (
                      <tr key={i} className="border-t border-slate-100 text-slate-700">
                        {keys.map((k) => (
                          <td key={k} className="max-w-[220px] truncate whitespace-nowrap px-3 py-2" title={cellText(r[k])}>
                            {cellText(r[k])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Output box */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
              <h2 className="text-sm font-bold text-slate-800">
                {fmtMeta.label} output · <span className="font-mono text-xs text-slate-500">{fileName}</span>
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={copyOutput}
                  disabled={output.length === 0}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-40"
                >
                  {copied ? "✓ Copied!" : "📋 Copy"}
                </button>
                <button
                  onClick={download}
                  disabled={output.length === 0}
                  className="rounded-lg border border-indigo-600 px-4 py-2 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50 disabled:opacity-40"
                >
                  {downloaded ? "✓ Saved!" : "⬇ Download"}
                </button>
              </div>
            </div>
            <pre ref={outputRef} tabIndex={0} className="output max-h-[420px] bg-slate-950 p-4 text-slate-100">
              {output || "Select at least one field to generate data."}
            </pre>
          </div>

          {/* How it works */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-bold text-slate-800">How developers use MockForge</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
              <li><strong>Seed your database</strong> — export SQL INSERTs and paste them into Postgres, MySQL or SQLite.</li>
              <li><strong>Prototype UIs fast</strong> — copy JSON straight into your component and design with real-looking rows, not lorem ipsum.</li>
              <li><strong>Write repeatable tests</strong> — the same seed always produces the same dataset, so flaky fixtures disappear.</li>
              <li><strong>Demo without real data</strong> — fill dashboards, tables and charts with believable data that never leaks anyone&apos;s privacy.</li>
            </ul>
          </div>
        </section>
      </div>

      <footer className="mt-10 border-t border-slate-200 pt-4 text-center text-xs text-slate-400">
        MockForge — built with Next.js, TypeScript &amp; Tailwind CSS · All data is generated locally in your browser.
      </footer>
    </main>
  );
}
