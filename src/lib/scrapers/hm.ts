import * as cheerio from "cheerio";
import { ScrapedProduct, ScrapeResult } from "./types";

const HM_SALE_URL = "https://www2.hm.com/tr_tr/sale/shopbyproductladies/view-all/_jcr_content/main/productlisting_b498.display.json?sort=stock&image-size=small&image=model&offset=0&page-size=20";

export async function scrapeHM(): Promise<ScrapeResult> {
  try {
    const res = await fetch(HM_SALE_URL, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "application/json, text/html, */*",
        "Accept-Language": "tr-TR,tr;q=0.9",
      },
    });

    if (!res.ok) {
      // Fallback: try HTML scraping
      return await scrapeHMFromHTML();
    }

    const data = await res.json();
    const items = data?.products || [];
    const products: ScrapedProduct[] = [];

    for (const item of items.slice(0, 10)) {
      const originalPrice = parseFloat(item.whitePrice?.replace(/[^\d,]/g, "").replace(",", ".") || "0");
      const discountedPrice = parseFloat(item.redPrice?.replace(/[^\d,]/g, "").replace(",", ".") || "0");

      if (!originalPrice || !discountedPrice || originalPrice <= discountedPrice) continue;

      const discountPercentage = Math.round(
        ((originalPrice - discountedPrice) / originalPrice) * 100
      );

      products.push({
        id: `hm-${item.articleCode || item.id || Math.random().toString(36).slice(2)}`,
        name: (item.title || "H&M Ürün").slice(0, 80),
        brand: "H&M",
        category: guessCategory(item.title || "", item.category || ""),
        originalPrice: Math.round(originalPrice),
        discountedPrice: Math.round(discountedPrice),
        discountPercentage,
        image: item.image?.[0]?.src || item.imgSrc || "",
        url: item.link ? `https://www2.hm.com${item.link}` : "https://www2.hm.com/tr_tr/sale.html",
      });
    }

    return {
      brand: "H&M",
      products,
      scrapedAt: new Date().toISOString(),
    };
  } catch (error) {
    return await scrapeHMFromHTML();
  }
}

async function scrapeHMFromHTML(): Promise<ScrapeResult> {
  try {
    const res = await fetch("https://www2.hm.com/tr_tr/sale/shopbyproductladies/view-all.html", {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept-Language": "tr-TR,tr;q=0.9",
      },
    });

    if (!res.ok) {
      throw new Error(`H&M HTML ${res.status}`);
    }

    const html = await res.text();
    const $ = cheerio.load(html);
    const products: ScrapedProduct[] = [];

    $(".product-item, [data-articlecode]").each((i, el) => {
      if (i >= 10) return false;

      const name = $(el).find(".item-heading a, .product-item-headline").text().trim();
      const originalPriceText = $(el).find(".price-value--original, .regular").text().trim();
      const discountedPriceText = $(el).find(".price-value--sale, .sale").text().trim();
      const image = $(el).find("img").attr("src") || $(el).find("img").attr("data-src") || "";
      const link = $(el).find("a").attr("href") || "";

      const originalPrice = parsePrice(originalPriceText);
      const discountedPrice = parsePrice(discountedPriceText);

      if (originalPrice && discountedPrice && originalPrice > discountedPrice) {
        const discountPercentage = Math.round(
          ((originalPrice - discountedPrice) / originalPrice) * 100
        );

        products.push({
          id: `hm-${$(el).attr("data-articlecode") || i}`,
          name: name || "H&M Ürün",
          brand: "H&M",
          category: guessCategory(name, ""),
          originalPrice,
          discountedPrice,
          discountPercentage,
          image: image.startsWith("//") ? `https:${image}` : image,
          url: link.startsWith("http") ? link : `https://www2.hm.com${link}`,
        });
      }
    });

    return {
      brand: "H&M",
      products,
      scrapedAt: new Date().toISOString(),
    };
  } catch (error) {
    return {
      brand: "H&M",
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

function guessCategory(name: string, category: string): string {
  const text = `${name} ${category}`.toLowerCase();
  if (text.includes("ayakkab") || text.includes("sneaker") || text.includes("bot") || text.includes("sandalet"))
    return "Ayakkabı";
  if (text.includes("çanta") || text.includes("bag"))
    return "Çanta";
  if (text.includes("saat") || text.includes("kemer") || text.includes("gözlük") || text.includes("aksesuar"))
    return "Aksesuar";
  if (text.includes("spor") || text.includes("eşofman"))
    return "Spor";
  return "Giyim";
}
