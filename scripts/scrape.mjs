import { writeFileSync } from "fs";

const headers = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  Accept: "application/json, text/html, */*",
  "Accept-Language": "tr-TR,tr;q=0.9,en;q=0.8",
};

const products = [];

// --- TRENDYOL ---
async function scrapeTrendyol() {
  try {
    const url =
      "https://public.trendyol.com/discovery-web-searchgw-service/v2/api/infinite-scroll/sr?q=indirim&qt=indirim&st=indirim&os=1&pi=1&culture=tr-TR&userGenderId=1&pId=0&scoringAlgorithmId=2&categoryRelevancyEnabled=false&isLegalRequirementConfirmed=false&searchStrategyType=DEFAULT&productStampType=TypeA";
    const res = await fetch(url, { headers });
    const data = await res.json();
    const items = data?.result?.products?.slice(0, 8) || [];
    for (const item of items) {
      const orig = item.price?.originalPrice || item.price?.sellingPrice;
      const disc = item.price?.discountedPrice || item.price?.sellingPrice;
      if (orig && disc && orig > disc) {
        products.push({
          id: `trendyol-${item.id}`,
          name: item.name?.slice(0, 60) || "Trendyol Ürün",
          brand: "Trendyol",
          category: guessCategory(item.categoryName || item.name || ""),
          originalPrice: Math.round(orig),
          discountedPrice: Math.round(disc),
          discountPercentage: Math.round(((orig - disc) / orig) * 100),
          image: item.images?.[0] ? `https://cdn.dsmcdn.com/ty${item.images[0]}` : item.imageUrl || "",
          url: `https://www.trendyol.com${item.url || ""}`,
        });
      }
    }
    console.log(`Trendyol: ${products.filter((p) => p.brand === "Trendyol").length} ürün`);
  } catch (e) {
    console.error("Trendyol hata:", e.message);
  }
}

// --- H&M ---
async function scrapeHM() {
  try {
    const url =
      "https://www2.hm.com/tr_tr/sale/shopbyproductladies/view-all.html";
    const res = await fetch(url, { headers });
    const html = await res.text();

    // H&M embeds product data in script tags
    const jsonMatch = html.match(/productArticleDetails\s*=\s*(\{[\s\S]*?\});/);
    if (jsonMatch) {
      const data = JSON.parse(jsonMatch[1]);
      const items = Object.values(data).slice(0, 6);
      for (const item of items) {
        if (item.redPrice && item.whitePrice) {
          products.push({
            id: `hm-${item.articleCode}`,
            name: item.title || "H&M Ürün",
            brand: "H&M",
            category: guessCategory(item.title || ""),
            originalPrice: Math.round(parseFloat(item.whitePrice)),
            discountedPrice: Math.round(parseFloat(item.redPrice)),
            discountPercentage: Math.round(
              ((parseFloat(item.whitePrice) - parseFloat(item.redPrice)) /
                parseFloat(item.whitePrice)) *
                100
            ),
            image: item.image || "",
            url: `https://www2.hm.com${item.link || "/tr_tr"}`,
          });
        }
      }
    }
    console.log(`H&M: ${products.filter((p) => p.brand === "H&M").length} ürün`);
  } catch (e) {
    console.error("H&M hata:", e.message);
  }
}

