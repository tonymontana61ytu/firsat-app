import { Flame, TrendingDown } from "lucide-react";

export default function HeroBanner() {
  return (
    <div className="bg-gradient-to-r from-red-500 via-red-600 to-orange-500 rounded-2xl p-6 sm:p-8 text-white mb-8 shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Flame className="w-6 h-6" />
            <span className="text-sm font-medium uppercase tracking-wide opacity-90">
              Günün Fırsatları
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            En İyi İndirimleri Keşfet
          </h1>
          <p className="text-sm sm:text-base opacity-90 max-w-lg">
            H&M, ZARA, Nike, Beymen ve daha fazlasından güncel indirimli ürünleri
            tek bir yerden takip et.
          </p>
        </div>
        <TrendingDown className="hidden sm:block w-12 h-12 opacity-30" />
      </div>
    </div>
  );
}
