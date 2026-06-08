export interface ScrapedProduct {
  id: string;
  name: string;
  brand: string;
  category: string;
  originalPrice: number;
  discountedPrice: number;
  discountPercentage: number;
  image: string;
  url: string;
}

export interface ScrapeResult {
  brand: string;
  products: ScrapedProduct[];
  scrapedAt: string;
  error?: string;
}