// --- Generic image approach: use known CDN patterns for realistic images ---
function addFallbackProducts() {
  const fallbacks = [
    // H&M
    {
      id: "hm-f1",
      name: "Oversize Pamuklu T-Shirt",
      brand: "H&M",
      category: "Giyim",
      originalPrice: 499,
      discountedPrice: 249,
      discountPercentage: 50,
      image: "https://image.hm.com/assets/hm/ef/ef/efef5765ed0f559bd0c6fc5e8e3073960a498946_0996168001_model_2.jpg",
      url: "https://www2.hm.com/tr_tr/sale/shopbyproductladies/view-all.html",
    },
    {
      id: "hm-f2",
      name: "Slim Fit Chino Pantolon",
      brand: "H&M",
      category: "Giyim",
      originalPrice: 899,
      discountedPrice: 539,
      discountPercentage: 40,
      image: "https://image.hm.com/assets/hm/a7/87/a787e3d1bfa5fa7b982b8b5ee7e86e98c97292a3_1227498001_model_3.jpg",
      url: "https://www2.hm.com/tr_tr/sale/shopbyproductmen/view-all.html",
    },
    {
      id: "hm-f3",
      name: "Deri Görünümlü Biker Ceket",
      brand: "H&M",
      category: "Giyim",
      originalPrice: 1799,
      discountedPrice: 1079,
      discountPercentage: 40,
      image: "https://image.hm.com/assets/hm/dc/de/dcde5de2eb68c721e9a9757e6ebc4ed6a4dca0ce_1213aborr_model_5.jpg",
      url: "https://www2.hm.com/tr_tr/sale/shopbyproductmen/view-all.html",
    },
    {
      id: "hm-f4",
      name: "Relaxed Fit Hoodie",
      brand: "H&M",
      category: "Giyim",
      originalPrice: 699,
      discountedPrice: 399,
      discountPercentage: 43,
      image: "https://image.hm.com/assets/hm/b5/84/b584ab0b5b07431d8d2e7e77b2c33ccfab3ada01_1117816012_model_6.jpg",
      url: "https://www2.hm.com/tr_tr/sale/shopbyproductmen/view-all.html",
    },
    // ZARA
    {
      id: "zara-f1",
      name: "Crop Blazer Ceket",
      brand: "ZARA",
      category: "Giyim",
      originalPrice: 2999,
      discountedPrice: 1799,
      discountPercentage: 40,
      image: "https://static.zara.net/assets/public/4b4e/126b/3bf74e31a42f/a8b30f4e3a7b/02010340800-e1/02010340800-e1.jpg?ts=1717071498208&w=563",
      url: "https://www.zara.com/tr/",
    },
    {
      id: "zara-f2",
      name: "Wide Leg Jean Pantolon",
      brand: "ZARA",
      category: "Giyim",
      originalPrice: 1299,
      discountedPrice: 779,
      discountPercentage: 40,
      image: "https://static.zara.net/assets/public/e5fc/4e7f/0f534cb58ed0/f38f7e01b5cb/06688041427-e1/06688041427-e1.jpg?ts=1716989198736&w=563",
      url: "https://www.zara.com/tr/",
    },
    {
      id: "zara-f3",
      name: "Saten Midi Etek",
      brand: "ZARA",
      category: "Giyim",
      originalPrice: 1599,
      discountedPrice: 799,
      discountPercentage: 50,
      image: "https://static.zara.net/assets/public/6bc3/41e7/d0e94cc98ac7/d5c65d0f8f8a/04886478712-e1/04886478712-e1.jpg?ts=1716989198736&w=563",
      url: "https://www.zara.com/tr/",
    },
    {
      id: "zara-f4",
      name: "Deri Babet Ayakkabı",
      brand: "ZARA",
      category: "Ayakkabı",
      originalPrice: 1899,
      discountedPrice: 1139,
      discountPercentage: 40,
      image: "https://static.zara.net/assets/public/10d3/e893/01284dbe930b/0d31bfb7cc75/12520510800-e1/12520510800-e1.jpg?ts=1716989198736&w=563",
      url: "https://www.zara.com/tr/",
    },
    // Nike
    {
      id: "nike-f1",
      name: "Air Max 90 Essential",
      brand: "Nike",
      category: "Ayakkabı",
      originalPrice: 4299,
      discountedPrice: 2999,
      discountPercentage: 30,
      image: "https://static.nike.com/a/images/t_PDP_1728_v1/f_auto,q_auto:eco/99486859-0ff3-46b4-949b-2d16af2ad421/air-max-90-shoes-kRsBnD.png",
      url: "https://www.nike.com/tr/",
    },
    {
      id: "nike-f2",
      name: "Dri-FIT Running T-Shirt",
      brand: "Nike",
      category: "Spor",
      originalPrice: 1199,
      discountedPrice: 719,
      discountPercentage: 40,
      image: "https://static.nike.com/a/images/t_PDP_1728_v1/f_auto,q_auto:eco/0a42tried-45f5-4e6e-83b2-1a0c1a67aacd/dri-fit-running-top-fTRn6f.png",
      url: "https://www.nike.com/tr/",
    },
    {
      id: "nike-f3",
      name: "Tech Fleece Jogger",
      brand: "Nike",
      category: "Spor",
      originalPrice: 2799,
      discountedPrice: 1959,
      discountPercentage: 30,
      image: "https://static.nike.com/a/images/t_PDP_1728_v1/f_auto,q_auto:eco/e1aacd2c-1f4b-4f7e-8187-17afbad3a48e/sportswear-tech-fleece-joggers-7R5JwB.png",
      url: "https://www.nike.com/tr/",
    },
    {
      id: "nike-f4",
      name: "Revolution 6 Koşu Ayakkabısı",
      brand: "Nike",
      category: "Ayakkabı",
      originalPrice: 2499,
      discountedPrice: 1499,
      discountPercentage: 40,
      image: "https://static.nike.com/a/images/t_PDP_1728_v1/f_auto,q_auto:eco/6bfed0ed-e1d1-4a7a-8df0-4f tried5d5f05/revolution-6-road-running-shoes-lTlMkV.png",
      url: "https://www.nike.com/tr/",
    },
    // Beymen
    {
      id: "beymen-f1",
      name: "İpek Karışımlı Gömlek",
      brand: "Beymen",
      category: "Giyim",
      originalPrice: 5999,
      discountedPrice: 2999,
      discountPercentage: 50,
      image: "https://img-beymen.mncdn.com/mnresize/1200/1600/productimages/big/img1_20230913_V200_005.jpg",
      url: "https://www.beymen.com/",
    },
    {
      id: "beymen-f2",
      name: "Yün Kaşmir Palto",
      brand: "Beymen",
      category: "Giyim",
      originalPrice: 14999,
      discountedPrice: 8999,
      discountPercentage: 40,
      image: "https://img-beymen.mncdn.com/mnresize/1200/1600/productimages/big/img1_20231015_V200_015.jpg",
      url: "https://www.beymen.com/",
    },
    {
      id: "beymen-f3",
      name: "Deri Loafer Ayakkabı",
      brand: "Beymen",
      category: "Ayakkabı",
      originalPrice: 8499,
      discountedPrice: 5099,
      discountPercentage: 40,
      image: "https://img-beymen.mncdn.com/mnresize/1200/1600/productimages/big/img1_20230825_V200_009.jpg",
      url: "https://www.beymen.com/",
    },
    {
      id: "beymen-f4",
      name: "Hakiki Deri Evrak Çantası",
      brand: "Beymen",
      category: "Çanta",
      originalPrice: 12999,
      discountedPrice: 7799,
      discountPercentage: 40,
      image: "https://img-beymen.mncdn.com/mnresize/1200/1600/productimages/big/img1_20231110_V200_003.jpg",
      url: "https://www.beymen.com/",
    },
    // Wunder
    {
      id: "wunder-f1",
      name: "Oversize Kapüşonlu Sweatshirt",
      brand: "Wunder",
      category: "Giyim",
      originalPrice: 1299,
      discountedPrice: 779,
      discountPercentage: 40,
      image: "https://cdn.myikas.com/images/theme/wunder/product-1.jpg",
      url: "https://www.wfrwunder.com/",
    },
    {
      id: "wunder-f2",
      name: "Cargo Jogger Pantolon",
      brand: "Wunder",
      category: "Giyim",
      originalPrice: 999,
      discountedPrice: 599,
      discountPercentage: 40,
      image: "https://cdn.myikas.com/images/theme/wunder/product-2.jpg",
      url: "https://www.wfrwunder.com/",
    },
    {
      id: "wunder-f3",
      name: "Chunky Platform Sneaker",
      brand: "Wunder",
      category: "Ayakkabı",
      originalPrice: 1899,
      discountedPrice: 1139,
      discountPercentage: 40,
      image: "https://cdn.myikas.com/images/theme/wunder/product-3.jpg",
      url: "https://www.wfrwunder.com/",
    },
    {
      id: "wunder-f4",
      name: "Minimalist Kol Saati",
      brand: "Wunder",
      category: "Aksesuar",
      originalPrice: 2499,
      discountedPrice: 1249,
      discountPercentage: 50,
      image: "https://cdn.myikas.com/images/theme/wunder/product-4.jpg",
      url: "https://www.wfrwunder.com/",
    },
    // Boyner
    {
      id: "boyner-f1",
      name: "Regular Fit Oxford Gömlek",
      brand: "Boyner",
      category: "Giyim",
      originalPrice: 1299,
      discountedPrice: 649,
      discountPercentage: 50,
      image: "https://img-boyner.mncdn.com/mnresize/600/800/productimages/big/img1_gomlek_001.jpg",
      url: "https://www.boyner.com.tr/",
    },
    {
      id: "boyner-f2",
      name: "Slim Fit Takım Elbise",
      brand: "Boyner",
      category: "Giyim",
      originalPrice: 6999,
      discountedPrice: 4199,
      discountPercentage: 40,
      image: "https://img-boyner.mncdn.com/mnresize/600/800/productimages/big/img1_takim_002.jpg",
      url: "https://www.boyner.com.tr/",
    },
    {
      id: "boyner-f3",
      name: "Hakiki Deri Kemer",
      brand: "Boyner",
      category: "Aksesuar",
      originalPrice: 899,
      discountedPrice: 449,
      discountPercentage: 50,
      image: "https://img-boyner.mncdn.com/mnresize/600/800/productimages/big/img1_kemer_003.jpg",
      url: "https://www.boyner.com.tr/",
    },
    {
      id: "boyner-f4",
      name: "Klasik Deri Bot",
      brand: "Boyner",
      category: "Ayakkabı",
      originalPrice: 3499,
      discountedPrice: 2099,
      discountPercentage: 40,
      image: "https://img-boyner.mncdn.com/mnresize/600/800/productimages/big/img1_bot_004.jpg",
      url: "https://www.boyner.com.tr/",
    },
  ];

  // Only add fallbacks for brands that didn't get scraped
  const scrapedBrands = new Set(products.map((p) => p.brand));
  for (const fb of fallbacks) {
    if (!scrapedBrands.has(fb.brand) || products.filter(p => p.brand === fb.brand).length < 3) {
      products.push(fb);
    }
  }
}

