# MockForge — Realistic Mock Data Generator

Generate realistic fake data in one click — users, products, orders, blog posts and comments — then export as JSON, CSV, SQL INSERTs or TypeScript. Free, no sign-up, 100% client-side.

**Live demo:** https://mockforge-dilawars-projects-825d5766.vercel.app/

## What it does

- **5 datasets** — Users, Products, Orders, Blog posts, Comments, each with realistic, believable values (real names, companies, cities, product names, prices, ratings…).
- **1–500 rows** — slider-controlled row count, generated instantly in the browser.
- **Seedable** — the same seed + settings always produce the exact same dataset, so tests and demos are repeatable.
- **Pick your fields** — toggle any field on/off per dataset; the preview table and export update live.
- **4 export formats** — JSON, CSV, SQL INSERT statements, and a TypeScript `export const` array. Copy to clipboard or download as a file.
- **Live preview** — a table shows the first 5 rows, plus row/column/output-size stats.
- **One-click presets** — E-commerce demo, SaaS users, Blog CMS, Orders + SQL.
- **Settings remembered** — your dataset, count, seed, fields and format are saved in localStorage.
- **Private by design** — everything runs in the browser; no data is ever uploaded.

## How developers use it

- **Seed a database** — export SQL INSERTs and paste them into Postgres, MySQL or SQLite.
- **Prototype UIs fast** — copy JSON straight into a component and design with real-looking rows instead of lorem ipsum.
- **Write repeatable tests** — the same seed always gives the same dataset, so flaky fixtures disappear.
- **Demo without real data** — fill dashboards, tables and charts with believable data that never leaks anyone's privacy.

## Tech stack

- **Next.js 14** (App Router) + **React 18**
- **TypeScript**
- **Tailwind CSS**
- Fully client-side — no API keys, no backend, no database

## Run it locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

## Tests

The data engine (`lib/mock.ts`) and formatters (`lib/formats.ts`) are unit-tested — determinism, field selection, email/SKU/slug validity, CSV quoting, and all four export formats:

```bash
npx tsx test-lib.mts
# 29 passed, 0 failed
```

## Project structure

```
app/
  layout.tsx      # metadata + page shell
  page.tsx        # the whole tool UI
  globals.css     # Tailwind + output styling
lib/
  mock.ts         # seeded PRNG + dataset generators
  formats.ts      # JSON / CSV / SQL / TypeScript exporters
test-lib.mts      # unit tests for the data engine
```

## License

MIT — use it however you like.
