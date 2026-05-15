import { getProductBySlug } from "@/lib/api/products";
import ProductClient from "@/components/product/ProductClient";
import { notFound } from "next/navigation";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug);
  if (!product) return { title: "Product Not Found" };
  
  return {
    title: `${product.name} | Parvaaz`,
    description: product.description,
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug);

  if (!product) {
    notFound();
  }

  return <ProductClient product={product} />;
}