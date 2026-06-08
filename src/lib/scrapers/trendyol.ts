import { ScrapedProduct, ScrapeResult } from "./types";

const TRENDYOL_API =
  "https://public.trendyol.com/discovery-web-searchgw-service/v2/api/infinite-scroll/sr";

function guessCategory(name: string, categoryName: string): string {
  const text = `${name} ${categoryName}`.toLowerCase();
  if (text.includes("ayakkab") || text.includes("sneaker") || text.includes("bot") || text.includes("sandalet") || text.includes("terlik"))
    return "Ayakkabı";
  if (text.includes("çanta") || text.includes("bag") || text.includes("sırt"))
    return "Çanta";
  if (text.includes("saat") || text.includes("kemer") || text.includes("gözlük") || text.includes("aksesuar") || text.includes("kolye") || text.includes("bileklik"))
    return "Aksesuar";
  if (text.includes("spor") || text.includes("running") || text.includes("eşofman") || text.includes("tayt"))
    return "Spor";
  return "Giyim";
}

export async function scrapeTrendyol(): Promise<ScrapeResult> {
  try {
    const params = new URLSearchParams({
      q: "indirim",
      qt: "indirim",
      st: "indirim",
      os: "1",
      pi: "1",
      culture: "tr-TR",
      userGenderId: "1",
      pId: "0",
      scoringAlgorithmId: "2",
      categoryRelevancyEnabled: "false",
      isLegalRequirementConfirmed: "false",
      searchStrategyType: "DEFAULT",
      productStampType: "TypeA",
    });

    const res = await fetch(`${TRENDYOL_API}?${params}`, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "application/json",
        "Accept-Language": "tr-TR,tr;q=0.9",
      },
    });

    if (!res.ok) {
      throw new Error(`Trendyol API ${res.status}: ${res.statusText}`);
    }

    const data = await res.json();
    const items = data?.result?.products || [];

    const products: ScrapedProduct[] = [];

    for (const item of items.slice(0, 15)) {
      const originalPrice = item.price?.originalPrice || item.price?.sellingPrice;
      const discountedPrice = item.price?.discountedPrice || item.price?.sellingPrice;

      if (!originalPrice || !discountedPrice || originalPrice <= discountedPrice) continue;

      const discountPercentage = Math.round(
        ((originalPrice - discountedPrice) / originalPrice) * 100
      );

      if (discountPercentage < 10) continue;

      const imageUrl = item.images?.[0]
        ? `https://cdn.dsmcdn.com/mnresize/600/800${item.images[0]}`
        : "";

      products.push({
        id: `trendyol-${item.id}`,
        name: (item.name || "Trendyol Ürün").slice(0, 80),
        brand: "Trendyol",
        category: guessCategory(item.name || "", item.categoryName || ""),
        originalPrice: Math.round(originalPrice),
        discountedPrice: Math.round(discountedPrice),
        discountPercentage,
        image: imageUrl,
        url: `https://www.trendyol.com${item.url || ""}`,
      });
    }

    return {
      brand: "Trendyol",
      products,
      scrapedAt: new Date().toISOString(),
    };
  } catch (error) {
    return {
      brand: "Trendyol",
      products: [],
      scrapedAt: new Date().toISOString(),
      error: error instanceof Error ? error.message : "Bilinmeyen hata",
    };
  }
}
