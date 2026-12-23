"use client";

import React, { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Modal } from "@/components/ui/modal/index";
import { money, type PayDetail, type Payout } from "./types";

type Props = {
  driverId: number;
  isOpen: boolean;
  onClose: () => void;
  onChanged: () => void;
};

const METHODS = ["Cash", "Bank transfer", "Mobile money", "Other"];
const inputCls =
  "w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-sm text-gray-800 focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:text-white/90";

export default function DriverPayModal({ driverId, isOpen, onClose, onChanged }: Props) {
  const [detail, setDetail] = useState<PayDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [rateInput, setRateInput] = useState("");
  const [method, setMethod] = useState(METHODS[0]);
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [confirming, setConfirming] = useState(false);

  const load = useCallback(() => {
    api
      .get<PayDetail>(`/driver-pay/drivers/${driverId}`)
      .then((d) => {
        setDetail(d);
        setRateInput(d.summary.uses_default_rate ? "" : String(d.summary.rate_per_delivery ?? ""));
      })
      .catch((e: Error) => setError(e.message));
  }, [driverId]);

  useEffect(() => {
    if (isOpen) {
      setDetail(null);
      setError(null);
      setNotice(null);
      setConfirming(false);
      load();
    }
  }, [isOpen, load]);

  const run = async (fn: () => Promise<unknown>, done: string) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await fn();
      setNotice(done);
      load();
      onChanged();
    } catch (e) {
      setError((e as Error).message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const saveRate = (value: number | null) =>
    run(
      () => api.put(`/driver-pay/drivers/${driverId}/rate`, { rate_per_delivery: value }),
      value == null ? "Now using the default rate." : "Rate saved."
    );

  const parsedRate = rateInput.trim() === "" ? NaN : Number(rateInput);
  const rateValid = Number.isFinite(parsedRate) && parsedRate >= 0;

  const pay = () =>
    run(async () => {
      await api.post<Payout>(`/driver-pay/drivers/${driverId}/payouts`, {
        method,
        reference: reference.trim() || null,
        note: note.trim() || null,
      });
      setReference("");
      setNote("");
      setConfirming(false);
    }, "Payout recorded.");

  const s = detail?.summary;

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-3xl!">
      <div className="p-6 sm:p-8">
        <h2 className="mb-1 text-lg font-semibold text-gray-800 dark:text-white/90">
          {s ? s.driver_name : "Driver"} · Remuneration
        </h2>
        <p className="mb-5 text-sm text-gray-500">
          Pay is per completed delivery. Each delivery keeps the rate that applied when it was recorded.
        </p>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-500/10">{error}</p>
        )}
        {notice && (
          <p className="mb-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-500/10">{notice}</p>
        )}
        {!detail && !error && <p className="text-gray-500">Loading...</p>}

        {detail && s && (
          <>
            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Unpaid", money(s.unpaid_amount)],
                ["Unpaid deliveries", String(s.unpaid_deliveries)],
                ["Paid so far", money(s.paid_amount)],
                ["Total deliveries", String(s.total_deliveries)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-gray-200 p-3 dark:border-gray-800">
                  <div className="text-xs text-gray-500">{label}</div>
                  <div className="text-lg font-semibold text-gray-800 dark:text-white/90">{value}</div>
                </div>
              ))}
            </div>

            <div className="mb-6">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Rate per delivery{" "}
                <span className="font-normal text-gray-500">
                  (currently {money(s.rate_per_delivery)}
                  {s.uses_default_rate ? ", default rate" : ", this driver's own rate"})
                </span>
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={rateInput}
                  onChange={(e) => setRateInput(e.target.value)}
                  placeholder="Custom rate"
                  className={`${inputCls} max-w-[180px]`}
                />
                <button
                  disabled={busy || !rateValid}
                  onClick={() => saveRate(parsedRate)}
                  className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
                >
                  Save rate
                </button>
                {!s.uses_default_rate && (
                  <button
                    disabled={busy}
                    onClick={() => saveRate(null)}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300"
                  >
                    Use default rate
                  </button>
                )}
              </div>
              {s.rate_per_delivery == null && (
                <p className="mt-1 text-xs text-amber-600">
                  No rate is set, so deliveries aren&apos;t being counted yet. Set a rate and they&apos;ll be picked up automatically.
                </p>
              )}
            </div>

            <div className="mb-6 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
              <h3 className="mb-3 text-sm font-semibold text-gray-800 dark:text-white/90">Pay this driver</h3>
              {s.unpaid_deliveries === 0 ? (
                <p className="text-sm text-gray-500">Nothing owed right now.</p>
              ) : (
                <>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <select value={method} onChange={(e) => setMethod(e.target.value)} className={inputCls}>
                      {METHODS.map((m) => (
                        <option key={m}>{m}</option>
                      ))}
                    </select>
                    <input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Reference (optional)" className={inputCls} />
                    <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional)" className={inputCls} />
                  </div>
                  {!confirming ? (
                    <button
                      onClick={() => setConfirming(true)}
                      className="mt-3 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
                    >
                      Pay {money(s.unpaid_amount)} for {s.unpaid_deliveries} deliveries
                    </button>
                  ) : (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        Mark {money(s.unpaid_amount)} as paid via {method}? This can&apos;t be undone.
                      </span>
                      <button
                        disabled={busy}
                        onClick={pay}
                        className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        {busy ? "Saving..." : "Confirm payment"}
                      </button>
                      <button
                        onClick={() => setConfirming(false)}
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 dark:border-gray-700 dark:text-gray-300"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h3 className="mb-2 text-sm font-semibold text-gray-800 dark:text-white/90">Deliveries</h3>
                <div className="max-h-60 overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-800">
                  {detail.earnings.length === 0 ? (
                    <p className="p-3 text-sm text-gray-500">No completed deliveries recorded yet.</p>
                  ) : (
                    <table className="w-full text-sm">
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {detail.earnings.map((e) => (
                          <tr key={e.id}>
                            <td className="px-3 py-2 text-gray-700 dark:text-gray-200">#{e.order_number ?? e.order_id}</td>
                            <td className="px-3 py-2 text-gray-700 dark:text-gray-200">{money(e.amount)}</td>
                            <td className={`px-3 py-2 text-right text-xs ${e.paid ? "text-green-600" : "text-amber-600"}`}>
                              {e.paid ? "Paid" : "Unpaid"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
              <div>
                <h3 className="mb-2 text-sm font-semibold text-gray-800 dark:text-white/90">Payout history</h3>
                <div className="max-h-60 overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-800">
                  {detail.payouts.length === 0 ? (
                    <p className="p-3 text-sm text-gray-500">No payouts yet.</p>
                  ) : (
                    <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                      {detail.payouts.map((p) => (
                        <li key={p.id} className="px-3 py-2 text-sm text-gray-700 dark:text-gray-200">
                          <div className="flex justify-between">
                            <span className="font-medium">{money(p.amount)}</span>
                            <span className="text-xs text-gray-500">{new Date(p.created).toLocaleDateString()}</span>
                          </div>
                          <div className="text-xs text-gray-500">
                            {p.deliveries} deliveries · {p.method ?? "—"}
                            {p.reference ? ` · ${p.reference}` : ""}
                            {p.note ? ` · ${p.note}` : ""}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
