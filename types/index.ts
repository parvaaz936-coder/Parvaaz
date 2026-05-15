export interface Product {
  id: string;
  name: string;
  slug: string;
  category: "kurtas" | "suits" | "dupattas" | "sarees";
  description: string;
  images: string[];
  price: number;
  discountPrice?: number;
  sizes: string[];
  colors: string[];
  fabric: string;
  stock: number;
  tags: string[];
  isPublished: boolean;
  createdAt: number;
}