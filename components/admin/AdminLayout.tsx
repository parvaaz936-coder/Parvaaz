"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { auth } from "@/lib/firebase";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut, User } from "firebase/auth";
import { LayoutDashboard, ShoppingBag, ShoppingCart, Users, PaintBucket, LogOut } from "lucide-react";
import toast from "react-hot-toast";

const ADMIN_LINKS = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Products", href: "/admin/products", icon: ShoppingBag },
  { name: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { name: "Appearance", href: "/admin/customizer", icon: PaintBucket },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success("Welcome to Admin Panel");
    } catch (error: any) {
      toast.error("Invalid admin credentials");
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    toast.success("Logged out");
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  // Render Login if not authenticated
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-offwhite px-4">
        <div className="max-w-md w-full bg-white p-8 border border-brand-rose/30 shadow-lg">
          <h1 className="font-serif text-3xl tracking-wide mb-6 text-center">Parvaaz Admin</h1>
          <form onSubmit={handleLogin} className="space-y-4">
            <input type="email" placeholder="Admin Email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary" />
            <input type="password" placeholder="Password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary" />
            <button type="submit" className="w-full bg-text text-background py-3 text-xs font-semibold uppercase tracking-widest hover:bg-primary transition-colors mt-4">Login to Dashboard</button>
          </form>
        </div>
      </div>
    );
  }

  // Render Admin Dashboard
  return (
    <div className="min-h-screen flex bg-brand-offwhite">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-brand-rose/30 flex flex-col fixed h-full z-10">
        <div className="p-6 border-b border-brand-rose/30">
          <Link href="/admin" className="font-serif text-2xl tracking-widest">Parvaaz Admin</Link>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {ADMIN_LINKS.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link key={link.name} href={link.href} className={`flex items-center gap-3 px-4 py-3 text-sm rounded-md transition-colors ${isActive ? "bg-primary/10 text-primary font-medium" : "text-text/70 hover:bg-brand-ivory hover:text-text"}`}>
                <Icon className="w-5 h-5" /> {link.name}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-brand-rose/30">
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 rounded-md w-full transition-colors">
            <LogOut className="w-5 h-5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}