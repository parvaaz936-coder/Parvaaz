import { collection, getDocs, query, where, limit } from "firebase/firestore";
import { db } from "../firebase";
import { Product } from "@/types";

// High-quality dummy data for testing UI before the Admin adds real data
const FALLBACK_PRODUCTS: Product[] = [
  {
    id: "prod_1", name: "Noor Ivory Embroidered Kurta", slug: "noor-ivory-kurta",
    category: "kurtas", description: "A timeless ivory kurta featuring intricate white-on-white shadow work. Crafted from breathable cotton, perfect for summer afternoons.",
    images: ["https://images.unsplash.com/photo-1496747611176-843222e1e57c?q=80&w=1000", "https://images.unsplash.com/photo-1583391733958-650bac5bb148?q=80&w=1000"],
    price: 2999, discountPrice: 2499, sizes: ["XS", "S", "M", "L", "XL", "XXL"], colors: ["Ivory"],
    fabric: "Mulmul Cotton", stock: 15, tags: ["new", "bestseller"], isPublished: true, createdAt: Date.now()
  },
  {
    id: "prod_2", name: "Zoya Dusty Rose Suit Set", slug: "zoya-dusty-rose-suit",
    category: "suits", description: "Elegant 3-piece suit set in our signature dusty rose. Detailed with floral motifs and matching chiffon dupatta.",
    images: ["https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=1000", "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=1000"],
    price: 5499, discountPrice: 4599, sizes: ["S", "M", "L", "XL"], colors: ["Dusty Rose"],
    fabric: "Chanderi Silk", stock: 8, tags: ["wedding", "suit"], isPublished: true, createdAt: Date.now()
  },
  {
    id: "prod_3", name: "Inaya Sage Green Kurta", slug: "inaya-sage-kurta",
    category: "kurtas", description: "Soft sage green kurta with heavy neckline embroidery. Brings a touch of nature to your everyday wardrobe.",
    images: ["https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?q=80&w=1000"],
    price: 2299, sizes: ["XS", "S", "M", "L", "XL", "XXL", "3XL"], colors: ["Sage Green"],
    fabric: "Cotton Blend", stock: 20, tags: ["everyday"], isPublished: true, createdAt: Date.now()
  },
  {
    id: "prod_4", name: "Meher Chanderi Dupatta", slug: "meher-chanderi-dupatta",
    category: "dupattas", description: "Sheer Chanderi dupatta dotted with delicate hand-embroidered bootis and finished with scallop edges.",
    images: ["https://images.unsplash.com/photo-1605701460391-4e78292f7bb7?q=80&w=1000"],
    price: 1299, sizes: ["Free Size"], colors: ["Off White"],
    fabric: "Chanderi", stock: 30, tags: ["accessories"], isPublished: true, createdAt: Date.now()
  }
];

export async function getProducts(categorySlug?: string): Promise<Product[]> {
  try {
    let q = query(collection(db, "products"), where("isPublished", "==", true));
    if (categorySlug) {
      q = query(q, where("category", "==", categorySlug));
    }
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      // Return fallback data if DB is empty, filtered by category if needed
      return categorySlug 
        ? FALLBACK_PRODUCTS.filter(p => p.category === categorySlug) 
        : FALLBACK_PRODUCTS;
    }

    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
  } catch (error) {
    console.error("Error fetching products:", error);
    return categorySlug ? FALLBACK_PRODUCTS.filter(p => p.category === categorySlug) : FALLBACK_PRODUCTS;
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const q = query(collection(db, "products"), where("slug", "==", slug), limit(1));
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      return FALLBACK_PRODUCTS.find(p => p.slug === slug) || null;
    }

    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() } as Product;
  } catch (error) {
    console.error("Error fetching product by slug:", error);
    return FALLBACK_PRODUCTS.find(p => p.slug === slug) || null;
  }
}