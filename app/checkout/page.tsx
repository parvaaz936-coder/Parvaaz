"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import toast from "react-hot-toast";
import { useCartStore } from "@/lib/store/cartStore";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

const checkoutSchema = z.object({
  fullName: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Valid phone number required"),
  address: z.string().min(5, "Address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  pincode: z.string().length(6, "Pincode must be 6 digits"),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

// Utility to load Razorpay script
const loadRazorpay = () => {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getCartTotal, clearCart } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">("razorpay");
  const [isProcessing, setIsProcessing] = useState(false);
  const [coupon, setCoupon] = useState("");

  const { subtotal, gst, total } = getCartTotal();
  // Flat ₹100 shipping or free above ₹1999
  const shipping = total > 1999 ? 0 : 100;
  const finalTotal = total + shipping;

  const { register, handleSubmit, formState: { errors } } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
  });

  useEffect(() => {
    setMounted(true);
    if (items.length === 0) {
      router.push("/shop");
    }
  }, [items, router]);

  if (!mounted || items.length === 0) return null;

  const saveOrderToFirebase = async (data: CheckoutFormData, paymentStatus: string, orderId?: string) => {
    const orderRef = await addDoc(collection(db, "orders"), {
      customerInfo: data,
      items: items.map(i => ({ id: i.id, name: i.name, size: i.selectedSize, quantity: i.quantity, price: i.discountPrice || i.price })),
      subtotal, gst, shipping, totalAmount: finalTotal,
      paymentMethod,
      paymentStatus,
      orderStatus: "Placed",
      razorpayOrderId: orderId || null,
      createdAt: serverTimestamp(),
    });
    return orderRef.id;
  };

  const onSubmit = async (data: CheckoutFormData) => {
    setIsProcessing(true);

    if (paymentMethod === "cod") {
      try {
        const orderId = await saveOrderToFirebase(data, "Pending");
        clearCart();
        router.push(`/order-confirmation/${orderId}`);
      } catch (error) {
        toast.error("Failed to place order.");
        setIsProcessing(false);
      }
      return;
    }

    // Razorpay Flow
    const res = await loadRazorpay();
    if (!res) {
      toast.error("Razorpay SDK failed to load. Check your connection.");
      setIsProcessing(false);
      return;
    }

    try {
      const orderRes = await fetch("/api/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: finalTotal }),
      });
      const orderData = await orderRes.json();

      if (orderData.error) throw new Error(orderData.error);

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Parvaaz Chikankari",
        description: "Order Payment",
        order_id: orderData.id,
        handler: async function (response: any) {
          try {
            const fbOrderId = await saveOrderToFirebase(data, "Paid", response.razorpay_order_id);
            clearCart();
            router.push(`/order-confirmation/${fbOrderId}`);
          } catch (e) {
            toast.error("Payment successful, but order saving failed. Contact support.");
          }
        },
        prefill: { name: data.fullName, email: data.email, contact: data.phone },
        theme: { color: "#E8C4B8" }, // Brand Rose
      };

      const paymentObject = new (window as any).Razorpay(options);
      paymentObject.open();
    } catch (error) {
      toast.error("Payment initialization failed.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 bg-background">
      <h1 className="font-serif text-3xl sm:text-4xl tracking-wide mb-10 border-b border-brand-rose/30 pb-4">Checkout</h1>
      
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Left: Form */}
        <div className="w-full lg:w-3/5">
          <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Contact & Shipping */}
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider mb-4">Shipping Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <input {...register("fullName")} placeholder="Full Name" className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary bg-transparent" />
                  {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
                </div>
                <div>
                  <input {...register("email")} placeholder="Email Address" className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary bg-transparent" />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <input {...register("phone")} placeholder="Phone Number" className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary bg-transparent" />
                  {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
                </div>
                <div className="md:col-span-2">
                  <input {...register("address")} placeholder="Street Address" className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary bg-transparent" />
                  {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
                </div>
                <div>
                  <input {...register("city")} placeholder="City" className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary bg-transparent" />
                  {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>}
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <input {...register("state")} placeholder="State" className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary bg-transparent" />
                    {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state.message}</p>}
                  </div>
                  <div className="flex-1">
                    <input {...register("pincode")} placeholder="PIN Code" className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary bg-transparent" />
                    {errors.pincode && <p className="text-red-500 text-xs mt-1">{errors.pincode.message}</p>}
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Selection */}
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider mb-4">Payment Method</h2>
              <div className="space-y-3">
                <label className={`flex items-center p-4 border cursor-pointer transition-colors ${paymentMethod === "razorpay" ? "border-primary bg-primary/5" : "border-text/20"}`}>
                  <input type="radio" name="payment" value="razorpay" checked={paymentMethod === "razorpay"} onChange={() => setPaymentMethod("razorpay")} className="mr-3 accent-primary" />
                  <span className="text-sm tracking-wide">Pay Online (UPI, Cards, Netbanking)</span>
                </label>
                <label className={`flex items-center p-4 border cursor-pointer transition-colors ${paymentMethod === "cod" ? "border-primary bg-primary/5" : "border-text/20"}`}>
                  <input type="radio" name="payment" value="cod" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} className="mr-3 accent-primary" />
                  <span className="text-sm tracking-wide">Cash on Delivery (COD)</span>
                </label>
              </div>
            </div>
          </form>
        </div>

        {/* Right: Order Summary */}
        <div className="w-full lg:w-2/5">
          <div className="bg-brand-offwhite p-6 border border-brand-rose/30 sticky top-24">
            <h2 className="font-serif text-2xl tracking-wide mb-6">Order Summary</h2>
            
            <div className="space-y-4 mb-6 max-h-60 overflow-y-auto scrollbar-hide pr-2">
              {items.map((item) => (
                <div key={item.cartItemId} className="flex gap-4">
                  <div className="relative w-16 h-20 flex-shrink-0 border border-brand-rose/20">
                    <Image src={item.images[0]} alt={item.name} fill className="object-cover" />
                    <span className="absolute -top-2 -right-2 bg-text text-background text-[10px] w-5 h-5 flex items-center justify-center rounded-full z-10">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex flex-col justify-center flex-1">
                    <h3 className="text-sm line-clamp-1">{item.name}</h3>
                    <p className="text-xs text-text/60 mt-1">Size: {item.selectedSize}</p>
                  </div>
                  <div className="font-serif text-lg self-center">
                    ₹{((item.discountPrice || item.price) * item.quantity).toLocaleString("en-IN")}
                  </div>
                </div>
              ))}
            </div>

            {/* Discount Code */}
            <div className="flex gap-2 mb-6 border-y border-brand-rose/30 py-4">
              <input type="text" placeholder="Coupon code" value={coupon} onChange={(e) => setCoupon(e.target.value)} className="flex-1 border border-text/20 px-3 py-2 text-sm focus:outline-none focus:border-primary bg-transparent" />
              <button className="bg-text text-background px-4 text-xs uppercase tracking-widest hover:bg-primary hover:text-text transition-colors">Apply</button>
            </div>

            {/* Totals */}
            <div className="space-y-3 text-sm mb-6">
              <div className="flex justify-between text-text/80"><span>Subtotal</span><span>₹{subtotal.toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between text-text/80"><span>Estimated GST (5%)</span><span>₹{gst.toLocaleString("en-IN")}</span></div>
              <div className="flex justify-between text-text/80"><span>Shipping</span><span>{shipping === 0 ? "Free" : `₹${shipping}`}</span></div>
            </div>
            <div className="flex justify-between font-serif text-2xl border-t border-brand-rose/30 pt-4 mb-8">
              <span>Total</span><span>₹{finalTotal.toLocaleString("en-IN")}</span>
            </div>

            <button 
              type="submit" 
              form="checkout-form"
              disabled={isProcessing}
              className="w-full bg-text text-background py-4 text-sm font-semibold uppercase tracking-widest hover:bg-primary hover:text-text transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
            >
              {isProcessing ? "Processing..." : `Complete Order • ₹${finalTotal.toLocaleString("en-IN")}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}