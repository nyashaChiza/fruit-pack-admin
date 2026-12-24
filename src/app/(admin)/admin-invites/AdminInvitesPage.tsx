"use client";

import React, { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";

type Invite = { id: number; label: string | null; email: string | null; role: string; supplier_name: string | null; status: string; expires_at: string; created: string; used_at: string | null };

const STATUS_CLS: Record<string, string> = {
  pending: "bg-brand-50 text-brand-600",
  used: "bg-gray-100 text-gray-600",
  expired: "bg-citrus-soft text-citrus-text",
  revoked: "bg-berry-soft text-berry",
};

function randomKey() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const buf = new Uint32Array(10);
  crypto.getRandomValues(buf);
  return Array.from(buf, (n) => chars[n % chars.length]).join("");
}

export default function AdminInvitesPage() {
  const [invites, setInvites] = useState<Invite[]>([]);
  const [code, setCode] = useState("");
  const [label, setLabel] = useState("");
  const [email, setEmail] = useState("");
  const [hours, setHours] = useState("24");
  const [role, setRole] = useState<"admin" | "supplier">("admin");
  const [supplierId, setSupplierId] = useState("");
  const [suppliers, setSuppliers] = useState<{ id: number; name: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // The link is only available right after creation (the server keeps a hash only).
  const [created, setCreated] = useState<{ link: string; code: string; email: string; sent: boolean; mailError: string | null } | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(() => {
    api.get<Invite[]>("/admin-invites").then(setInvites).catch((e: Error) => setError(e.message));
  }, []);
  useEffect(load, [load]);
  useEffect(() => {
    api.get<{ id: number; name: string }[]>("/suppliers/").then(setSuppliers).catch(() => {});
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await api.post<{ token: string; email_sent: boolean; email_error: string | null }>("/admin-invites", {
        code,
        email,
        link_base: window.location.origin,
        label: label || null,
        expires_hours: Number(hours) || 24,
        role,
        supplier_id: role === "supplier" ? Number(supplierId) : null,
      });
      setCreated({
        link: `${window.location.origin}/create-admin/${res.token}`,
        code,
        email,
        sent: res.email_sent,
        mailError: res.email_error,
      });
      setCopied(false);
      setCode("");
      setLabel("");
      setEmail("");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the invite");
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (id: number) => {
    if (!confirm("Revoke this invite? The link will stop working.")) return;
    await api.delete(`/admin-invites/${id}`).catch((e: Error) => setError(e.message));
    load();
  };

  const copy = async () => {
    if (!created) return;
    await navigator.clipboard.writeText(created.link);
    setCopied(true);
  };

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <h1 className="mb-1 text-2xl font-extrabold text-gray-900 dark:text-white/90">Admin Invites</h1>
      <p className="mb-6 text-sm text-gray-500">
        Create a one-time link that lets someone set up an admin account. Share the link and the key separately.
        Opening the link asks for the key; reloading the page locks it again; the link stops working once an account is created.
      </p>

      {error && <p className="mb-4 rounded-xl bg-berry-soft px-4 py-2 text-sm text-berry">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <form onSubmit={create} className="space-y-4 rounded-2xl border border-[#E9E3D3] bg-white p-5 shadow-[0_2px_10px_rgba(60,45,10,0.09)] dark:border-gray-800 dark:bg-white/[0.03]">
          <div>
            <Label>Account type</Label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "admin" | "supplier")}
              className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="admin">Admin: full access</option>
              <option value="supplier">Supplier: manages own products and location</option>
            </select>
          </div>
          {role === "supplier" && (
            <div>
              <Label>Supplier <span className="text-error-500">*</span></Label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                <option value="">Select supplier</option>
                {suppliers.map((sp) => (
                  <option key={sp.id} value={sp.id}>{sp.name}</option>
                ))}
              </select>
            </div>
          )}
          <div>
            <Label>Key (min. 6 characters) <span className="text-error-500">*</span></Label>
            <div className="flex gap-2">
              <Input value={code} onChange={(e) => setCode(e.target.value)} required />
              <button type="button" onClick={() => setCode(randomKey())} className="shrink-0 rounded-xl border border-[#D8D0BC] px-3 text-sm font-bold text-gray-700 hover:bg-gray-50">
                Generate
              </button>
            </div>
          </div>
          <div>
            <Label>Email to send the link to <span className="text-error-500">*</span></Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required />
          </div>
          <div>
            <Label>Note (who is this for?)</Label>
            <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. Thabo - ops" />
          </div>
          <div>
            <Label>Expires after (hours, max 168)</Label>
            <Input type="number" min="1" max="168" value={hours} onChange={(e) => setHours(e.target.value)} />
          </div>
          <Button className="w-full" size="sm" type="submit" disabled={busy || code.length < 6 || !email || (role === "supplier" && !supplierId)}>
            {busy ? "Creating and emailing..." : "Create and email link"}
          </Button>
        </form>

        <div className="space-y-4">
          {created && (
            <div className="rounded-2xl border border-brand-500 bg-brand-50 p-5 ring-[3px] ring-brand-500/25">
              <div className="mb-1 text-sm font-bold text-brand-800">
                {created.sent ? `Link emailed to ${created.email}` : "Link created, but the email could not be sent"}
              </div>
              {created.mailError && <p className="mb-2 text-xs font-semibold text-berry">{created.mailError}</p>}
              <p className="mb-3 text-xs text-gray-600">The email has the link only. Give them the key separately. This link can&apos;t be shown again; if you lose it, revoke the invite and make a new one.</p>
              <div className="break-all rounded-xl bg-white p-3 text-sm text-gray-800">{created.link}</div>
              <div className="mt-3 flex items-center gap-3 text-sm">
                <button onClick={copy} className="rounded-xl bg-brand-500 px-4 py-2 font-bold text-white hover:bg-brand-600">
                  {copied ? "Copied" : "Copy link"}
                </button>
                <span className="text-gray-600">Key: <strong className="font-mono">{created.code}</strong></span>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-[#E9E3D3] bg-white shadow-[0_2px_10px_rgba(60,45,10,0.09)] dark:border-gray-800 dark:bg-white/[0.03]">
            {invites.length === 0 ? (
              <p className="p-5 text-sm text-gray-500">No invites yet.</p>
            ) : (
              <ul className="divide-y divide-[#E9E3D3] dark:divide-gray-800">
                {invites.map((i) => (
                  <li key={i.id} className="flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-gray-800 dark:text-white/90">{i.label || i.email || `Invite #${i.id}`}
                        <span className="ml-2 text-xs font-normal text-gray-500">
                          {i.role === "supplier" ? `Supplier${i.supplier_name ? `: ${i.supplier_name}` : ""}` : "Admin"}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500">
                        {i.email ? `${i.email} · ` : ""}
                        {i.status === "used" && i.used_at
                          ? `Used ${new Date(i.used_at).toLocaleString()}`
                          : `Expires ${new Date(i.expires_at).toLocaleString()}`}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_CLS[i.status] ?? ""}`}>{i.status}</span>
                      {i.status === "pending" && (
                        <button onClick={() => revoke(i.id)} className="text-xs font-bold text-berry hover:underline">Revoke</button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
