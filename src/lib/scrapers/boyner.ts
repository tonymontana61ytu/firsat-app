import * as cheerio from "cheerio";
import { ScrapedProduct, ScrapeResult } from "./types";

const BOYNER_SALE_URL = "https://www.boyner.com.tr/indirimli-urunler";

export async function scrapeBoyner(): Promise<ScrapeResult> {
  try {
    const res = await fetch(BOYNER_SALE_URL, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "tr-TR,tr;q=0.9",
      },
    });

    if (!res.ok) {
      throw new Error(`Boyner ${res.status}: ${res.statusText}`);
    }

    const html = await res.text();
    const $ = cheerio.load(html);
    const products: ScrapedProduct[] = [];

    $(".product-item, .product-card, [class*='productCard']").each((i, el) => {
      if (i >= 10) return false;

      const name = $(el).find("[class*='product-name'], [class*='productName'], .product-title").text().trim();
      const brand = $(el).find("[class*='brand'], [class*='Brand']").text().trim() || "Boyner";
      const originalPriceText = $(el).find("[class*='old-price'], [class*='originalPrice'], .price-line-through").text().trim();
      const discountedPriceText = $(el).find("[class*='sale-price'], [class*='discountedPrice'], .price-current").text().trim();
      const image = $(el).find("img").attr("src") || $(el).find("img").attr("data-src") || "";
      const link = $(el).find("a").attr("href") || "";

      const originalPrice = parsePrice(originalPriceText);
      const discountedPrice = parsePrice(discountedPriceText);

      if (originalPrice && discountedPrice && originalPrice > discountedPrice) {
        const discountPercentage = Math.round(
          ((originalPrice - discountedPrice) / originalPrice) * 100
        );

        products.push({
          id: `boyner-${i}-${Date.now()}`,
          name: name || "Boyner Ürün",
          brand: "Boyner",
          category: guessCategory(name),
          originalPrice,
          discountedPrice,
          discountPercentage,
          image: image.startsWith("//") ? `https:${image}` : image,
          url: link.startsWith("http") ? link : `https://www.boyner.com.tr${link}`,
        });
      }
    });

    return {
      brand: "Boyner",
      products,
      scrapedAt: new Date().toISOString(),
    };
  } catch (error) {
    return {
      brand: "Boyner",
      products: [],
      scrapedAt: new Date().toISOString(),
      error: error instanceof Error ? error.message : "Bilinmeyen hata",
    };
  }
}

function parsePrice(text: string): number {
  const cleaned = text.replace(/[^\d,\.]/g, "").replace(",", ".");
  return Math.round(parseFloat(cleaned)) || 0;
}

function guessCategory(name: string): string {
  const text = name.toLowerCase();
  if (text.includes("ayakkab") || text.includes("sneaker") || text.includes("bot") || text.includes("sandalet"))
    return "Ayakkabı";
  if (text.includes("çanta") || text.includes("bag"))
    return "Çanta";
  if (text.includes("saat") || text.includes("kemer") || text.includes("gözlük"))
    return "Aksesuar";
  if (text.includes("spor") || text.includes("eşofman"))
    return "Spor";
  return "Giyim";
}
