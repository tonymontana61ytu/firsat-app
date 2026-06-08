import { scrapeTrendyol } from "./trendyol";
import { scrapeHM } from "./hm";
import { scrapeBoyner } from "./boyner";
import { ScrapeResult, ScrapedProduct } from "./types";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";

export type { ScrapedProduct, ScrapeResult };

const CACHE_PATH = join(process.cwd(), "src", "data", "scrapedData.json");

export interface ScrapedData {
  products: ScrapedProduct[];
  lastUpdated: string;
  results: { brand: string; count: number; error?: string }[];
}

export async function scrapeAll(): Promise<ScrapedData> {
  const results: ScrapeResult[] = await Promise.allSettled([
    scrapeTrendyol(),
    scrapeHM(),
    scrapeBoyner(),
  ]).then((settled) =>
    settled.map((s) =>
      s.status === "fulfilled"
        ? s.value
        : { brand: "Unknown", products: [], scrapedAt: new Date().toISOString(), error: "Promise rejected" }
    )
  );

  const allProducts: ScrapedProduct[] = [];
  const summary: { brand: string; count: number; error?: string }[] = [];

  for (const result of results) {
    allProducts.push(...result.products);
    summary.push({
      brand: result.brand,
      count: result.products.length,
      error: result.error,
    });
  }

  const data: ScrapedData = {
    products: allProducts,
    lastUpdated: new Date().toISOString(),
    results: summary,
  };

  // Write cache
  writeFileSync(CACHE_PATH, JSON.stringify(data, null, 2), "utf-8");

  return data;
}

export function getCachedData(): ScrapedData | null {
  if (!existsSync(CACHE_PATH)) return null;
  try {
    const raw = readFileSync(CACHE_PATH, "utf-8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
