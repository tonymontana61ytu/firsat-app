import { Product } from "@/types";
import { ExternalLink } from "lucide-react";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const savings = product.originalPrice - product.discountedPrice;

  return (
    <div className="group bg-white rounded-lg sm:rounded-xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
      <div className="relative aspect-[3/4] bg-gray-50 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3">
          <span className="inline-flex items-center px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold bg-red-500 text-white shadow-md">
            %{product.discountPercentage}
          </span>
        </div>
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3">
          <span className="inline-flex items-center px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium bg-white/90 text-gray-700 backdrop-blur-sm shadow-sm">
            {product.brand}
          </span>
        </div>
      </div>

      <div className="p-2.5 sm:p-4">
        <h3 className="text-xs sm:text-sm font-semibold text-gray-900 line-clamp-2 min-h-[2rem] sm:min-h-[2.5rem] mb-2 sm:mb-3">
          {product.name}
        </h3>

        <div className="flex flex-col sm:flex-row sm:items-end gap-0.5 sm:gap-2 mb-1.5 sm:mb-3">
          <span className="text-sm sm:text-lg font-bold text-red-500">
            {product.discountedPrice.toLocaleString("tr-TR")} ₺
          </span>
          <span className="text-[11px] sm:text-sm text-gray-400 line-through">
            {product.originalPrice.toLocaleString("tr-TR")} ₺
          </span>
        </div>

        <p className="text-[10px] sm:text-xs text-green-600 font-medium mb-2.5 sm:mb-4">
          {savings.toLocaleString("tr-TR")} ₺ tasarruf
        </p>

        <a
          href={product.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 w-full py-2 sm:py-2.5 bg-red-500 hover:bg-red-600 text-white text-xs sm:text-sm font-semibold rounded-md sm:rounded-lg transition-colors"
        >
          Fırsatı Yakala
          <ExternalLink className="w-3 h-3 sm:w-4 sm:h-4" />
        </a>
      </div>
    </div>
  );
}
