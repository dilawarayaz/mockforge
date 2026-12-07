// MockForge data engine — seeded, deterministic, fully client-side.
// Every generator takes a seed string so the same seed + settings
// always reproduce the exact same dataset (great for tests & demos).

export type DatasetId = "users" | "products" | "orders" | "posts" | "comments";

export interface DatasetDef {
  id: DatasetId;
  label: string;
  blurb: string;
  fields: { key: string; label: string; defaultOn: boolean }[];
}

export const DATASETS: DatasetDef[] = [
  {
    id: "users",
    label: "Users",
    blurb: "People with names, emails, jobs and locations — perfect for user tables and auth demos.",
    fields: [
      { key: "id", label: "ID", defaultOn: true },
      { key: "name", label: "Full name", defaultOn: true },
      { key: "username", label: "Username", defaultOn: true },
      { key: "email", label: "Email", defaultOn: true },
      { key: "phone", label: "Phone", defaultOn: false },
      { key: "jobTitle", label: "Job title", defaultOn: true },
      { key: "company", label: "Company", defaultOn: true },
      { key: "city", label: "City", defaultOn: true },
      { key: "country", label: "Country", defaultOn: true },
      { key: "signupDate", label: "Signup date", defaultOn: true },
      { key: "isActive", label: "Active?", defaultOn: true },
      { key: "role", label: "Role", defaultOn: false },
    ],
  },
  {
    id: "products",
    label: "Products",
    blurb: "Shop catalogue rows with realistic names, prices, stock and ratings.",
    fields: [
      { key: "id", label: "ID", defaultOn: true },
      { key: "name", label: "Product name", defaultOn: true },
      { key: "category", label: "Category", defaultOn: true },
      { key: "price", label: "Price", defaultOn: true },
      { key: "currency", label: "Currency", defaultOn: false },
      { key: "stock", label: "Stock", defaultOn: true },
      { key: "rating", label: "Rating", defaultOn: true },
      { key: "reviews", label: "Reviews", defaultOn: false },
      { key: "sku", label: "SKU", defaultOn: true },
      { key: "inStock", label: "In stock?", defaultOn: false },
      { key: "description", label: "Description", defaultOn: true },
    ],
  },
  {
    id: "orders",
    label: "Orders",
    blurb: "E-commerce orders with customer, items, totals and fulfilment status.",
    fields: [
      { key: "orderId", label: "Order ID", defaultOn: true },
      { key: "customer", label: "Customer", defaultOn: true },
      { key: "email", label: "Email", defaultOn: true },
      { key: "items", label: "Items", defaultOn: true },
      { key: "total", label: "Total", defaultOn: true },
      { key: "currency", label: "Currency", defaultOn: false },
      { key: "status", label: "Status", defaultOn: true },
      { key: "paymentMethod", label: "Payment", defaultOn: true },
      { key: "orderDate", label: "Order date", defaultOn: true },
      { key: "country", label: "Country", defaultOn: false },
    ],
  },
  {
    id: "posts",
    label: "Blog posts",
    blurb: "Articles with titles, slugs, excerpts, tags and read times.",
    fields: [
      { key: "id", label: "ID", defaultOn: true },
      { key: "title", label: "Title", defaultOn: true },
      { key: "slug", label: "Slug", defaultOn: true },
      { key: "author", label: "Author", defaultOn: true },
      { key: "excerpt", label: "Excerpt", defaultOn: true },
      { key: "tags", label: "Tags", defaultOn: true },
      { key: "publishedAt", label: "Published", defaultOn: true },
      { key: "readMinutes", label: "Read time", defaultOn: true },
      { key: "views", label: "Views", defaultOn: false },
      { key: "likes", label: "Likes", defaultOn: false },
    ],
  },
  {
    id: "comments",
    label: "Comments",
    blurb: "Discussion comments with authors, bodies and like counts.",
    fields: [
      { key: "id", label: "ID", defaultOn: true },
      { key: "postId", label: "Post ID", defaultOn: true },
      { key: "author", label: "Author", defaultOn: true },
      { key: "email", label: "Email", defaultOn: false },
      { key: "body", label: "Comment", defaultOn: true },
      { key: "likes", label: "Likes", defaultOn: true },
      { key: "createdAt", label: "Posted", defaultOn: true },
    ],
  },
];

