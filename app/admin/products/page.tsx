"use client";

import { useState, useEffect } from "react";
import { collection, getDocs, doc, setDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import { Plus, Edit, Trash2, X, UploadCloud } from "lucide-react";
import toast from "react-hot-toast";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "Free Size"];
const CATEGORIES = ["kurtas", "suits", "dupattas", "sarees"];

export default function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [view, setView] = useState<"list" | "form">("list");
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState<any>({
    id: "", name: "", slug: "", category: "kurtas", description: "", price: 0, discountPrice: 0,
    fabric: "", stock: 0, isPublished: true, sizes: [], colors: [""], images: []
  });
  const [imageFiles, setImageFiles] = useState<File[]>([]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    const snap = await getDocs(collection(db, "products"));
    setProducts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    setLoading(false);
  };

  const handleSizeToggle = (size: string) => {
    setFormData((prev: any) => ({
      ...prev,
      sizes: prev.sizes.includes(size) ? prev.sizes.filter((s: string) => s !== size) : [...prev.sizes, size]
    }));
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      let imageUrls = [...formData.images];

      // Upload new images to Firebase Storage
      if (imageFiles.length > 0) {
        for (const file of imageFiles) {
          const storageRef = ref(storage, `products/${Date.now()}_${file.name}`);
          await uploadBytes(storageRef, file);
          const url = await getDownloadURL(storageRef);
          imageUrls.push(url);
        }
      }

      const productDoc = {
        ...formData,
        images: imageUrls,
        price: Number(formData.price),
        discountPrice: formData.discountPrice ? Number(formData.discountPrice) : null,
        stock: Number(formData.stock),
        updatedAt: serverTimestamp(),
      };

      if (!formData.id) {
        productDoc.createdAt = serverTimestamp();
        const newRef = doc(collection(db, "products"));
        await setDoc(newRef, productDoc);
      } else {
        await setDoc(doc(db, "products", formData.id), productDoc, { merge: true });
      }

      toast.success("Product saved successfully!");
      setView("list");
      fetchProducts();
      setImageFiles([]);
    } catch (error) {
      console.error(error);
      toast.error("Error saving product.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      await deleteDoc(doc(db, "products", id));
      toast.success("Product deleted.");
      fetchProducts();
    }
  };

  if (view === "form") {
    return (
      <div className="bg-white p-6 border border-brand-rose/30 shadow-sm rounded-lg max-w-4xl">
        <div className="flex justify-between items-center mb-6 border-b border-brand-rose/30 pb-4">
          <h2 className="font-serif text-2xl">{formData.id ? "Edit Product" : "Add New Product"}</h2>
          <button onClick={() => setView("list")} className="p-2 hover:bg-gray-100 rounded-full"><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={handleSaveProduct} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase text-text/60 mb-1">Name</label>
              <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value, slug: e.target.value.toLowerCase().replace(/ /g, '-') })} className="w-full border p-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs uppercase text-text/60 mb-1">Slug</label>
              <input required value={formData.slug} onChange={e => setFormData({ ...formData, slug: e.target.value })} className="w-full border p-2 text-sm bg-gray-50" />
            </div>
            <div>
              <label className="block text-xs uppercase text-text/60 mb-1">Category</label>
              <select value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} className="w-full border p-2 text-sm">
                {CATEGORIES.map(c => <option key={c} value={c}>{c.toUpperCase()}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase text-text/60 mb-1">Fabric</label>
              <input required value={formData.fabric} onChange={e => setFormData({ ...formData, fabric: e.target.value })} className="w-full border p-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs uppercase text-text/60 mb-1">Price (₹)</label>
              <input type="number" required value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} className="w-full border p-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs uppercase text-text/60 mb-1">Discount Price (₹)</label>
              <input type="number" value={formData.discountPrice} onChange={e => setFormData({ ...formData, discountPrice: e.target.value })} className="w-full border p-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs uppercase text-text/60 mb-1">Stock</label>
              <input type="number" required value={formData.stock} onChange={e => setFormData({ ...formData, stock: e.target.value })} className="w-full border p-2 text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase text-text/60 mb-1">Description</label>
            <textarea required rows={4} value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full border p-2 text-sm" />
          </div>

          <div>
            <label className="block text-xs uppercase text-text/60 mb-2">Available Sizes</label>
            <div className="flex gap-2 flex-wrap">
              {SIZES.map(size => (
                <label key={size} className={`border px-3 py-1 cursor-pointer text-sm ${formData.sizes.includes(size) ? 'bg-primary text-text border-primary' : 'bg-white'}`}>
                  <input type="checkbox" className="hidden" checked={formData.sizes.includes(size)} onChange={() => handleSizeToggle(size)} />
                  {size}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase text-text/60 mb-2">Images</label>
            <div className="flex gap-4 flex-wrap mb-2">
              {formData.images.map((img: string, idx: number) => (
                <div key={idx} className="relative w-20 h-20 border">
                  <img src={img} alt="preview" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => setFormData({ ...formData, images: formData.images.filter((_: any, i: number) => i !== idx) })} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"><X className="w-3 h-3" /></button>
                </div>
              ))}
            </div>
            <input type="file" multiple accept="image/*" onChange={(e) => setImageFiles(Array.from(e.target.files || []))} className="text-sm" />
          </div>

          <div className="flex justify-end gap-4 border-t border-brand-rose/30 pt-4">
            <button type="button" onClick={() => setView("list")} className="px-6 py-2 border text-sm uppercase tracking-wider">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="bg-text text-background px-6 py-2 text-sm uppercase tracking-wider flex items-center gap-2">
              {isSubmitting ? "Saving..." : "Save Product"}
            </button>
          </div>
        </form>
      </div>
    );
  }

  // LIST VIEW
  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="font-serif text-3xl">Products</h1>
        <button onClick={() => { setFormData({ id: "", name: "", slug: "", category: "kurtas", description: "", price: 0, discountPrice: 0, fabric: "", stock: 0, isPublished: true, sizes: [], colors: [""], images: [] }); setImageFiles([]); setView("form"); }} className="bg-primary text-text px-4 py-2 text-sm uppercase tracking-wider font-semibold flex items-center gap-2 rounded">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {loading ? <div>Loading...</div> : (
        <div className="bg-white border border-brand-rose/30 shadow-sm rounded-lg overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-brand-offwhite border-b border-brand-rose/30 text-xs uppercase tracking-widest text-text/60">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-rose/20">
              {products.map(product => (
                <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 flex items-center gap-4">
                    <img src={product.images[0]} alt={product.name} className="w-12 h-16 object-cover rounded border" />
                    <span className="font-medium">{product.name}</span>
                  </td>
                  <td className="p-4 capitalize">{product.category}</td>
                  <td className="p-4">₹{product.price.toLocaleString("en-IN")}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs ${product.stock < 5 ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                      {product.stock} in stock
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button onClick={() => { setFormData(product); setView("form"); }} className="text-blue-600 hover:text-blue-800 p-2"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(product.id)} className="text-red-600 hover:text-red-800 p-2"><Trash2 className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}