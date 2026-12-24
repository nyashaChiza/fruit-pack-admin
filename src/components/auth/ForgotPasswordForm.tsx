"use client";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";

const RESEND_SECONDS = 60;

export default function ForgotPasswordForm() {
  const [step, setStep] = useState<"email" | "reset" | "done">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const sendCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      await api.post("/auth/forgot-password", { email }, false);
      setStep("reset");
      setCooldown(RESEND_SECONDS);
      setInfo("If that email belongs to an account, we've sent a 6-digit code. It expires in 15 minutes.");
    } catch (err) {
      // 429 from the API: show its message so people know to wait.
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const reset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("Passwords don't match.");
    setBusy(true);
    try {
      await api.post("/auth/reset-password", { email, code: code.trim(), new_password: password }, false);
      setStep("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 lg:w-1/2 w-full px-4 py-10 mx-auto lg:px-0 lg:py-16">
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        {step === "done" ? (
          <div>
            <h1 className="mb-2 text-title-sm font-semibold text-gray-800 dark:text-white/90">Password reset</h1>
            <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
              Your password has been changed and you&apos;ve been signed out everywhere. Sign in with the new one.
            </p>
            <Link href="/signin" className="text-sm font-semibold text-brand-500 hover:text-brand-600">
              Go to sign in
            </Link>
          </div>
        ) : step === "email" ? (
          <form onSubmit={sendCode} className="space-y-6">
            <div>
              <h1 className="mb-2 text-title-sm font-semibold text-gray-800 dark:text-white/90">Forgot password</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">Enter your account email and we&apos;ll send you a reset code.</p>
            </div>
            <div>
              <Label>Email <span className="text-error-500">*</span></Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            {error && <p className="text-error-500 text-sm font-medium">{error}</p>}
            <Button className="w-full" size="sm" type="submit" disabled={busy || !email}>
              {busy ? "Sending..." : "Send reset code"}
            </Button>
            <p className="text-sm text-gray-500">
              <Link href="/signin" className="font-semibold text-brand-500 hover:text-brand-600">Back to sign in</Link>
            </p>
          </form>
        ) : (
          <form onSubmit={reset} className="space-y-5">
            <div>
              <h1 className="mb-2 text-title-sm font-semibold text-gray-800 dark:text-white/90">Enter your code</h1>
              {info && <p className="text-sm text-gray-500 dark:text-gray-400">{info}</p>}
            </div>
            <div>
              <Label>6-digit code <span className="text-error-500">*</span></Label>
              <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="123456" required />
            </div>
            <div>
              <Label>New password <span className="text-error-500">*</span></Label>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" required />
            </div>
            <div>
              <Label>Confirm new password <span className="text-error-500">*</span></Label>
              <Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
            </div>
            {error && <p className="text-error-500 text-sm font-medium">{error}</p>}
            <Button className="w-full" size="sm" type="submit" disabled={busy || !code}>
              {busy ? "Resetting..." : "Reset password"}
            </Button>
            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                disabled={cooldown > 0 || busy}
                onClick={() => sendCode()}
                className="font-semibold text-brand-500 hover:text-brand-600 disabled:cursor-not-allowed disabled:text-gray-400"
              >
                {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
              </button>
              <Link href="/signin" className="text-gray-500 hover:text-gray-700">Back to sign in</Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