// ---------------- seeded PRNG ----------------

function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Rng {
  private next: () => number;
  constructor(seed: string) {
    this.next = mulberry32(hashSeed(seed));
  }
  float(): number {
    return this.next();
  }
  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }
  pick<T>(arr: readonly T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }
  chance(p: number): boolean {
    return this.next() < p;
  }
  /** Weighted pick: entries [value, weight]. */
  weighted<T>(entries: readonly (readonly [T, number])[]): T {
    const total = entries.reduce((s, [, w]) => s + w, 0);
    let r = this.next() * total;
    for (const [v, w] of entries) {
      r -= w;
      if (r <= 0) return v;
    }
    return entries[entries.length - 1][0];
  }
}

// ---------------- vocab ----------------

const FIRST = [
  "Ava", "Liam", "Maya", "Noah", "Zoe", "Ethan", "Luna", "Lucas", "Mia", "Owen",
  "Amara", "Felix", "Ivy", "Hugo", "Nora", "Kai", "Elena", "Omar", "Sofia", "Arjun",
  "Priya", "Diego", "Hana", "Yusuf", "Clara", "Mateo", "Aisha", "Leo", "Freya", "Ravi",
  "Ines", "Tariq", "Emma", "Jonas", "Layla", "Marcus", "Nina", "Oscar", "Tara", "Kenji",
  "Rosa", "Viktor", "Anya", "Sam", "Dalia", "Ruben", "Ella", "Ibrahim", "Greta", "Noor",
] as const;

const LAST = [
  "Smith", "Garcia", "Kim", "Patel", "Novak", "Silva", "Ahmed", "Müller", "Rossi", "Tanaka",
  "Okafor", "Larsen", "Costa", "Haddad", "Kowalski", "Dubois", "Singh", "Bergström", "Ali", "Moreau",
  "Ivanov", "Fernandez", "Nguyen", "Hassan", "Petrov", "Aliyev", "Santos", "Weber", "Kaur", "Lindqvist",
  "Mensah", "O'Brien", "Khan", "Fischer", "Yilmaz", "Reyes", "Nakamura", "Ali", "Costa", "Vargas",
] as const;

const JOBS = [
  "Frontend Developer", "Product Designer", "Data Analyst", "Marketing Manager",
  "Backend Engineer", "Customer Support Lead", "DevOps Engineer", "Content Writer",
  "Sales Representative", "QA Engineer", "Project Manager", "UX Researcher",
  "Mobile Developer", "Finance Analyst", "HR Specialist", "Technical Writer",
] as const;

const COMPANIES = [
  "Northwind Labs", "PixelForge", "Cloudhaven", "Brightline", "DataNest", "Loopwork",
  "Vertex Studio", "Moonshot AI", "Greenfield Co", "Swiftlane", "Orbitly", "Kernel & Co",
  "Bluepeak", "NovaByte", "Fieldnotes", "Quantum Leap",
] as const;

const CITIES: readonly (readonly [string, string])[] = [
  ["New York", "United States"], ["London", "United Kingdom"], ["Berlin", "Germany"],
  ["Tokyo", "Japan"], ["Toronto", "Canada"], ["Sydney", "Australia"],
  ["Lahore", "Pakistan"], ["Karachi", "Pakistan"], ["Dubai", "UAE"],
  ["Paris", "France"], ["Amsterdam", "Netherlands"], ["Singapore", "Singapore"],
  ["Mumbai", "India"], ["São Paulo", "Brazil"], ["Stockholm", "Sweden"], ["Cairo", "Egypt"],
] as const;

const ROLES = ["admin", "editor", "viewer", "member"] as const;

