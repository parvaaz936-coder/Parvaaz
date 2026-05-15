"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

export default function OurStory() {
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
        
        {/* Text Content */}
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="flex-1 text-center lg:text-left order-2 lg:order-1"
        >
          <p className="text-primary uppercase tracking-[0.2em] text-xs font-semibold mb-4">The Art of Parvaaz</p>
          <h2 className="font-serif text-4xl sm:text-5xl tracking-wide mb-6 leading-tight">
            Rooted in heritage,<br /> designed for flight.
          </h2>
          <p className="text-text/70 leading-relaxed mb-8 max-w-lg mx-auto lg:mx-0">
            Parvaaz, meaning 'flight', embodies the spirit of the modern woman — elegant, free, and grounded in her roots. Each piece is meticulously handcrafted by artisans in Lucknow, carrying forward centuries of traditional Chikankari embroidery upon fabrics that breathe and move with you.
          </p>
          <Link href="/about" className="inline-block border border-text text-text uppercase tracking-widest text-xs font-semibold px-8 py-3 hover:bg-text hover:text-background transition-colors duration-300">
            Read Our Story
          </Link>
        </motion.div>

        {/* Image */}
        <motion.div 
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="flex-1 w-full order-1 lg:order-2"
        >
          <div className="relative aspect-[4/5] w-full max-w-md mx-auto lg:max-w-none bg-brand-rose/20">
            <Image
              src="https://images.unsplash.com/photo-1589465885855-4428059e66ff?q=80&w=800&auto=format&fit=crop"
              alt="Artisan working on Chikankari embroidery"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            {/* Decorative Offset Border */}
            <div className="absolute -inset-4 border border-brand-rose -z-10 hidden sm:block"></div>
          </div>
        </motion.div>

      </div>
    </section>
  );
}