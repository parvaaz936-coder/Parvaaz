"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

export default function Hero() {
  return (
    <section className="relative w-full h-[85vh] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <Image
          src="https://images.unsplash.com/photo-1583391733958-650bac5bb148?q=80&w=2000&auto=format&fit=crop"
          alt="Parvaaz Chikankari Collection"
          fill
          priority
          className="object-cover object-top"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/20" /> {/* Soft darkening overlay */}
      </div>

      <div className="relative z-10 text-center px-4 flex flex-col items-center">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-background uppercase tracking-[0.3em] text-xs sm:text-sm mb-4 font-medium"
        >
          The Artisan Edit
        </motion.p>
        
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="text-background font-serif text-5xl sm:text-6xl md:text-7xl mb-8 tracking-wide drop-shadow-sm max-w-3xl"
        >
          Timeless Elegance in Every Thread
        </motion.h1>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
        >
          <Link
            href="/shop"
            className="inline-block bg-background text-text uppercase tracking-widest text-xs font-semibold px-10 py-4 hover:bg-primary hover:text-text transition-colors duration-300"
          >
            Shop the Collection
          </Link>
        </motion.div>
      </div>
    </section>
  );
}