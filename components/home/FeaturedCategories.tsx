"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useThemeConfig } from "@/components/ThemeProvider";

export default function FeaturedCategories() {
  const { featuredCategories } = useThemeConfig();
  
  if (!featuredCategories || featuredCategories.length === 0) return null;

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col items-center mb-16 md:mb-24 text-center">
        <span className="text-primary uppercase tracking-[0.2em] text-xs font-semibold mb-4">Curated Selections</span>
        <h2 className="font-serif text-4xl sm:text-5xl tracking-wide mb-6">Shop by Category</h2>
        <div className="w-12 h-[1px] bg-text/20"></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-8 lg:gap-10">
        {featuredCategories.map((category, index) => (
          <motion.div
            key={category.name || index}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, delay: index * 0.15, ease: "easeOut" }}
            className={`group flex flex-col ${index % 2 === 1 ? 'sm:mt-16 lg:mt-20' : ''}`}
          >
            <Link href={category.href} className="block w-full">
              <div className="relative w-full h-[55vh] overflow-hidden bg-brand-ivory mb-6">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  className="object-cover transition-transform duration-1000 group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
                <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>
              <div className="flex items-center justify-between border-b border-text/10 pb-4 group-hover:border-primary transition-colors duration-500">
                <span className="font-serif text-2xl tracking-wide group-hover:text-primary transition-colors duration-500">{category.name}</span>
                <ArrowRight className="w-5 h-5 text-text/50 group-hover:text-primary transition-colors duration-500 transform group-hover:translate-x-2" strokeWidth={1} />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}