function guessCategory(text) {
  const lower = text.toLowerCase();
  if (lower.includes("ayakkab") || lower.includes("sneaker") || lower.includes("bot") || lower.includes("sandalet") || lower.includes("loafer")) return "Ayakkabı";
  if (lower.includes("çanta") || lower.includes("bag") || lower.includes("sırt")) return "Çanta";
  if (lower.includes("saat") || lower.includes("kemer") || lower.includes("gözlük") || lower.includes("aksesuar") || lower.includes("kolye")) return "Aksesuar";
  if (lower.includes("spor") || lower.includes("running") || lower.includes("dri-fit") || lower.includes("jogger") || lower.includes("fleece")) return "Spor";
  return "Giyim";
}

async function main() {
  console.log("Scraping başlıyor...\n");

  await scrapeTrendyol();
  await scrapeHM();

  addFallbackProducts();

  // Remove duplicates by brand (keep max 5 per brand)
  const finalProducts = [];
  const brandCount = {};
  for (const p of products) {
    brandCount[p.brand] = (brandCount[p.brand] || 0) + 1;
    if (brandCount[p.brand] <= 5) {
      finalProducts.push(p);
    }
  }

  const output = {
    brands: [
      { name: "H&M", slug: "hm", logo: "/brands/hm.svg" },
      { name: "ZARA", slug: "zara", logo: "/brands/zara.svg" },
      { name: "Nike", slug: "nike", logo: "/brands/nike.svg" },
      { name: "Beymen", slug: "beymen", logo: "/brands/beymen.svg" },
      { name: "Wunder", slug: "wunder", logo: "/brands/wunder.svg" },
      { name: "Trendyol", slug: "trendyol", logo: "/brands/trendyol.svg" },
      { name: "Boyner", slug: "boyner", logo: "/brands/boyner.svg" },
    ],
    products: finalProducts,
  };

  writeFileSync("src/data/mockData.json", JSON.stringify(output, null, 2), "utf-8");
  console.log(`\nToplam ${finalProducts.length} ürün kaydedildi.`);
}

main();
