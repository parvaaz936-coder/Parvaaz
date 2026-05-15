"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

const categories = [
  {
    name: "Kurtas",
    href: "/shop/kurtas",
    image: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?q=80&w=800&auto=format&fit=crop",
  },
  {
    name: "Suit Sets",
    href: "/shop/suits",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=800&auto=format&fit=crop",
  },
  {
    name: "Dupattas",
    href: "/shop/dupattas",
    image: "https://images.unsplash.com/photo-1610189013629-23c52e1e07b3?q=80&w=800&auto=format&fit=crop",
  },
];

export default function FeaturedCategories() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-background">
      <div className="flex flex-col items-center mb-12">
        <h2 className="font-serif text-3xl sm:text-4xl tracking-wide mb-4">Shop by Category</h2>
        <div className="w-16 h-[1px] bg-primary"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {categories.map((category, index) => (
          <motion.div
            key={category.name}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: index * 0.2 }}
            className="group relative"
          >
            <Link href={category.href} className="block overflow-hidden relative aspect-[3/4]">
              <Image
                src={category.image}
                alt={category.name}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors duration-300" />
              <div className="absolute bottom-8 left-0 w-full text-center">
                <span className="inline-block bg-background/90 backdrop-blur-sm text-text uppercase tracking-widest text-xs font-semibold px-8 py-3 group-hover:bg-background transition-colors duration-300">
                  {category.name}
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}