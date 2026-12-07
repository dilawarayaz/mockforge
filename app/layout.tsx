import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MockForge — Realistic Mock Data Generator",
  description:
    "Generate realistic fake data in one click — users, products, orders, blog posts and comments. Seedable, export as JSON, CSV, SQL or TypeScript. Free, no sign-up, 100% client-side.",
  keywords: [
    "mock data generator",
    "fake data generator",
    "dummy data",
    "json generator",
    "csv generator",
    "sql insert generator",
    "seed data",
    "test data generator",
  ],
  openGraph: {
    title: "MockForge — Realistic Mock Data Generator",
    description:
      "Realistic fake data for your next demo, test or prototype — JSON, CSV, SQL or TypeScript. Free, no sign-up, nothing uploaded.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-100 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
