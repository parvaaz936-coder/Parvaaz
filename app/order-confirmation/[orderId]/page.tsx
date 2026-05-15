import Link from "next/link";
import { CheckCircle } from "lucide-react";

export default function OrderConfirmationPage({ params }: { params: { orderId: string } }) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-background px-4 py-20">
      <div className="max-w-md w-full bg-brand-offwhite p-8 sm:p-12 text-center border border-brand-rose/30 shadow-sm">
        <CheckCircle className="w-16 h-16 text-brand-sage mx-auto mb-6" strokeWidth={1} />
        <h1 className="font-serif text-3xl tracking-wide mb-4">Order Confirmed</h1>
        <p className="text-text/70 text-sm leading-relaxed mb-6">
          Thank you for shopping with Parvaaz. Your beautiful Chikankari piece is being prepared for flight.
        </p>
        
        <div className="bg-background border border-text/10 p-4 mb-8 text-left">
          <p className="text-xs uppercase tracking-widest text-text/50 mb-1">Order Reference</p>
          <p className="font-mono text-sm break-all">{params.orderId}</p>
        </div>

        <div className="space-y-4">
          <Link href="/track-order" className="block w-full border border-text py-3 text-xs font-semibold uppercase tracking-widest hover:bg-text hover:text-background transition-colors">
            Track Order
          </Link>
          <Link href="/shop" className="block w-full bg-text text-background py-3 text-xs font-semibold uppercase tracking-widest hover:bg-primary hover:text-text transition-colors">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}