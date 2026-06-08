"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import ProductGrid from "@/components/ProductGrid";
import HeroBanner from "@/components/HeroBanner";
import mockData from "@/data/mockData.json";
import { Product, Brand, Category } from "@/types";
import { SlidersHorizontal, RefreshCw } from "lucide-react";

const brands: Brand[] = mockData.brands as Brand[];
const fallbackProducts: Product[] = mockData.products as Product[];
const categories: Category[] = ["Giyim", "Ayakkabı", "Aksesuar", "Spor", "Çanta"];

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [minDiscount, setMinDiscount] = useState(0);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [scrapedProducts, setScrapedProducts] = useState<Product[]>([]);
  const [scraping, setScraping] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const products = scrapedProducts.length > 0 ? scrapedProducts : fallbackProducts;

  const loadCachedData = useCallback(async () => {
    try {
      const res = await fetch("/api/scrape");
      if (res.ok) {
        const data = await res.json();
        if (data.products?.length > 0) {
          setScrapedProducts(data.products);
          setLastUpdated(data.lastUpdated);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    loadCachedData();
  }, [loadCachedData]);

  const handleScrape = async () => {
    setScraping(true);
    try {
      const res = await fetch("/api/scrape", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        await loadCachedData();
      }
    } catch {}
    setScraping(false);
  };

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        searchQuery === "" ||
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesBrand =
        selectedBrands.length === 0 || selectedBrands.includes(product.brand);

      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(product.category);

      const matchesDiscount = product.discountPercentage >= minDiscount;

      return matchesSearch && matchesBrand && matchesCategory && matchesDiscount;
    });
  }, [products, searchQuery, selectedBrands, selectedCategories, minDiscount]);

  const handleBrandToggle = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const handleCategoryToggle = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleClearFilters = () => {
    setSelectedBrands([]);
    setSelectedCategories([]);
    setMinDiscount(0);
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <HeroBanner />

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <p className="text-sm text-gray-500">
              <span className="font-semibold text-gray-900">
                {filteredProducts.length}
              </span>{" "}
              ürün bulundu
            </p>
            {lastUpdated && (
              <span className="hidden sm:inline text-xs text-gray-400">
                Son güncelleme: {new Date(lastUpdated).toLocaleString("tr-TR")}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleScrape}
              disabled={scraping}
              className="flex items-center gap-1.5 px-3 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white text-xs sm:text-sm font-medium rounded-lg transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${scraping ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">{scraping ? "Çekiliyor..." : "Verileri Güncelle"}</span>
            </button>
            <button
              className="lg:hidden flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              onClick={() => setMobileSidebarOpen(true)}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filtreler
            </button>
          </div>
        </div>

        <div className="flex gap-8">
          <Sidebar
            brands={brands}
            categories={categories}
            selectedBrands={selectedBrands}
            selectedCategories={selectedCategories}
            minDiscount={minDiscount}
            onBrandToggle={handleBrandToggle}
            onCategoryToggle={handleCategoryToggle}
            onMinDiscountChange={setMinDiscount}
            onClearFilters={handleClearFilters}
            mobileOpen={mobileSidebarOpen}
            onMobileClose={() => setMobileSidebarOpen(false)}
          />

          <div className="flex-1 min-w-0">
            <ProductGrid products={filteredProducts} />
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-100 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-400">
              FırsatApp - Türkiye&apos;nin indirim toplayıcısı
            </p>
            <p className="text-xs text-gray-300">
              Fiyatlar ve indirimler anlık değişiklik gösterebilir.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
