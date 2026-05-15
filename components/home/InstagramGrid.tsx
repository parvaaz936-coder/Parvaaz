"use client";

import Image from "next/image";
import { Instagram } from "lucide-react";
import { motion } from "framer-motion";

const igPosts = [
  "https://images.unsplash.com/photo-1620012253295-c15cb3e7124f?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1596455607563-ad6193f76b17?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=600&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1610030469983-98e550d615ef?q=80&w=600&auto=format&fit=crop",
];

export default function InstagramGrid() {
  return (
    <section className="pb-0 pt-10">
      <div className="text-center mb-8 px-4">
        <h2 className="font-serif text-3xl tracking-wide mb-2">Join the Flight</h2>
        <a href="https://instagram.com" target="_blank" rel="noreferrer" className="text-sm text-text/70 hover:text-primary transition-colors flex items-center justify-center gap-2">
          <Instagram className="w-4 h-4" /> @parvaaz.official
        </a>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 w-full">
        {igPosts.map((src, i) => (
          <motion.a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            key={i}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="relative aspect-square group overflow-hidden bg-brand-ivory"
          >
            <Image
              src={src}
              alt={`Instagram post ${i + 1}`}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-110"
              sizes="(max-width: 768px) 50vw, 25vw"
            />
            {/* Hover Overlay */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <Instagram className="text-background w-8 h-8" />
            </div>
          </motion.a>
        ))}
      </div>
    </section>
  );
}