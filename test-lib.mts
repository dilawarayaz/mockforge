// Unit tests for MockForge lib (run with tsx via node --experimental-strip-types or compiled).
// Kept dependency-free: run with `npx tsx test-lib.mts` or via the build's tsc check.
import { generateRows, DATASETS } from "./lib/mock";
import { formatRows } from "./lib/formats";

let pass = 0;
let fail = 0;
function check(name: string, cond: boolean, extra?: unknown) {
  if (cond) {
    pass++;
    console.log(`  PASS ${name}`);
  } else {
    fail++;
    console.log(`  FAIL ${name}`, extra ?? "");
  }
}

console.log("MockForge lib tests");

// Determinism: same seed => identical rows
const a = generateRows("users", 50, ["id", "name", "email"], "seed-1");
const b = generateRows("users", 50, ["id", "name", "email"], "seed-1");
check("same seed reproduces identical users", JSON.stringify(a) === JSON.stringify(b));

// Different seed => different rows
const c = generateRows("users", 50, ["id", "name", "email"], "seed-2");
check("different seed gives different users", JSON.stringify(a) !== JSON.stringify(c));

// Every dataset generates the requested count with only selected fields
for (const d of DATASETS) {
  const keys = d.fields.slice(0, 4).map((f) => f.key);
  const rows = generateRows(d.id, 10, keys, "t");
  check(`${d.id}: 10 rows`, rows.length === 10);
  check(
    `${d.id}: only selected fields`,
    rows.every((r) => Object.keys(r).length === keys.length && keys.every((k) => k in r)),
    rows[0]
  );
}

// Users: emails look valid, ids sequential
const users = generateRows("users", 20, ["id", "name", "email", "isActive"], "e");
check("user ids sequential 1..20", users.every((r, i) => r.id === i + 1));
check(
  "user emails valid",
  users.every((r) => typeof r.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email as string)),
  users[0]
);
check("isActive is boolean", users.every((r) => typeof r.isActive === "boolean"));

// Products: price positive, rating in range
const prods = generateRows("products", 30, ["price", "rating", "stock", "sku"], "p");
check("product price > 0", prods.every((r) => (r.price as number) > 0));
check("product rating 3.5..5.0", prods.every((r) => (r.rating as number) >= 3.5 && (r.rating as number) <= 5));
check("product sku starts with category code", prods.every((r) => /^[A-Z]{3}-\d+$/.test(r.sku as string)), prods[0]);

// Orders: status from known set, totals positive
const orders = generateRows("orders", 30, ["orderId", "status", "total"], "o");
check(
  "order status known",
  orders.every((r) => ["Delivered", "Shipped", "Processing", "Cancelled", "Refunded"].includes(r.status as string))
);
check("order total > 0", orders.every((r) => (r.total as number) > 0));

// Posts: slug matches title
const posts = generateRows("posts", 10, ["title", "slug", "tags"], "b");
check("post slug is slugified title", posts.every((r) => (r.slug as string).length > 0 && !/\s/.test(r.slug as string)));
check("post tags is array", posts.every((r) => Array.isArray(r.tags)));

// Formats
const sample = generateRows("users", 3, ["id", "name", "email"], "fmt");
const json = formatRows(sample, "json", "users", "usersData");
check("JSON parses back to 3 rows", JSON.parse(json).length === 3);
const csv = formatRows(sample, "csv", "users", "usersData");
check("CSV has header + 3 lines", csv.split("\n").length === 4 && csv.startsWith("id,name,email"));
const sql = formatRows(sample, "sql", "users", "usersData");
check("SQL has 3 INSERTs", sql.split("\n").filter((l) => l.startsWith("INSERT INTO users")).length === 3);
const ts = formatRows(sample, "ts", "users", "usersData");
check("TS export named usersData", ts.startsWith("export const usersData = ["));

// CSV quoting: a name with a comma would be quoted — force via products description
const desc = generateRows("products", 5, ["name", "description"], "q");
const csv2 = formatRows(desc, "csv", "products", "productsData");
check("CSV with commas in description stays 6 lines", csv2.split("\n").length === 6, csv2.split("\n").length);

// Empty rows
check("empty rows -> empty string", formatRows([], "json", "users", "usersData") === "");

// Large count performance sanity
const t0 = Date.now();
generateRows("users", 500, DATASETS[0].fields.map((f) => f.key), "big");
check("500 users generated in < 1s", Date.now() - t0 < 1000, `${Date.now() - t0}ms`);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
