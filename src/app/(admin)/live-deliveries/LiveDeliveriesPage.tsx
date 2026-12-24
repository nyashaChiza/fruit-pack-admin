"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { api } from "@/lib/api";
import {
  formatClock,
  formatMinutes,
  isDone,
  timeAgo,
  type LiveDelivery,
} from "@/components/deliveries/types";

// Leaflet touches `window`, so it must only load in the browser.
const LiveDeliveriesMap = dynamic(() => import("@/components/deliveries/LiveDeliveriesMap"), {
  ssr: false,
  loading: () => <p className="p-6 text-gray-500">Loading map...</p>,
});

const REFRESH_MS = 10000;

function stageLabel(d: LiveDelivery) {
  if (!d.flow_started) return { text: "In transit", cls: "bg-[#E4EFFB] text-[#2F7DD1]" };
  return d.stage === "pickup"
    ? { text: "Collecting", cls: "bg-citrus-soft text-citrus-text" }
    : { text: "On the way", cls: "bg-brand-50 text-brand-600" };
}

export default function LiveDeliveriesPage() {
  const [rows, setRows] = useState<LiveDelivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updated, setUpdated] = useState<Date | null>(null);
  const [focusId, setFocusId] = useState<number | null>(null);

  const load = useCallback(() => {
    api
      .get<LiveDelivery[]>("/deliveries/live")
      .then((data) => {
        setRows(data);
        setError(null);
        setUpdated(new Date());
        setFocusId((cur) => (cur != null && !data.some((d) => d.order_id === cur) ? null : cur));
      })
      .catch((e: Error) => setError(e.message || "Could not load deliveries"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, REFRESH_MS);
    return () => clearInterval(t);
  }, [load]);

  const stale = rows.filter((d) => d.driver.stale).length;
  const collecting = rows.filter((d) => d.flow_started && d.stage === "pickup").length;

  if (loading) return <p className="p-6 text-gray-500">Loading deliveries...</p>;

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white/90">Live Deliveries</h1>
        <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
          {updated && <span>Updated {updated.toLocaleTimeString()}</span>}
          <button
            onClick={load}
            className="rounded-xl border border-[#D8D0BC] bg-white px-4 py-2 font-bold text-gray-800 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/[0.03]"
          >
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <p className="mb-4 rounded-xl bg-berry-soft px-4 py-2 text-sm text-berry dark:bg-red-500/10">
          {error} (showing last known data)
        </p>
      )}

      <div className="mb-4 grid grid-cols-3 gap-3">
        {[
          ["In progress", rows.length, "text-gray-800 dark:text-white/90"],
          ["Collecting from suppliers", collecting, "text-citrus"],
          ["Location out of date", stale, stale ? "text-berry" : "text-gray-800 dark:text-white/90"],
        ].map(([label, value, cls]) => (
          <div key={label as string} className="rounded-2xl border border-[#E9E3D3] bg-white p-5 shadow-[0_2px_10px_rgba(60,45,10,0.09)] dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="text-xs font-bold uppercase tracking-wide text-gray-500">{label}</div>
            <div className={`mt-1 text-3xl font-extrabold ${cls}`}>{value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[380px_1fr] lg:gap-6">
        <div className="max-h-[72vh] space-y-3 overflow-y-auto pr-1">
          {rows.length === 0 && (
            <p className="rounded-xl border border-dashed border-gray-300 p-6 text-sm text-gray-500 dark:border-gray-700">
              No deliveries are out right now. Orders appear here once a driver claims them.
            </p>
          )}
          {rows.map((d) => {
            const stage = stageLabel(d);
            const pct = d.progress_total ? Math.round((d.progress_done / d.progress_total) * 100) : 0;
            const selected = d.order_id === focusId;
            return (
              <button
                key={d.order_id}
                onClick={() => setFocusId(selected ? null : d.order_id)}
                className={`block w-full rounded-2xl border p-5 text-left transition ${
                  selected
                    ? "border-brand-500 bg-brand-50 ring-[3px] ring-brand-500/25 dark:bg-white/[0.05]"
                    : d.driver.stale
                    ? "border-berry/30 bg-white shadow-[0_2px_10px_rgba(60,45,10,0.09)] dark:bg-white/[0.03]"
                    : "border-[#E9E3D3] bg-white shadow-[0_2px_10px_rgba(60,45,10,0.09)] hover:border-[#D8D0BC] dark:border-gray-800 dark:bg-white/[0.03]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-gray-800 dark:text-white/90">
                      Order #{d.order_number ?? d.order_id}
                    </div>
                    <div className="truncate text-xs text-gray-500">
                      {d.customer_name ?? "Customer"}
                      {d.destination_address ? ` · ${d.destination_address}` : ""}
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${stage.cls}`}>{stage.text}</span>
                </div>

                <div className="mt-3 text-xs text-gray-600 dark:text-gray-300">
                  <span className="font-medium">{d.driver.name}</span>
                  {d.driver.vehicle_number ? ` · ${d.driver.vehicle_number}` : ""}
                </div>

                <div className="mt-3">
                  <div className="h-2 overflow-hidden rounded-full bg-[#E9E3D3] dark:bg-gray-800">
                    <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-[#2FA36B] transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="mt-1 flex justify-between text-xs text-gray-500">
                    <span>
                      {d.progress_done} of {d.progress_total} stops
                    </span>
                    <span>
                      ETA {d.eta_partial && d.eta_minutes_total != null ? "over " : ""}
                      {formatMinutes(d.eta_minutes_total)}
                      {d.eta_at ? ` · ${formatClock(d.eta_at)}` : ""}
                    </span>
                  </div>
                </div>

                <ol className="mt-3 space-y-1">
                  {d.stops.map((s, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs">
                      <span
                        className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${
                          isDone(s) ? "bg-brand-500" : "border-2 border-citrus bg-white"
                        }`}
                      />
                      <span className={`truncate ${isDone(s) ? "text-gray-400 line-through" : "text-gray-700 dark:text-gray-200"}`}>
                        {s.kind === "pickup" ? "Pickup" : "Drop-off"} · {s.name}
                      </span>
                      {!isDone(s) && s.eta_minutes != null && (
                        <span className="ml-auto shrink-0 text-gray-500">{formatMinutes(s.eta_minutes)}</span>
                      )}
                      {!isDone(s) && s.latitude == null && (
                        <span className="ml-auto shrink-0 rounded bg-citrus-soft px-1.5 py-0.5 text-[10px] font-bold uppercase text-citrus-text">no location</span>
                      )}
                    </li>
                  ))}
                </ol>

                {!d.flow_started && (
                  <p className="mt-2 text-xs text-gray-500">
                    Driver&apos;s app doesn&apos;t report pickups, so only the drop-off is tracked.
                  </p>
                )}
                <p className={`mt-2 text-xs ${d.driver.stale ? "font-semibold text-berry" : "text-gray-500"}`}>
                  {d.driver.latitude == null
                    ? "No location received from the driver yet"
                    : `Location updated ${timeAgo(d.driver.last_seen)}${d.driver.stale ? " — may be out of date" : ""}`}
                </p>
              </button>
            );
          })}
        </div>

        <div className="h-[72vh] overflow-hidden rounded-3xl border border-[#E9E3D3] shadow-[0_2px_10px_rgba(60,45,10,0.09)] dark:border-gray-800">
          <LiveDeliveriesMap deliveries={rows} focusId={focusId} onSelect={(id) => setFocusId(id)} />
        </div>
      </div>

      <p className="mt-3 text-xs text-gray-500">
        Estimated times use straight-line distance, padded for roads, at an average city speed, plus 5 minutes at each
        supplier. Treat them as a guide, not a promise.
      </p>
    </div>
  );
}
