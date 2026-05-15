"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

// Dummy data mirroring future Firebase structure
const newArrivals = [
  { id: "1", name: "Noor Ivory Kurta", price: 2499, slug: "noor-ivory-kurta", image: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?q=80&w=800&auto=format&fit=crop" },
  { id: "2", name: "Zoya Dusty Rose Suit", price: 4599, slug: "zoya-dusty-rose-suit", image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=800&auto=format&fit=crop" },
  { id: "3", name: "Inaya Sage Kurta", price: 2299, slug: "inaya-sage-kurta", image: "https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?q=80&w=800&auto=format&fit=crop" },
  { id: "4", name: "Meher Chanderi Dupatta", price: 1299, slug: "meher-chanderi-dupatta", image: "https://images.unsplash.com/photo-1605701460391-4e78292f7bb7?q=80&w=800&auto=format&fit=crop" },
  { id: "5", name: "Aayat Handcrafted Saree", price: 6999, slug: "aayat-handcrafted-saree", image: "https://images.unsplash.com/photo-1610030469983-98e550d615ef?q=80&w=800&auto=format&fit=crop" },
];

export default function NewArrivals() {
  return (
    <section className="py-20 bg-brand-offwhite overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl tracking-wide mb-2">New Arrivals</h2>
            <p className="text-text/70 text-sm">Discover our latest handcrafted pieces.</p>
          </div>
          <Link href="/shop/new" className="hidden sm:block text-sm uppercase tracking-widest border-b border-text pb-1 hover:text-primary hover:border-primary transition-colors">
            View All
          </Link>
        </div>

        {/* Horizontal Scroll Container */}
        <div className="flex overflow-x-auto gap-6 sm:gap-8 pb-8 snap-x snap-mandatory scrollbar-hide">
          {newArrivals.map((product) => (
            <motion.div
              key={product.id}
              whileHover={{ y: -5 }}
              className="min-w-[260px] sm:min-w-[300px] snap-start group cursor-pointer flex-shrink-0"
            >
              <Link href={`/product/${product.slug}`}>
                <div className="relative aspect-[3/4] overflow-hidden bg-brand-ivory mb-4">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 640px) 260px, 300px"
                  />
                </div>
                <h3 className="font-sans text-sm tracking-wide mb-1 group-hover:text-primary transition-colors">{product.name}</h3>
                <p className="font-serif text-lg text-text/90">₹{product.price.toLocaleString("en-IN")}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}