"use client";

import { Brand, Category } from "@/types";
import { Filter, X } from "lucide-react";

interface SidebarProps {
  brands: Brand[];
  categories: Category[];
  selectedBrands: string[];
  selectedCategories: string[];
  minDiscount: number;
  onBrandToggle: (brand: string) => void;
  onCategoryToggle: (category: string) => void;
  onMinDiscountChange: (value: number) => void;
  onClearFilters: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export default function Sidebar({
  brands,
  categories,
  selectedBrands,
  selectedCategories,
  minDiscount,
  onBrandToggle,
  onCategoryToggle,
  onMinDiscountChange,
  onClearFilters,
  mobileOpen,
  onMobileClose,
}: SidebarProps) {
  const hasActiveFilters =
    selectedBrands.length > 0 || selectedCategories.length > 0 || minDiscount > 0;

  const content = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-700" />
          <h2 className="font-semibold text-gray-900">Filtreler</h2>
        </div>
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="text-xs text-red-500 hover:text-red-600 font-medium"
          >
            Temizle
          </button>
        )}
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Markalar</h3>
        <div className="space-y-2">
          {brands.map((brand) => (
            <label
              key={brand.slug}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand.name)}
                onChange={() => onBrandToggle(brand.name)}
                className="w-4 h-4 rounded border-gray-300 text-red-500 focus:ring-red-500/20"
              />
              <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">
                {brand.name}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Kategoriler</h3>
        <div className="space-y-2">
          {categories.map((category) => (
            <label
              key={category}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <input
                type="checkbox"
                checked={selectedCategories.includes(category)}
                onChange={() => onCategoryToggle(category)}
                className="w-4 h-4 rounded border-gray-300 text-red-500 focus:ring-red-500/20"
              />
              <span className="text-sm text-gray-600 group-hover:text-gray-900 transition-colors">
                {category}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          Minimum İndirim: <span className="text-red-500">%{minDiscount}</span>
        </h3>
        <input
          type="range"
          min={0}
          max={70}
          step={10}
          value={minDiscount}
          onChange={(e) => onMinDiscountChange(Number(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-500"
        />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>%0</span>
          <span>%70</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="sticky top-20 bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
          {content}
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={onMobileClose}
          />
          <div className="absolute left-0 top-0 bottom-0 w-80 bg-white p-5 overflow-y-auto shadow-xl">
            <div className="flex justify-end mb-4">
              <button onClick={onMobileClose}>
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>
            {content}
          </div>
        </div>
      )}
    </>
  );
}
