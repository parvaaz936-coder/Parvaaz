"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { IndianRupee, ShoppingBag, ShoppingCart, AlertCircle } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalRevenue: 0, totalOrders: 0, totalProducts: 0 });
  const [lowStock, setLowStock] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const ordersSnap = await getDocs(collection(db, "orders"));
        const productsSnap = await getDocs(collection(db, "products"));

        let rev = 0;
        ordersSnap.forEach((doc) => {
          rev += doc.data().totalAmount || 0;
        });

        const lowStockItems: any[] = [];
        productsSnap.forEach((doc) => {
          const data = doc.data();
          if (data.stock < 5) lowStockItems.push({ id: doc.id, ...data });
        });

        setStats({
          totalRevenue: rev,
          totalOrders: ordersSnap.size,
          totalProducts: productsSnap.size,
        });
        setLowStock(lowStockItems);
      } catch (error) {
        console.error("Error fetching admin stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;

  const statCards = [
    { title: "Total Revenue", value: `₹${stats.totalRevenue.toLocaleString("en-IN")}`, icon: IndianRupee },
    { title: "Total Orders", value: stats.totalOrders, icon: ShoppingCart },
    { title: "Total Products", value: stats.totalProducts, icon: ShoppingBag },
  ];

  return (
    <div>
      <h1 className="font-serif text-3xl mb-8">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="bg-white p-6 border border-brand-rose/30 shadow-sm rounded-lg flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-text/60 uppercase tracking-wider">{stat.title}</p>
                <p className="text-2xl font-serif">{stat.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-brand-rose/30 shadow-sm rounded-lg p-6">
        <h2 className="text-lg font-semibold flex items-center gap-2 mb-4 border-b border-brand-rose/30 pb-4">
          <AlertCircle className="w-5 h-5 text-red-500" /> Low Stock Alerts
        </h2>
        {lowStock.length === 0 ? (
          <p className="text-text/60 text-sm">All products are well stocked.</p>
        ) : (
          <div className="space-y-4">
            {lowStock.map((item) => (
              <div key={item.id} className="flex justify-between items-center bg-red-50 p-4 border border-red-100 rounded">
                <div className="flex items-center gap-4">
                  <img src={item.images?.[0] || ""} alt={item.name} className="w-10 h-10 object-cover rounded" />
                  <p className="text-sm font-medium">{item.name}</p>
                </div>
                <p className="text-sm text-red-600 font-bold">Only {item.stock} left in stock</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}