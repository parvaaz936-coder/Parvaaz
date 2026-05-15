"use client";

import { useState, useEffect } from "react";
import { auth, db } from "@/lib/firebase";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User
} from "firebase/auth";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { format } from "date-fns";
import { LogOut, Package, User as UserIcon } from "lucide-react";
import toast from "react-hot-toast";

export default function AccountPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  // Auth Form State
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // Dashboard Data State
  const [orders, setOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoadingAuth(false);
      if (currentUser) {
        fetchUserOrders(currentUser.email!);
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchUserOrders = async (userEmail: string) => {
    setLoadingOrders(true);
    try {
      const q = query(
        collection(db, "orders"),
        where("customerInfo.email", "==", userEmail)
      );
      const snapshot = await getDocs(q);
      const fetchedOrders: any[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      // Sort by creation date descending (Firestore queries with inequality and sort need composite indexes, doing it client side for simplicity)
      fetchedOrders.sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis());
      setOrders(fetchedOrders);
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast.error("Failed to load order history.");
    } finally {
      setLoadingOrders(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticating(true);
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        toast.success("Welcome back!");
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
        toast.success("Account created successfully!");
      }
      setEmail("");
      setPassword("");
    } catch (error: any) {
      toast.error(error.message || "Authentication failed.");
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setOrders([]);
    toast.success("Logged out securely.");
  };

  if (loadingAuth) {
    return <div className="min-h-[60vh] flex items-center justify-center">Loading...</div>;
  }

  // ==========================================
  // VIEW: AUTHENTICATION FORM (Not logged in)
  // ==========================================
  if (!user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-background px-4 py-16">
        <div className="max-w-md w-full bg-brand-offwhite p-8 border border-brand-rose/30 shadow-sm">
          <h1 className="font-serif text-3xl tracking-wide mb-6 text-center">
            {isLogin ? "Sign In" : "Create Account"}
          </h1>
          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <input
                type="email"
                required
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary bg-transparent"
              />
            </div>
            <div>
              <input
                type="password"
                required
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary bg-transparent"
              />
            </div>
            <button
              type="submit"
              disabled={isAuthenticating}
              className="w-full bg-text text-background py-3 text-xs font-semibold uppercase tracking-widest hover:bg-primary hover:text-text transition-colors mt-2"
            >
              {isAuthenticating ? "Processing..." : isLogin ? "Sign In" : "Register"}
            </button>
          </form>
          <div className="mt-6 text-center text-sm text-text/70">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => setIsLogin(!isLogin)} className="text-primary underline font-medium hover:text-text">
              {isLogin ? "Create one" : "Sign in"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // VIEW: CUSTOMER DASHBOARD (Logged in)
  // ==========================================
  const totalSpend = orders.reduce((acc, order) => acc + (order.totalAmount || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 border-b border-brand-rose/30 pb-6 gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl tracking-wide mb-2">My Account</h1>
          <p className="text-text/60 text-sm flex items-center gap-2">
            <UserIcon className="w-4 h-4" /> {user.email}
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-xs uppercase tracking-widest border border-text px-4 py-2 hover:bg-text hover:text-background transition-colors"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        {/* Left Sidebar / Quick Stats */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-brand-offwhite p-6 border border-brand-rose/30">
            <h3 className="text-xs uppercase tracking-widest text-text/50 mb-4">Account Summary</h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-text/60 uppercase">Total Orders</p>
                <p className="font-serif text-2xl">{orders.length}</p>
              </div>
              <div>
                <p className="text-xs text-text/60 uppercase">Total Spent</p>
                <p className="font-serif text-2xl">₹{totalSpend.toLocaleString("en-IN")}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Content / Order History */}
        <div className="lg:col-span-3">
          <h2 className="text-lg font-semibold uppercase tracking-wider mb-6 flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" /> Order History
          </h2>

          {loadingOrders ? (
            <div className="py-10 text-center text-text/50">Loading your orders...</div>
          ) : orders.length === 0 ? (
            <div className="bg-brand-ivory p-10 text-center border border-brand-rose/30 border-dashed">
              <p className="text-text/60 mb-4">You haven't placed any orders yet.</p>
              <a href="/shop" className="text-primary underline text-sm uppercase tracking-widest">Start Shopping</a>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => (
                <div key={order.id} className="border border-brand-rose/30 bg-white overflow-hidden">
                  {/* Order Header */}
                  <div className="bg-brand-offwhite px-6 py-4 flex flex-col sm:flex-row justify-between sm:items-center border-b border-brand-rose/30 gap-4">
                    <div className="flex gap-6">
                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-text/50">Order Placed</p>
                        <p className="text-sm font-medium">
                          {order.createdAt ? format(order.createdAt.toDate(), 'dd MMM yyyy') : 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-widest text-text/50">Total</p>
                        <p className="text-sm font-medium">₹{order.totalAmount?.toLocaleString("en-IN")}</p>
                      </div>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-[10px] uppercase tracking-widest text-text/50">Order Reference</p>
                      <p className="font-mono text-xs break-all">{order.id}</p>
                    </div>
                  </div>

                  {/* Order Items & Status */}
                  <div className="p-6 flex flex-col md:flex-row justify-between gap-6">
                    <div className="flex-1 space-y-4">
                      {order.items?.map((item: any, idx: number) => (
                        <div key={idx} className="flex gap-4 items-center">
                          <div className="w-12 h-12 bg-brand-ivory flex items-center justify-center flex-shrink-0 text-text/30 border border-brand-rose/20">
                            <Package className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">{item.name}</p>
                            <p className="text-xs text-text/60">Size: {item.size} • Qty: {item.quantity}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="md:w-48 flex-shrink-0 md:border-l border-brand-rose/30 md:pl-6 flex flex-col justify-center">
                      <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-xs uppercase tracking-widest font-semibold border border-primary/20 mb-3 text-center">
                        {order.orderStatus}
                      </span>
                      <a href="/track-order" className="text-xs text-center border border-text py-2 uppercase tracking-widest hover:bg-text hover:text-background transition-colors">
                        Track Package
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}