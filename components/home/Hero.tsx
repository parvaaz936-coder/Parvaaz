"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useThemeConfig } from "@/components/ThemeProvider";

export default function Hero() {
  const config = useThemeConfig();
  const { hero, ready } = config;

  return (
    <section className="relative w-full h-[85vh] flex items-center justify-center overflow-hidden bg-neutral-900">
      <div className="absolute inset-0 z-0">
        <AnimatePresence>
          {ready && (
            <motion.div
              key="hero-media"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="absolute inset-0"
            >
              {(hero.mediaType === 'video' && hero.video) ? (
                <video
                  src={hero.video}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <Image
                  src={hero.image}
                  alt={hero.headline}
                  fill
                  priority
                  className="object-cover object-top"
                  sizes="100vw"
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
        <div className="absolute inset-0 bg-black/30" /> {/* Slightly darker overlay for better text readability on videos */}
      </div>

      <div className="relative z-10 text-center px-4 flex flex-col items-center">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-background uppercase tracking-[0.3em] text-xs sm:text-sm mb-4 font-medium"
        >
          {hero.subheadline}
        </motion.p>
        
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="text-background font-serif text-5xl sm:text-6xl md:text-7xl mb-8 tracking-wide drop-shadow-sm max-w-3xl"
        >
          {hero.headline}
        </motion.h1>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
        >
          <Link
            href={hero.ctaLink}
            className="inline-block bg-background text-text uppercase tracking-widest text-xs font-semibold px-10 py-4 hover:bg-primary hover:text-text transition-colors duration-300"
          >
            {hero.ctaText}
          </Link>
        </motion.div>
      </div>
    </section>
  );
}