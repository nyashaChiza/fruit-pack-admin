"use client";

import React, { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import DriverPayModal from "@/components/driver-pay/DriverPayModal";
import { money, type PaySummary } from "@/components/driver-pay/types";

export default function DriverPaymentsPage() {
  const [rows, setRows] = useState<PaySummary[]>([]);
  const [defaultRate, setDefaultRate] = useState<number | null>(null);
  const [rateInput, setRateInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selected, setSelected] = useState<number | null>(null);

  const load = useCallback(() => {
    Promise.all([
      api.get<PaySummary[]>("/driver-pay/summary"),
      api.get<{ default_rate: number | null }>("/driver-pay/rate"),
    ])
      .then(([summary, rate]) => {
        setRows(summary);
        setDefaultRate(rate.default_rate);
        setRateInput(rate.default_rate == null ? "" : String(rate.default_rate));
        setError(null);
      })
      .catch((e: Error) => setError(e.message || "Could not load payments"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const parsed = rateInput.trim() === "" ? NaN : Number(rateInput);
  const rateValid = Number.isFinite(parsed) && parsed >= 0;

  const saveDefault = async () => {
    setNotice(null);
    try {
      await api.put("/driver-pay/rate", { rate_per_delivery: parsed });
      setNotice("Default rate saved.");
      load();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const totalUnpaid = rows.reduce((sum, r) => sum + r.unpaid_amount, 0);

  if (loading) return <p className="p-6 text-gray-500">Loading payments...</p>;

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6">
      <h1 className="mb-4 text-xl font-bold text-gray-800 dark:text-white/90">Driver Payments</h1>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600 dark:bg-red-500/10">{error}</p>
      )}
      {notice && (
        <p className="mb-4 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700 dark:bg-green-500/10">{notice}</p>
      )}

      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="text-xs text-gray-500">Total owed to drivers</div>
          <div className="text-2xl font-semibold text-gray-800 dark:text-white/90">{money(totalUnpaid)}</div>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
          <label className="mb-1 block text-xs text-gray-500">
            Default rate per delivery{defaultRate == null ? " (not set)" : ""}
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              step="0.01"
              value={rateInput}
              onChange={(e) => setRateInput(e.target.value)}
              className="w-full max-w-[180px] rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-sm text-gray-800 focus:border-brand-500 focus:outline-none dark:border-gray-700 dark:text-white/90"
            />
            <button
              disabled={!rateValid}
              onClick={saveDefault}
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50"
            >
              Save
            </button>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Applies to drivers without their own rate. Changing it affects future deliveries only.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              {["Driver", "Rate / delivery", "Deliveries", "Unpaid deliveries", "Owed", "Paid so far", ""].map((h, i) => (
                <th
                  key={i}
                  className={`px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 ${i === 6 ? "text-right" : "text-left"}`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-6 text-sm text-gray-500">No active drivers.</td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.driver_id} className="text-sm text-gray-700 dark:text-gray-200">
                <td className="px-6 py-4">{r.driver_name}</td>
                <td className="px-6 py-4">
                  {money(r.rate_per_delivery)}
                  {r.rate_per_delivery != null && r.uses_default_rate && (
                    <span className="ml-1 text-xs text-gray-500">(default)</span>
                  )}
                </td>
                <td className="px-6 py-4">{r.total_deliveries}</td>
                <td className="px-6 py-4">{r.unpaid_deliveries}</td>
                <td className={`px-6 py-4 font-medium ${r.unpaid_amount > 0 ? "text-amber-600" : ""}`}>
                  {money(r.unpaid_amount)}
                </td>
                <td className="px-6 py-4">{money(r.paid_amount)}</td>
                <td className="px-6 py-4 text-right">
                  <button
                    onClick={() => setSelected(r.driver_id)}
                    className="text-xs text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {r.unpaid_amount > 0 ? "Pay / details" : "Details"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected !== null && (
        <DriverPayModal
          driverId={selected}
          isOpen
          onClose={() => setSelected(null)}
          onChanged={load}
        />
      )}
    </div>
  );
}
