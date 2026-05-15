import { getProducts } from "@/lib/api/products";
import ProductCard from "@/components/ProductCard";

export const revalidate = 60; // Revalidate cache every 60 seconds

export default async function ShopAllPage() {
  const products = await getProducts();

  return (
    <div>
      <div className="flex justify-between items-end mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl tracking-wide">All Pieces</h1>
        <span className="text-sm text-text/60">{products.length} Products</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}