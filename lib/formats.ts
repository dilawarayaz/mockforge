// Output formatters for MockForge: JSON, CSV, SQL INSERT and TypeScript.
import type { Row } from "./mock";

function sqlValue(v: string | number | boolean | string[]): string {
  if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
  if (typeof v === "number") return String(v);
  if (Array.isArray(v)) return `'${v.join(", ").replace(/'/g, "''")}'`;
  return `'${v.replace(/'/g, "''")}'`;
}

function csvCell(v: string | number | boolean | string[]): string {
  const s = Array.isArray(v) ? v.join(", ") : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function tsValue(v: string | number | boolean | string[]): string {
  if (typeof v === "string") return JSON.stringify(v);
  if (typeof v === "boolean" || typeof v === "number") return String(v);
  return JSON.stringify(v);
}

export type FormatId = "json" | "csv" | "sql" | "ts";

export const FORMATS: { id: FormatId; label: string; ext: string; mime: string }[] = [
  { id: "json", label: "JSON", ext: "json", mime: "application/json" },
  { id: "csv", label: "CSV", ext: "csv", mime: "text/csv" },
  { id: "sql", label: "SQL INSERT", ext: "sql", mime: "text/plain" },
  { id: "ts", label: "TypeScript", ext: "ts", mime: "text/plain" },
];

export function formatRows(rows: Row[], format: FormatId, table: string, varName: string): string {
  if (rows.length === 0) return "";
  const keys = Object.keys(rows[0]);
  switch (format) {
    case "json":
      return JSON.stringify(rows, null, 2);
    case "csv": {
      const header = keys.join(",");
      const lines = rows.map((r) => keys.map((k) => csvCell(r[k])).join(","));
      return [header, ...lines].join("\n");
    }
    case "sql": {
      const cols = keys.map((k) => `"${k}"`).join(", ");
      return rows
        .map((r) => `INSERT INTO ${table} (${cols}) VALUES (${keys.map((k) => sqlValue(r[k])).join(", ")});`)
        .join("\n");
    }
    case "ts": {
      const items = rows.map((r) => {
        const inner = keys.map((k) => `  ${k}: ${tsValue(r[k])}`).join(",\n");
        return `{\n${inner}\n}`;
      });
      return `export const ${varName} = [\n${items.join(",\n")}\n];\n`;
    }
  }
}

export function prettyBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}
