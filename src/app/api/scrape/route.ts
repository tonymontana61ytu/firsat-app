import { NextResponse } from "next/server";
import { scrapeAll, getCachedData } from "@/lib/scrapers";

export async function POST() {
  try {
    const data = await scrapeAll();
    return NextResponse.json({
      success: true,
      totalProducts: data.products.length,
      results: data.results,
      lastUpdated: data.lastUpdated,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Scraping failed" },
      { status: 500 }
    );
  }
}

export async function GET() {
  const cached = getCachedData();
  if (!cached) {
    return NextResponse.json({ success: false, error: "Henüz veri çekilmemiş. POST /api/scrape ile tetikleyin." }, { status: 404 });
  }
  return NextResponse.json({
    success: true,
    totalProducts: cached.products.length,
    lastUpdated: cached.lastUpdated,
    results: cached.results,
    products: cached.products,
  });
}
