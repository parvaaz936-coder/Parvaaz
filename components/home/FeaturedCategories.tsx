"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useThemeConfig } from "@/components/ThemeProvider";
import { useState } from "react";

function CategoryCard({
  category,
  index,
  layout,
}: {
  category: { name: string; href: string; image: string };
  index: number;
  layout: "featured" | "grid";
}) {
  const [imgError, setImgError] = useState(false);

  if (layout === "featured") {
    // Large featured card — spans full width with a cinematic aspect ratio
    return (
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        className="group col-span-full"
      >
        <Link href={category.href} className="block relative w-full aspect-[16/7] overflow-hidden">
          <div className="absolute inset-0 bg-brand-rose/10" />
          {!imgError ? (
            <Image
              src={category.image}
              alt={category.name}
              fill
              priority
              className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.03]"
              sizes="100vw"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-brand-rose/30 via-brand-blush/20 to-brand-sage/20" />
          )}
          {/* Gradient overlay for text legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent transition-opacity duration-500" />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-500" />

          {/* Content positioned at bottom-left */}
          <div className="absolute bottom-0 left-0 right-0 p-8 sm:p-12 lg:p-16">
            <span className="inline-block text-white/70 uppercase tracking-[0.25em] text-[10px] sm:text-xs font-medium mb-3">
              Featured Collection
            </span>
            <div className="flex items-end justify-between">
              <h3 className="font-serif text-white text-3xl sm:text-4xl lg:text-5xl tracking-wide">
                {category.name}
              </h3>
              <div className="hidden sm:flex items-center gap-3 text-white/80 group-hover:text-white transition-colors duration-500">
                <span className="uppercase tracking-[0.2em] text-xs font-medium">Explore</span>
                <ArrowRight
                  className="w-5 h-5 transform group-hover:translate-x-2 transition-transform duration-500"
                  strokeWidth={1.5}
                />
              </div>
            </div>
          </div>
        </Link>
      </motion.div>
    );
  }

  // Standard grid card
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, delay: index * 0.12, ease: "easeOut" }}
      className="group"
    >
      <Link href={category.href} className="block relative w-full aspect-[3/4] overflow-hidden">
        <div className="absolute inset-0 bg-brand-rose/10" />
        {!imgError ? (
          <Image
            src={category.image}
            alt={category.name}
            fill
            className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, 50vw"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-brand-rose/40 via-brand-blush/25 to-brand-sage/30" />
        )}
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-500" />

        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
          <h3 className="font-serif text-white text-2xl sm:text-3xl tracking-wide mb-2">
            {category.name}
          </h3>
          <div className="flex items-center gap-2 text-white/70 group-hover:text-white transition-colors duration-500">
            <span className="uppercase tracking-[0.2em] text-[10px] sm:text-xs font-medium">Shop Now</span>
            <ArrowRight
              className="w-4 h-4 transform group-hover:translate-x-1.5 transition-transform duration-500"
              strokeWidth={1.5}
            />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function FeaturedCategories() {
  const { featuredCategories } = useThemeConfig();

  if (!featuredCategories || featuredCategories.length === 0) return null;

  // Separate the first category as featured, rest as grid
  const [featured, ...rest] = featuredCategories;

  return (
    <section className="py-20 sm:py-28">
      {/* Section Header */}
      <div className="flex flex-col items-center mb-14 sm:mb-20 text-center px-4">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-primary uppercase tracking-[0.3em] text-[10px] sm:text-xs font-semibold mb-4"
        >
          Curated Selections
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-serif text-4xl sm:text-5xl tracking-wide mb-6"
        >
          Shop by Category
        </motion.h2>
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="w-16 h-[1px] bg-primary/50 origin-center"
        />
      </div>

      {/* Full-bleed layout container */}
      <div className="px-4 sm:px-6 lg:px-10 xl:px-16 max-w-[1600px] mx-auto">
        <div className="grid grid-cols-1 gap-4 sm:gap-5">
          {/* Featured (first) category — full width banner */}
          {featured && (
            <CategoryCard category={featured} index={0} layout="featured" />
          )}

          {/* Remaining categories in a responsive grid */}
          {rest.length > 0 && (
            <div
              className={`grid gap-4 sm:gap-5 ${
                rest.length === 1
                  ? "grid-cols-1"
                  : rest.length === 2
                  ? "grid-cols-1 sm:grid-cols-2"
                  : rest.length === 3
                  ? "grid-cols-1 sm:grid-cols-3"
                  : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
              }`}
            >
              {rest.map((category, index) => (
                <CategoryCard
                  key={category.name || index}
                  category={category}
                  index={index}
                  layout="grid"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}