const PRODUCT_WORDS: Record<string, readonly string[]> = {
  Electronics: ["Wireless Headphones", "Smart Watch", "Bluetooth Speaker", "USB-C Hub", "Mechanical Keyboard", "4K Webcam", "Portable SSD", "Noise-Cancelling Earbuds"],
  Home: ["Ceramic Vase", "Linen Throw Pillow", "LED Desk Lamp", "Bamboo Cutting Board", "Scented Candle Set", "Wall Clock", "Storage Basket", "Coffee Mug Set"],
  Clothing: ["Organic Cotton T-Shirt", "Denim Jacket", "Wool Scarf", "Running Shoes", "Linen Shirt", "Canvas Backpack", "Knit Beanie", "Chino Trousers"],
  Sports: ["Yoga Mat", "Resistance Bands", "Insulated Water Bottle", "Gym Duffel Bag", "Jump Rope", "Foam Roller", "Trail Running Shoes", "Cycling Gloves"],
  Books: ["The Art of Focus", "Designing Interfaces", "A Field Guide to Birds", "Modern JavaScript", "Cooking for Beginners", "The Silent City", "History of Flight", "Poems at Dawn"],
  Beauty: ["Vitamin C Serum", "Matte Lipstick", "Hydrating Face Cream", "Shampoo Bar", "Sunscreen SPF 50", "Handmade Soap Set", "Nail Polish Kit", "Facial Roller"],
};

const PRODUCT_ADJ = ["Pro", "Lite", "Max", "Eco", "Classic", "Ultra", "Mini", "Deluxe", "Prime", "Studio"] as const;

const POST_TITLES = [
  "10 Things I Wish I Knew Before Learning React",
  "How to Design a Landing Page That Converts",
  "The Beginner's Guide to TypeScript",
  "Why Your Morning Routine Is Failing (And How to Fix It)",
  "CSS Grid vs Flexbox: When to Use Each",
  "A Practical Guide to Remote Work",
  "Understanding Async JavaScript in 15 Minutes",
  "The Small Habits That Compound Into Big Results",
  "How We Cut Our Bundle Size by 60%",
  "An Honest Review of Mechanical Keyboards",
  "Getting Started with Supabase and Next.js",
  "The Art of Writing Clean Code",
  "What Nobody Tells You About Freelancing",
  "Building Accessible Forms: A Checklist",
  "My Favourite Productivity Tools in 2026",
  "Debugging Like a Detective",
  "How to Price Your First SaaS Product",
  "The Future of Web Development",
  "A Walking Tour of Lisbon's Best Cafés",
  "Why I Switched to a Standing Desk",
] as const;

const POST_TAGS = [
  "javascript", "react", "design", "productivity", "css", "career",
  "typescript", "nextjs", "remote-work", "tutorial", "webdev", "lifestyle",
] as const;

const COMMENT_BODIES = [
  "This is exactly what I needed — thank you for writing it so clearly!",
  "Great article. The second point really changed how I think about this.",
  "I tried this yesterday and it worked perfectly. Bookmarking for later.",
  "Interesting take. I disagree with point 3 though — here's why…",
  "Could you do a follow-up on the advanced version of this?",
  "Finally, someone explains this without the jargon. Subscribed!",
  "This saved me hours of debugging. You are a lifesaver.",
  "Solid advice, but I would add: always test on a real device first.",
  "I shared this with my whole team. We are adopting it this week.",
  "Short, practical and to the point. More posts like this, please!",
] as const;

const PAYMENTS = ["Card", "PayPal", "Bank transfer", "Cash on delivery", "Apple Pay"] as const;
const ORDER_STATUS = [
  ["Delivered", 5], ["Shipped", 3], ["Processing", 2], ["Cancelled", 1], ["Refunded", 1],
] as const;

// ---------------- helpers ----------------

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

