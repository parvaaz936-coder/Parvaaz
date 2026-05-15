import { getProducts } from "@/lib/api/products";
import ProductCard from "@/components/ProductCard";
import { notFound } from "next/navigation";

export const revalidate = 60;

export default async function CategoryPage({ params }: { params: { category: string } }) {
  const validCategories = ["kurtas", "suits", "dupattas", "sarees"];
  
  if (!validCategories.includes(params.category)) {
    notFound();
  }

  const products = await getProducts(params.category);
  const title = params.category === "suits" ? "Suit Sets" : params.category.charAt(0).toUpperCase() + params.category.slice(1);

  return (
    <div>
      <div className="flex justify-between items-end mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl tracking-wide">{title}</h1>
        <span className="text-sm text-text/60">{products.length} Products</span>
      </div>

      {products.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-text/60 mb-4">No products found in this collection.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}