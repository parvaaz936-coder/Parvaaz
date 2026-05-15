import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { Toaster } from "react-hot-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/cart/CartDrawer";
import ThemeProvider from "@/components/ThemeProvider";
import "./globals.css";

// Heading & Editorial Font
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-heading",
  display: "swap",
});

// Body & UI Font
const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Parvaaz | Elegant Chikankari Clothing",
  description: "Discover the timeless elegance of authentic Lucknowi Chikankari. Shop handcrafted kurtas, suits, and sarees designed for the modern woman.",
  keywords: ["Chikankari", "Kurtas", "Women Clothing", "Indian Ethnic", "Lucknowi Suit", "Parvaaz"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable}`}>
      <body className="min-h-screen flex flex-col bg-background text-text">
        <ThemeProvider>
          <Toaster 
            position="top-center" 
            toastOptions={{
              style: {
                background: 'var(--theme-background)',
                color: 'var(--theme-text)',
                border: '1px solid var(--theme-primary)',
              },
            }} 
          />
          {/* Global UI Overlays */}
          <CartDrawer />
          
          <Navbar />
          <main className="flex-grow w-full flex flex-col">
            {children}
          </main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}