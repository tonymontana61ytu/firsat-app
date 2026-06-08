export interface Product {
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

export interface Brand {
  name: string;
  slug: string;
  logo: string;
}

export type Category = "Giyim" | "Ayakkabı" | "Aksesuar" | "Spor" | "Çanta";
