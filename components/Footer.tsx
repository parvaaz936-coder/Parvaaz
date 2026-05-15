"use client";
import Link from "next/link";
import { Instagram, Facebook, Twitter, Youtube, Mail, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-brand-offwhite pt-16 pb-8 border-t border-brand-rose/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">
          
          {/* Brand Info */}
          <div className="flex flex-col">
            <h2 className="font-serif text-3xl tracking-widest mb-6">Parvaaz</h2>
            <p className="text-text/80 text-sm leading-relaxed mb-6 max-w-xs">
              Elevating traditional Lucknowi Chikankari for the modern woman. 
              Airy, minimal, and poetically crafted.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-text/70 hover:text-primary transition-colors" aria-label="Instagram">
                <Instagram className="w-5 h-5" strokeWidth={1.5} />
              </a>
              <a href="#" className="text-text/70 hover:text-primary transition-colors" aria-label="Facebook">
                <Facebook className="w-5 h-5" strokeWidth={1.5} />
              </a>
              <a href="#" className="text-text/70 hover:text-primary transition-colors" aria-label="Pinterest">
                <Twitter className="w-5 h-5" strokeWidth={1.5} />
              </a>
              <a href="#" className="text-text/70 hover:text-primary transition-colors" aria-label="YouTube">
                <Youtube className="w-5 h-5" strokeWidth={1.5} />
              </a>
            </div>
          </div>

          {/* Shop Links */}
          <div className="flex flex-col">
            <h3 className="font-sans font-semibold uppercase tracking-wider text-sm mb-6">Shop</h3>
            <ul className="flex flex-col space-y-4 text-sm text-text/80">
              <li><Link href="/shop/new" className="hover:text-primary transition-colors">New Arrivals</Link></li>
              <li><Link href="/shop/kurtas" className="hover:text-primary transition-colors">Kurtas</Link></li>
              <li><Link href="/shop/suits" className="hover:text-primary transition-colors">Suit Sets</Link></li>
              <li><Link href="/shop/dupattas" className="hover:text-primary transition-colors">Dupattas</Link></li>
              <li><Link href="/shop/sarees" className="hover:text-primary transition-colors">Sarees</Link></li>
            </ul>
          </div>

          {/* Help & Information */}
          <div className="flex flex-col">
            <h3 className="font-sans font-semibold uppercase tracking-wider text-sm mb-6">Help & Info</h3>
            <ul className="flex flex-col space-y-4 text-sm text-text/80">
              <li><Link href="/track-order" className="hover:text-primary transition-colors">Track Order</Link></li>
              <li><Link href="/shipping-returns" className="hover:text-primary transition-colors">Shipping & Returns</Link></li>
              <li><Link href="/size-guide" className="hover:text-primary transition-colors">Size Guide</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
              <li><Link href="/faq" className="hover:text-primary transition-colors">FAQs</Link></li>
            </ul>
          </div>

          {/* Newsletter Form */}
          <div className="flex flex-col">
            <h3 className="font-sans font-semibold uppercase tracking-wider text-sm mb-6">Join The Flight</h3>
            <p className="text-sm text-text/80 mb-4 leading-relaxed">
              Subscribe to receive updates, access to exclusive deals, and more.
            </p>
            <form className="flex flex-col space-y-3" onSubmit={(e) => e.preventDefault()}>
              <input 
                type="email" 
                placeholder="Enter your email address" 
                required
                className="bg-transparent border border-text/20 px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors placeholder:text-text/40"
              />
              <button 
                type="submit" 
                className="bg-text text-background uppercase tracking-widest text-xs font-semibold py-3 hover:bg-primary transition-colors"
              >
                Subscribe
              </button>
            </form>
            <div className="mt-6 flex flex-col space-y-2 text-sm text-text/80">
              <a href="mailto:hello@parvaaz.com" className="flex items-center hover:text-primary transition-colors">
                <Mail className="w-4 h-4 mr-2" strokeWidth={1.5} /> hello@parvaaz.com
              </a>
              <a href="tel:+919876543210" className="flex items-center hover:text-primary transition-colors">
                <Phone className="w-4 h-4 mr-2" strokeWidth={1.5} /> +91 98765 43210
              </a>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-brand-rose/20 flex flex-col md:flex-row justify-between items-center text-xs text-text/60 space-y-4 md:space-y-0">
          <p>&copy; {new Date().getFullYear()} Parvaaz. All rights reserved.</p>
          <div className="flex space-x-6">
            <Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}