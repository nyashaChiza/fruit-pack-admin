"use client";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import Link from "next/link";
import React, { useState } from "react";
import { api } from "@/lib/api";

// The unlock key lives only in this component's memory. Reloading the page
// throws it away, so the screen locks again and the key must be re-entered.
// It is never written to storage or put in the URL.
export default function CreateAdminForm({ token }: { token: string }) {
  const [code, setCode] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [kind, setKind] = useState<{ role: string; supplier: string | null }>({ role: "admin", supplier: null });
  const [done, setDone] = useState<string | null>(null);
  const [form, setForm] = useState({ full_name: "", username: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const unlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await api.post<{ role: string; supplier_name: string | null }>("/admin-invites/unlock", { token, code }, false);
      setKind({ role: res.role, supplier: res.supplier_name });
      setUnlocked(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not unlock");
    } finally {
      setBusy(false);
    }
  };

  const register = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await api.post<{ username: string }>("/admin-invites/register", { token, code, ...form }, false);
      setDone(res.username);
      setUnlocked(false);
      setCode("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the account");
    } finally {
      setBusy(false);
    }
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="flex flex-col flex-1 lg:w-1/2 w-full px-4 py-10 mx-auto lg:px-0 lg:py-16">
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        {done ? (
          <div>
            <h1 className="mb-2 text-title-sm font-semibold text-gray-800 dark:text-white/90">{kind.role === "supplier" ? "Supplier" : "Admin"} account created</h1>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
              You can now sign in as <strong>{done}</strong>. This link has been used and can&apos;t be opened again.
            </p>
            <Link href="/signin" className="text-sm font-semibold text-brand-500 hover:text-brand-600">
              Go to sign in
            </Link>
          </div>
        ) : !unlocked ? (
          <form onSubmit={unlock} className="space-y-6">
            <div>
              <h1 className="mb-2 text-title-sm font-semibold text-gray-800 dark:text-white/90">Enter your key</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                This is a private, one-time link to create your account. Enter the key you were given to continue.
              </p>
            </div>
            <div>
              <Label>Key <span className="text-error-500">*</span></Label>
              <Input type="password" placeholder="Enter the key" value={code} onChange={(e) => setCode(e.target.value)} required />
            </div>
            {error && <p className="text-error-500 text-sm font-medium">{error}</p>}
            <Button className="w-full" size="sm" type="submit" disabled={busy || !code}>
              {busy ? "Checking..." : "Unlock"}
            </Button>
          </form>
        ) : (
          <form onSubmit={register} className="space-y-5">
            <div>
              <h1 className="mb-2 text-title-sm font-semibold text-gray-800 dark:text-white/90">{kind.role === "supplier" ? `Set up your supplier account${kind.supplier ? ` for ${kind.supplier}` : ""}` : "Create admin account"}</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Don&apos;t reload this page: it locks again and you&apos;ll need to re-enter the key. The link works once.
              </p>
            </div>
            <div>
              <Label>Full name <span className="text-error-500">*</span></Label>
              <Input value={form.full_name} onChange={set("full_name")} required />
            </div>
            <div>
              <Label>Username <span className="text-error-500">*</span></Label>
              <Input value={form.username} onChange={set("username")} required />
            </div>
            <div>
              <Label>Email <span className="text-error-500">*</span></Label>
              <Input type="email" value={form.email} onChange={set("email")} required />
            </div>
            <div>
              <Label>Password <span className="text-error-500">*</span></Label>
              <Input type="password" placeholder="At least 8 characters" value={form.password} onChange={set("password")} required />
            </div>
            {error && <p className="text-error-500 text-sm font-medium">{error}</p>}
            <Button className="w-full" size="sm" type="submit" disabled={busy}>
              {busy ? "Creating..." : kind.role === "supplier" ? "Create supplier account" : "Create admin account"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
