"use client";

import { useState, useEffect } from "react";
import { collection, getDocs, doc, updateDoc, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { format } from "date-fns";
import { Edit, Save, Truck, X } from "lucide-react";
import toast from "react-hot-toast";

const STATUSES = ["Placed", "Confirmed", "Packed", "Shipped", "Out for Delivery", "Delivered", "Cancelled"];

export default function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ orderStatus: "", courierName: "", trackingNumber: "" });

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    // Note: To use orderBy "createdAt", you need a Firestore index. Fetching all and sorting in memory for simplicity here.
    const snap = await getDocs(collection(db, "orders"));
    const fetched = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    fetched.sort((a: any, b: any) => b.createdAt?.toMillis() - a.createdAt?.toMillis());
    setOrders(fetched);
    setLoading(false);
  };

  const handleUpdateOrder = async (id: string) => {
    try {
      await updateDoc(doc(db, "orders", id), {
        orderStatus: editForm.orderStatus,
        courierName: editForm.courierName || null,
        trackingNumber: editForm.trackingNumber || null,
      });
      toast.success("Order updated successfully!");
      setEditingId(null);
      fetchOrders();
    } catch (error) {
      toast.error("Failed to update order");
    }
  };

  if (loading) return <div>Loading orders...</div>;

  return (
    <div>
      <h1 className="font-serif text-3xl mb-8">Manage Orders</h1>

      <div className="bg-white border border-brand-rose/30 shadow-sm rounded-lg overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-brand-offwhite border-b border-brand-rose/30 text-xs uppercase tracking-widest text-text/60">
            <tr>
              <th className="p-4">Order Info</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Total</th>
              <th className="p-4">Status & Tracking</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-rose/20">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50 transition-colors align-top">
                <td className="p-4">
                  <p className="font-mono text-xs">{order.id}</p>
                  <p className="text-xs text-text/60 mt-1">{order.createdAt ? format(order.createdAt.toDate(), 'dd MMM yyyy, HH:mm') : 'N/A'}</p>
                  <div className="mt-2 text-xs">
                    {order.items?.map((item: any, i: number) => (
                      <div key={i} className="text-text/80 truncate max-w-[200px]">
                        {item.quantity}x {item.name} ({item.size})
                      </div>
                    ))}
                  </div>
                </td>
                <td className="p-4">
                  <p className="font-medium">{order.customerInfo?.fullName}</p>
                  <p className="text-xs text-text/60">{order.customerInfo?.email}</p>
                  <p className="text-xs text-text/60">{order.customerInfo?.phone}</p>
                </td>
                <td className="p-4">
                  <p className="font-medium">₹{order.totalAmount?.toLocaleString("en-IN")}</p>
                  <p className={`text-[10px] uppercase tracking-wider font-semibold mt-1 ${order.paymentStatus === "Paid" ? "text-green-600" : "text-amber-600"}`}>
                    {order.paymentMethod.toUpperCase()} • {order.paymentStatus}
                  </p>
                </td>
                <td className="p-4">
                  {editingId === order.id ? (
                    <div className="space-y-2">
                      <select value={editForm.orderStatus} onChange={e => setEditForm({...editForm, orderStatus: e.target.value})} className="w-full border p-1 text-xs">
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      <input placeholder="Courier Name" value={editForm.courierName} onChange={e => setEditForm({...editForm, courierName: e.target.value})} className="w-full border p-1 text-xs" />
                      <input placeholder="Tracking Number" value={editForm.trackingNumber} onChange={e => setEditForm({...editForm, trackingNumber: e.target.value})} className="w-full border p-1 text-xs" />
                    </div>
                  ) : (
                    <div>
                      <span className="inline-block px-2 py-1 bg-primary/10 text-primary text-xs uppercase font-semibold border border-primary/20 rounded">
                        {order.orderStatus}
                      </span>
                      {(order.trackingNumber || order.courierName) && (
                        <div className="mt-2 text-xs text-text/70 flex flex-col gap-1">
                          <span className="flex items-center gap-1"><Truck className="w-3 h-3"/> {order.courierName}</span>
                          <span className="font-mono">{order.trackingNumber}</span>
                        </div>
                      )}
                    </div>
                  )}
                </td>
                <td className="p-4 text-right">
                  {editingId === order.id ? (
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setEditingId(null)} className="text-gray-500 hover:text-gray-700 p-1"><X className="w-5 h-5"/></button>
                      <button onClick={() => handleUpdateOrder(order.id)} className="text-green-600 hover:text-green-800 p-1"><Save className="w-5 h-5"/></button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => {
                        setEditingId(order.id);
                        setEditForm({ orderStatus: order.orderStatus, courierName: order.courierName || "", trackingNumber: order.trackingNumber || "" });
                      }} 
                      className="text-blue-600 hover:text-blue-800 p-2 border border-blue-200 rounded text-xs flex items-center gap-1 ml-auto"
                    >
                      <Edit className="w-3 h-3" /> Edit
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}