"use client";

import React, { useState, useEffect } from "react";
import { api } from "@/lib/api";
import Input from "@/components/form/input/InputField";
import Button from "@/components/ui/button/Button";
import { Modal } from "@/components/ui/modal/index";
import { compressImage } from "@/lib/image";
import { useRole } from "@/context/RoleContext";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

type Supplier = {
  id: string | number;
  name: string;
};

type Category = {
  id: string | number;
  name: string;
};

type ValidationDetail = {
  loc?: (string | number)[];
  msg: string;
  type?: string;
};

function isApiValidationError(err: unknown): err is {
  response: { data: { detail: ValidationDetail[] } };
} {
  return (
    typeof err === "object" &&
    err !== null &&
    "response" in err &&
    Array.isArray(
  typeof (err as { response?: { data?: { detail?: unknown } } }).response?.data?.detail === "object"
    ? (err as { response: { data: { detail: unknown } } }).response.data.detail
    : []
)

  );
}

export default function AddProductModal({ isOpen, onClose, onSuccess }: Props) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    supplier_id: "",
    category_id: "",
    price: 1,
    stock: 0,
    unit: "",
  });
  const { role, supplierId } = useRole();
  const isSupplier = role === "supplier";
  const [images, setImages] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

useEffect(() => {
  if (!isOpen) return;
  if (isSupplier && supplierId) setForm((f) => ({ ...f, supplier_id: String(supplierId) }));

  api.get<Supplier[]>("/suppliers/")
    .then(setSuppliers)
    .catch((err: unknown) => {
      if (err instanceof Error) {
        console.error("Failed to fetch suppliers:", err.message);
      } else {
        console.error("Unknown error while fetching suppliers");
      }
    });

  api.get<Category[]>("/categories/")
    .then(setCategories)
    .catch((err: unknown) => {
      if (err instanceof Error) {
        console.error("Failed to fetch categories:", err.message);
      } else {
        console.error("Unknown error while fetching categories");
      }
    });

}, [isOpen, isSupplier, supplierId]);


  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        type === "number"
          ? value === ""
            ? ""
            : Number(value)
          : value,
    }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, 8);
    setImages(await Promise.all(files.map((f) => compressImage(f))));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    formData.append("name", form.name);
    formData.append("description", form.description);
    formData.append("supplier_id", String(form.supplier_id));
    formData.append("price", String(form.price));
    formData.append("stock", String(form.stock));
    formData.append("unit", form.unit);
    if (form.category_id.trim()) {
      formData.append("category_id", form.category_id);
    }
    // The first photo is the cover and goes with the product; the rest are
    // uploaded one per request to stay under serverless body-size limits.
    if (images[0]) {
      formData.append("image", images[0]);
    }

    try {
      const created = await api.post<{ id: number }>("/products/", formData);
      for (const extra of images.slice(1)) {
        const f = new FormData();
        f.append("image", extra);
        await api.post(`/products/${created.id}/images`, f).catch((e) => console.error("Extra photo failed:", e));
      }
      onSuccess();
      onClose();
      setForm({
        name: "",
        description: "",
        supplier_id: "",
        category_id: "",
        price: 1,
        stock: 0,
        unit: "",
      });
      setImages([]);
    } catch (err: unknown) {
      console.error("❌ Failed to add product:", err);

      if (isApiValidationError(err)) {
        const details = err.response.data.detail;
        const formatted = details
          .map((d) => `${d.loc?.join(".")}: ${d.msg}`)
          .join("\n");
        alert("Validation failed:\n" + formatted);
      } else if (err instanceof Error) {
        alert("Unexpected error: " + err.message);
      } else {
        alert("Unexpected unknown error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Add Product</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input name="name" placeholder="Product Name" value={form.name} onChange={handleChange} required />
          <Input name="description" placeholder="Description" value={form.description} onChange={handleChange} required />

          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-white/80">Supplier</label>
            <select
              name="supplier_id"
              value={form.supplier_id}
              onChange={handleChange}
              required
              disabled={isSupplier}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm shadow-sm disabled:opacity-60 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
            >
              <option value="">Select Supplier</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-white/80">Category</label>
            <select
              name="category_id"
              value={form.category_id}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm shadow-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white"
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <Input name="price" type="number" step={0.01} placeholder="Price" value={form.price} onChange={handleChange} required />
          <Input name="stock" type="number" placeholder="Stock" value={form.stock} onChange={handleChange} required />
          <Input name="unit" placeholder="Unit" value={form.unit} onChange={handleChange} required />

          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700 dark:text-white/80">Photos (the first is the cover, up to 8)</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              required
              className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-600"
            />
            {images.length > 1 && <p className="mt-1 text-xs text-gray-500">{images.length} photos selected</p>}
          </div>

          <div className="pt-2 text-right">
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Add Product"}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
