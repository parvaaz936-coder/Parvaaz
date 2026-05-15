"use client";

import { useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Package, CheckCircle2, Box, Truck, MapPin, Home } from "lucide-react";
import toast from "react-hot-toast";

const STATUS_STEPS = [
  { id: "Placed", label: "Order Placed", icon: Package },
  { id: "Confirmed", label: "Confirmed", icon: CheckCircle2 },
  { id: "Packed", label: "Packed", icon: Box },
  { id: "Shipped", label: "Shipped", icon: Truck },
  { id: "Out for Delivery", label: "Out for Delivery", icon: MapPin },
  { id: "Delivered", label: "Delivered", icon: Home },
];

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId || !phone) {
      toast.error("Please enter both Order ID and Phone Number.");
      return;
    }

    setIsLoading(true);
    setOrder(null);

    try {
      const orderRef = doc(db, "orders", orderId.trim());
      const orderSnap = await getDoc(orderRef);

      if (orderSnap.exists()) {
        const data = orderSnap.data();
        if (data.customerInfo?.phone === phone.trim()) {
          setOrder({ id: orderSnap.id, ...data });
          toast.success("Order found!");
        } else {
          toast.error("Phone number does not match our records for this order.");
        }
      } else {
        toast.error("Order not found. Please check the Order ID.");
      }
    } catch (error) {
      console.error("Error fetching order:", error);
      toast.error("Failed to fetch order details.");
    } finally {
      setIsLoading(false);
    }
  };

  const getCurrentStepIndex = (status: string) => {
    const index = STATUS_STEPS.findIndex((step) => step.id === status);
    // Default to 0 if not found, or cap at max length
    return index === -1 ? 0 : index;
  };

  return (
    <div className="min-h-[70vh] bg-background py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="font-serif text-3xl sm:text-4xl tracking-wide mb-4">Track Your Flight</h1>
          <p className="text-text/70 text-sm">Enter your Order Reference ID and phone number to track your package.</p>
        </div>

        {/* Tracking Form */}
        <div className="bg-brand-offwhite p-6 sm:p-8 border border-brand-rose/30 shadow-sm mb-12">
          <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              placeholder="Order ID (e.g. 5xYz...)"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              className="flex-1 border border-text/20 p-3 text-sm focus:outline-none focus:border-primary bg-transparent"
            />
            <input
              type="text"
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="flex-1 border border-text/20 p-3 text-sm focus:outline-none focus:border-primary bg-transparent"
            />
            <button
              type="submit"
              disabled={isLoading}
              className="bg-text text-background px-8 py-3 text-xs font-semibold uppercase tracking-widest hover:bg-primary hover:text-text transition-colors flex items-center justify-center gap-2 min-w-[140px]"
            >
              {isLoading ? "Searching..." : <><Search className="w-4 h-4" /> Track</>}
            </button>
          </form>
        </div>

        {/* Tracking Results Visualizer */}
        <AnimatePresence>
          {order && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white p-6 sm:p-10 border border-brand-rose/30 shadow-sm"
            >
              <div className="flex justify-between items-end mb-8 border-b border-brand-rose/30 pb-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-text/50 mb-1">Order Status</p>
                  <h2 className="font-serif text-2xl tracking-wide">{order.orderStatus}</h2>
                </div>
                <div className="text-right">
                  <p className="text-xs uppercase tracking-widest text-text/50 mb-1">Total Amount</p>
                  <p className="font-serif text-xl">₹{order.totalAmount?.toLocaleString("en-IN")}</p>
                </div>
              </div>

              {/* Timeline UI */}
              <div className="relative py-8">
                {/* Connecting Line Background */}
                <div className="absolute top-1/2 left-0 w-full h-[2px] bg-brand-rose/30 -translate-y-1/2 hidden sm:block z-0" />
                
                {/* Active Connecting Line */}
                <div 
                  className="absolute top-1/2 left-0 h-[2px] bg-primary -translate-y-1/2 hidden sm:block z-0 transition-all duration-1000"
                  style={{ width: `${(getCurrentStepIndex(order.orderStatus) / (STATUS_STEPS.length - 1)) * 100}%` }}
                />

                <div className="flex flex-col sm:flex-row justify-between relative z-10 gap-8 sm:gap-0">
                  {STATUS_STEPS.map((step, index) => {
                    const isActive = index <= getCurrentStepIndex(order.orderStatus);
                    const isCurrent = index === getCurrentStepIndex(order.orderStatus);
                    const Icon = step.icon;

                    return (
                      <div key={step.id} className="flex sm:flex-col items-center gap-4 sm:gap-2 relative">
                        {/* Mobile Vertical Line */}
                        {index !== STATUS_STEPS.length - 1 && (
                          <div className={`absolute left-5 top-10 bottom-[-32px] w-[2px] sm:hidden ${isActive ? "bg-primary" : "bg-brand-rose/30"}`} />
                        )}

                        <div 
                          className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-500 border-2 ${
                            isActive 
                              ? "bg-primary border-primary text-text" 
                              : "bg-background border-brand-rose/50 text-text/30"
                          } ${isCurrent ? "ring-4 ring-primary/20" : ""}`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="sm:text-center">
                          <p className={`text-xs uppercase tracking-wider font-semibold ${isActive ? "text-text" : "text-text/40"}`}>
                            {step.label}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Courier Information (If Shipped) */}
              {(order.trackingNumber || order.courierName) && (
                <div className="mt-8 bg-brand-offwhite p-4 text-sm border border-brand-rose/30 flex flex-col sm:flex-row justify-between items-start sm:items-center">
                  <div>
                    <span className="text-text/60">Courier Partner:</span>{" "}
                    <span className="font-semibold">{order.courierName || "N/A"}</span>
                  </div>
                  <div className="mt-2 sm:mt-0">
                    <span className="text-text/60">Tracking Number:</span>{" "}
                    <span className="font-mono bg-white px-2 py-1 border border-text/10">{order.trackingNumber}</span>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}