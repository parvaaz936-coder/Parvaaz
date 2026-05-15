"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, MapPin } from "lucide-react";
import toast from "react-hot-toast";
import { Product } from "@/types";
import { useCartStore } from "@/lib/store/cartStore";

export default function ProductClient({ product }: { product: Product }) {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const closeCart = useCartStore((state) => state.closeCart);
  
  const [selectedImage, setSelectedImage] = useState(product.images[0]);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [openAccordion, setOpenAccordion] = useState<string | null>("description");
  const [pincode, setPincode] = useState("");
  const [pincodeMessage, setPincodeMessage] = useState("");

  const isDiscounted = product.discountPrice && product.discountPrice < product.price;

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error("Please select a size first");
      return;
    }
    addItem(product, selectedSize);
    toast.success(`${product.name} added to cart!`);
  };

  const handleBuyNow = () => {
    if (!selectedSize) {
      toast.error("Please select a size first");
      return;
    }
    addItem(product, selectedSize);
    closeCart(); // Ensure the drawer closes so the user can checkout
    router.push("/checkout");
  };

  const handlePincodeCheck = () => {
    if (pincode.length !== 6) {
      setPincodeMessage("Please enter a valid 6-digit PIN code.");
      return;
    }
    // Dummy check logic
    setPincodeMessage(`Delivery available to ${pincode} within 5-7 business days.`);
  };

  const toggleAccordion = (id: string) => {
    setOpenAccordion(openAccordion === id ? null : id);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="flex flex-col lg:flex-row gap-12 lg:gap-20">
        
        {/* Left: Image Gallery */}
        <div className="w-full lg:w-1/2 flex flex-col-reverse sm:flex-row gap-4">
          {/* Thumbnails */}
          <div className="flex sm:flex-col gap-4 overflow-x-auto sm:overflow-visible sm:w-20 flex-shrink-0 scrollbar-hide">
            {product.images.map((img, idx) => (
              <button 
                key={idx} 
                onClick={() => setSelectedImage(img)}
                className={`relative aspect-[3/4] w-20 sm:w-full overflow-hidden flex-shrink-0 border-2 transition-all ${
                  selectedImage === img ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <Image src={img} alt={`Thumbnail ${idx}`} fill className="object-cover" />
              </button>
            ))}
          </div>
          {/* Main Image */}
          <div className="relative aspect-[3/4] flex-1 bg-brand-ivory overflow-hidden">
            <Image 
              src={selectedImage} 
              alt={product.name} 
              fill 
              priority
              className="object-cover" 
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </div>

        {/* Right: Product Details */}
        <div className="w-full lg:w-1/2 flex flex-col">
          <p className="text-xs uppercase tracking-widest text-text/60 mb-2">{product.category}</p>
          <h1 className="font-serif text-3xl sm:text-4xl tracking-wide mb-4">{product.name}</h1>
          
          <div className="flex items-end gap-3 mb-6">
            <span className="font-serif text-2xl">
              ₹{(product.discountPrice || product.price).toLocaleString("en-IN")}
            </span>
            {isDiscounted && (
              <span className="font-sans text-sm text-text/50 line-through mb-1">
                ₹{product.price.toLocaleString("en-IN")}
              </span>
            )}
            <span className="text-[10px] uppercase text-text/50 tracking-wider mb-1.5 ml-2">(Incl. of all taxes)</span>
          </div>

          {/* Size Selector */}
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm font-semibold uppercase tracking-wider">Select Size</span>
              <button className="text-xs text-text/60 underline hover:text-primary transition-colors">Size Guide</button>
            </div>
            <div className="flex flex-wrap gap-3">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`w-12 h-12 flex items-center justify-center text-sm transition-all border ${
                    selectedSize === size 
                      ? "border-text bg-text text-background font-medium" 
                      : "border-brand-rose/50 hover:border-text bg-transparent"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 mb-10">
            <button 
              onClick={handleAddToCart}
              className="flex-1 bg-background border border-text text-text py-4 text-xs font-semibold uppercase tracking-widest hover:bg-text hover:text-background transition-colors"
            >
              Add to Cart
            </button>
            <button 
              onClick={handleBuyNow}
              className="flex-1 bg-text text-background py-4 text-xs font-semibold uppercase tracking-widest hover:bg-primary hover:text-text transition-colors"
            >
              Buy it Now
            </button>
          </div>

          {/* Pincode Checker */}
          <div className="mb-10 bg-brand-offwhite p-5 border border-brand-rose/20">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-4 h-4 text-text/70" />
              <span className="text-sm font-semibold uppercase tracking-wider">Check Delivery</span>
            </div>
            <div className="flex gap-3">
              <input 
                type="text" 
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter Pincode" 
                className="flex-1 bg-transparent border border-text/20 px-4 py-2 text-sm focus:outline-none focus:border-primary transition-colors"
              />
              <button onClick={handlePincodeCheck} className="text-xs uppercase tracking-widest font-semibold border border-text px-4 hover:bg-text hover:text-background transition-colors">
                Check
              </button>
            </div>
            {pincodeMessage && <p className="text-xs mt-3 text-text/80">{pincodeMessage}</p>}
          </div>

          {/* Accordions */}
          <div className="border-t border-brand-rose/30">
            {[
              { id: "description", title: "Description", content: product.description },
              { id: "fabric", title: "Fabric & Details", content: `Fabric: ${product.fabric}\nColor: ${product.colors.join(', ')}\nHand-embroidered Chikankari from Lucknow.` },
              { id: "care", title: "Care Instructions", content: "Hand wash separately in cold water. Dry in shade. Iron on low heat. Do not bleach." }
            ].map((section) => (
              <div key={section.id} className="border-b border-brand-rose/30">
                <button 
                  onClick={() => toggleAccordion(section.id)}
                  className="w-full flex justify-between items-center py-5 hover:text-primary transition-colors"
                >
                  <span className="text-sm font-semibold uppercase tracking-wider">{section.title}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${openAccordion === section.id ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {openAccordion === section.id && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 text-sm text-text/70 leading-relaxed whitespace-pre-line">
                        {section.content}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}