"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Product } from "@/types";

export default function ProductCard({ product }: { product: Product }) {
  const isDiscounted = product.discountPrice && product.discountPrice < product.price;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group cursor-pointer"
    >
      <Link href={`/product/${product.slug}`}>
        <div className="relative aspect-[3/4] overflow-hidden bg-brand-ivory mb-4">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          {/* Tag */}
          {isDiscounted && (
            <div className="absolute top-4 left-4 bg-primary text-text text-[10px] uppercase tracking-widest px-3 py-1 font-semibold">
              Sale
            </div>
          )}
        </div>
        <div className="flex flex-col">
          <h3 className="font-sans text-sm tracking-wide mb-1 group-hover:text-primary transition-colors truncate">
            {product.name}
          </h3>
          <div className="flex items-center gap-2">
            <span className="font-serif text-lg text-text/90">
              ₹{(product.discountPrice || product.price).toLocaleString("en-IN")}
            </span>
            {isDiscounted && (
              <span className="font-sans text-xs text-text/50 line-through">
                ₹{product.price.toLocaleString("en-IN")}
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}