"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import SupplierLocationField, {
  EMPTY_LOCATION,
  hasLocation,
  locationPayload,
  validateLocation,
  type LocationValue,
} from "@/components/suppliers/SupplierLocationField";

export default function AddSupplierPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", contact_email: "", phone_number: "" });
  const [location, setLocation] = useState<LocationValue>(EMPTY_LOCATION);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const locError = validateLocation(location);
    if (locError) return setError(locError);
    setSaving(true);
    try {
      const created = await api.post<{ id: number }>("/suppliers/", form);
      if (hasLocation(location)) {
        try {
          await api.put(`/supplier-locations/${created.id}`, locationPayload(location));
        } catch (locErr) {
          alert(
            "Supplier was added, but saving the pickup location failed: " +
              (locErr instanceof Error ? locErr.message : "unknown error") +
              "\nYou can set it again from Edit."
          );
        }
      }
      router.push("/suppliers");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add the supplier");
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
      <Link href="/suppliers" className="text-sm font-semibold text-brand-500 hover:text-brand-600">
        &larr; Back to suppliers
      </Link>
      <h1 className="mb-1 mt-3 text-2xl font-extrabold text-gray-900 dark:text-white/90">Add Supplier</h1>
      <p className="mb-6 text-sm text-gray-500">
        Add the business and drop a pin on its pickup spot. After saving you can invite them to manage their own products from Admin Invites.
      </p>

      <form onSubmit={submit} className="space-y-6">
        <div className="grid gap-4 rounded-2xl border border-[#E9E3D3] bg-white p-5 shadow-[0_2px_10px_rgba(60,45,10,0.09)] sm:grid-cols-3 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="sm:col-span-3">
            <Label>Supplier name <span className="text-error-500">*</span></Label>
            <Input placeholder="Supplier name" value={form.name} onChange={set("name")} required />
          </div>
          <div className="sm:col-span-2">
            <Label>Email <span className="text-error-500">*</span></Label>
            <Input type="email" placeholder="supplier@example.com" value={form.contact_email} onChange={set("contact_email")} required />
          </div>
          <div>
            <Label>Phone number <span className="text-error-500">*</span></Label>
            <Input placeholder="Phone number" value={form.phone_number} onChange={set("phone_number")} required />
          </div>
        </div>

        <div className="rounded-2xl border border-[#E9E3D3] bg-white p-5 shadow-[0_2px_10px_rgba(60,45,10,0.09)] dark:border-gray-800 dark:bg-white/[0.03]">
          <SupplierLocationField value={location} onChange={setLocation} mapHeight={420} />
        </div>

        {error && <p className="rounded-xl bg-berry-soft px-4 py-2 text-sm text-berry">{error}</p>}

        <div className="flex justify-end gap-3">
          <Link
            href="/suppliers"
            className="rounded-xl border border-[#D8D0BC] bg-white px-5 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Add Supplier"}
          </Button>
        </div>
      </form>
    </div>
  );
}