function randomDate(rng: Rng, startYear: number, endYear: number): string {
  const start = new Date(startYear, 0, 1).getTime();
  const end = new Date(endYear, 11, 31).getTime();
  const d = new Date(start + rng.float() * (end - start));
  return d.toISOString().slice(0, 10);
}

function emailFor(first: string, last: string, rng: Rng): string {
  const domains = ["gmail.com", "outlook.com", "yahoo.com", "proton.me", "icloud.com", "example.com"];
  const style = rng.int(1, 3);
  const f = first.toLowerCase().replace(/[^a-z]/g, "");
  const l = last.toLowerCase().replace(/[^a-z]/g, "");
  if (style === 1) return `${f}.${l}@${rng.pick(domains)}`;
  if (style === 2) return `${f}${l}${rng.int(2, 99)}@${rng.pick(domains)}`;
  return `${f[0]}${l}@${rng.pick(domains)}`;
}

// ---------------- generators ----------------

export type Row = Record<string, string | number | boolean | string[]>;

function genUser(rng: Rng, i: number, fields: Set<string>): Row {
  const first = rng.pick(FIRST);
  const last = rng.pick(LAST);
  const [city, country] = rng.pick(CITIES);
  const row: Row = {};
  if (fields.has("id")) row.id = i + 1;
  if (fields.has("name")) row.name = `${first} ${last}`;
  if (fields.has("username")) row.username = `${first.toLowerCase()}${last.toLowerCase().replace(/[^a-z]/g, "")}${rng.int(1, 99)}`;
  if (fields.has("email")) row.email = emailFor(first, last, rng);
  if (fields.has("phone")) row.phone = `+${rng.int(1, 99)} ${rng.int(100, 999)} ${rng.int(100, 999)} ${rng.int(1000, 9999)}`;
  if (fields.has("jobTitle")) row.jobTitle = rng.pick(JOBS);
  if (fields.has("company")) row.company = rng.pick(COMPANIES);
  if (fields.has("city")) row.city = city;
  if (fields.has("country")) row.country = country;
  if (fields.has("signupDate")) row.signupDate = randomDate(rng, 2022, 2026);
  if (fields.has("isActive")) row.isActive = rng.chance(0.82);
  if (fields.has("role")) row.role = rng.weighted([["member", 6], ["editor", 2], ["viewer", 2], ["admin", 1]] as const);
  return row;
}

function genProduct(rng: Rng, i: number, fields: Set<string>): Row {
  const category = rng.pick(Object.keys(PRODUCT_WORDS));
  const base = rng.pick(PRODUCT_WORDS[category]);
  const name = rng.chance(0.5) ? `${base} ${rng.pick(PRODUCT_ADJ)}` : base;
  const price = Math.round((rng.float() * 180 + 4.99) * 100) / 100;
  const row: Row = {};
  if (fields.has("id")) row.id = i + 1;
  if (fields.has("name")) row.name = name;
  if (fields.has("category")) row.category = category;
  if (fields.has("price")) row.price = price;
  if (fields.has("currency")) row.currency = rng.pick(["USD", "USD", "USD", "EUR", "GBP"]);
  if (fields.has("stock")) row.stock = rng.int(0, 240);
  if (fields.has("rating")) row.rating = Math.round((rng.float() * 1.5 + 3.5) * 10) / 10;
  if (fields.has("reviews")) row.reviews = rng.int(0, 2400);
  if (fields.has("sku")) row.sku = `${category.slice(0, 3).toUpperCase()}-${String(1000 + i)}`;
  if (fields.has("inStock")) row.inStock = rng.chance(0.88);
  if (fields.has("description"))
    row.description = `A ${rng.pick(["premium", "durable", "lightweight", "handcrafted", "modern"])} ${base.toLowerCase()} for everyday use. ${rng.pick(["Ships in 24 hours.", "Free returns within 30 days.", "Backed by a 2-year warranty.", "Loved by 10,000+ customers."])}`;
  return row;
}

