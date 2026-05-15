import Link from "next/link";

const CATEGORIES = [
  { name: "All Products", href: "/shop" },
  { name: "Kurtas", href: "/shop/kurtas" },
  { name: "Suit Sets", href: "/shop/suits" },
  { name: "Dupattas", href: "/shop/dupattas" },
  { name: "Sarees", href: "/shop/sarees" },
];

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 flex flex-col lg:flex-row gap-12">
      {/* Sidebar Filters */}
      <aside className="w-full lg:w-64 flex-shrink-0">
        <div className="sticky top-24">
          <h2 className="font-serif text-2xl tracking-wide mb-6 border-b border-brand-rose/30 pb-4">Collections</h2>
          <ul className="space-y-4">
            {CATEGORIES.map((cat) => (
              <li key={cat.name}>
                <Link 
                  href={cat.href}
                  className="text-sm tracking-wide text-text/70 hover:text-primary transition-colors uppercase"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Product Grid Area */}
      <div className="flex-1">
        {children}
      </div>
    </div>
  );
}