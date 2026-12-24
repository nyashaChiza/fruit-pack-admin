"use client";

import React, { useEffect, useState } from "react";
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

type Supplier = { id: number; name: string; contact_email: string; phone_number: string | null };
type Loc = { address: string | null; latitude: number; longitude: number };

export default function MyBusinessPage() {
  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [form, setForm] = useState({ name: "", contact_email: "", phone_number: "" });
  const [location, setLocation] = useState<LocationValue>(EMPTY_LOCATION);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const s = await api.get<Supplier>("/suppliers/me");
        setSupplier(s);
        setForm({ name: s.name, contact_email: s.contact_email ?? "", phone_number: s.phone_number ?? "" });
        // 404 just means no pickup location has been set yet.
        await api
          .get<Loc>(`/supplier-locations/${s.id}`)
          .then((l) => setLocation({ address: l.address ?? "", latitude: String(l.latitude), longitude: String(l.longitude) }))
          .catch(() => setLocation(EMPTY_LOCATION));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not load your business");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplier) return;
    setError(null);
    setSaved(false);
    const locError = validateLocation(location);
    if (locError) return setError(locError);
    setSaving(true);
    try {
      await api.put("/suppliers/me", { ...form, phone_number: form.phone_number || null });
      if (hasLocation(location)) await api.put(`/supplier-locations/${supplier.id}`, locationPayload(location));
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setSaved(false);
    setForm((f) => ({ ...f, [k]: e.target.value }));
  };

  if (loading) return <p className="p-6 text-gray-500">Loading...</p>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
      <h1 className="mb-1 text-2xl font-extrabold text-gray-900 dark:text-white/90">My Business</h1>
      <p className="mb-6 text-sm text-gray-500">
        Your details and the pickup location drivers go to. Keep the pin accurate so drivers and customers get good arrival estimates.
      </p>
      {!supplier ? (
        <p className="rounded-xl bg-berry-soft px-4 py-2 text-sm text-berry">{error ?? "No business is linked to this account."}</p>
      ) : (
        <form onSubmit={save} className="space-y-5">
          <div>
            <Label>Business name <span className="text-error-500">*</span></Label>
            <Input value={form.name} onChange={set("name")} required />
          </div>
          <div>
            <Label>Contact email</Label>
            <Input type="email" value={form.contact_email} onChange={set("contact_email")} />
          </div>
          <div>
            <Label>Phone number</Label>
            <Input value={form.phone_number} onChange={set("phone_number")} />
          </div>
          <div>
            <Label>Pickup location</Label>
            <SupplierLocationField value={location} onChange={(v) => { setSaved(false); setLocation(v); }} />
          </div>
          {error && <p className="rounded-xl bg-berry-soft px-4 py-2 text-sm text-berry">{error}</p>}
          {saved && <p className="rounded-xl bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-600">Saved.</p>}
          <Button className="w-full" size="sm" type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </Button>
        </form>
      )}
    </div>
  );
}