function genOrder(rng: Rng, i: number, fields: Set<string>): Row {
  const first = rng.pick(FIRST);
  const last = rng.pick(LAST);
  const items = rng.int(1, 5);
  const total = Math.round((rng.float() * 320 + 9.99) * 100) / 100;
  const row: Row = {};
  if (fields.has("orderId")) row.orderId = `ORD-${10000 + i}`;
  if (fields.has("customer")) row.customer = `${first} ${last}`;
  if (fields.has("email")) row.email = emailFor(first, last, rng);
  if (fields.has("items")) row.items = items;
  if (fields.has("total")) row.total = total;
  if (fields.has("currency")) row.currency = rng.pick(["USD", "USD", "USD", "EUR", "GBP"]);
  if (fields.has("status")) row.status = rng.weighted(ORDER_STATUS as unknown as readonly (readonly [string, number])[]);
  if (fields.has("paymentMethod")) row.paymentMethod = rng.pick(PAYMENTS);
  if (fields.has("orderDate")) row.orderDate = randomDate(rng, 2025, 2026);
  if (fields.has("country")) row.country = rng.pick(CITIES)[1];
  return row;
}

function genPost(rng: Rng, i: number, fields: Set<string>): Row {
  const title = rng.pick(POST_TITLES);
  const author = `${rng.pick(FIRST)} ${rng.pick(LAST)}`;
  const tags = Array.from({ length: rng.int(1, 3) }, () => rng.pick(POST_TAGS));
  const row: Row = {};
  if (fields.has("id")) row.id = i + 1;
  if (fields.has("title")) row.title = title;
  if (fields.has("slug")) row.slug = slugify(title);
  if (fields.has("author")) row.author = author;
  if (fields.has("excerpt"))
    row.excerpt = rng.pick([
      "A practical, no-fluff walkthrough with examples you can use today.",
      "Everything I learned the hard way, distilled into one short read.",
      "If you have ever felt stuck on this, this guide is for you.",
      "Small changes, big difference — here's the full breakdown.",
    ]);
  if (fields.has("tags")) row.tags = [...new Set(tags)];
  if (fields.has("publishedAt")) row.publishedAt = randomDate(rng, 2024, 2026);
  if (fields.has("readMinutes")) row.readMinutes = rng.int(3, 14);
  if (fields.has("views")) row.views = rng.int(120, 48000);
  if (fields.has("likes")) row.likes = rng.int(4, 1200);
  return row;
}

function genComment(rng: Rng, i: number, fields: Set<string>): Row {
  const author = `${rng.pick(FIRST)} ${rng.pick(LAST)}`;
  const row: Row = {};
  if (fields.has("id")) row.id = i + 1;
  if (fields.has("postId")) row.postId = rng.int(1, 25);
  if (fields.has("author")) row.author = author;
  if (fields.has("email")) row.email = emailFor(author.split(" ")[0], author.split(" ")[1] ?? "x", rng);
  if (fields.has("body")) row.body = rng.pick(COMMENT_BODIES);
  if (fields.has("likes")) row.likes = rng.int(0, 240);
  if (fields.has("createdAt")) row.createdAt = randomDate(rng, 2025, 2026);
  return row;
}

const GENERATORS: Record<DatasetId, (rng: Rng, i: number, fields: Set<string>) => Row> = {
  users: genUser,
  products: genProduct,
  orders: genOrder,
  posts: genPost,
  comments: genComment,
};

export function generateRows(dataset: DatasetId, count: number, fieldKeys: string[], seed: string): Row[] {
  const rng = new Rng(`${dataset}:${seed}`);
  const fields = new Set(fieldKeys);
  const gen = GENERATORS[dataset];
  const rows: Row[] = [];
  for (let i = 0; i < count; i++) rows.push(gen(rng, i, fields));
  return rows;
}

export function datasetLabel(id: DatasetId): string {
  return DATASETS.find((d) => d.id === id)?.label ?? id;
}

export function tableName(id: DatasetId): string {
  return id; // users, products, orders, posts, comments
}
