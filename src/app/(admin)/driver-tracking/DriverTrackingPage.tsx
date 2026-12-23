"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { api } from "@/lib/api";
import { statusColor, type MapDriver } from "@/components/drivers/DriverMap";

// Leaflet touches `window`, so it must only load in the browser.
const DriverMap = dynamic(() => import("@/components/drivers/DriverMap"), {
  ssr: false,
  loading: () => <p className="p-6 text-gray-500">Loading map...</p>,
});

const REFRESH_MS = 15000;

export default function DriverTrackingPage() {
  const [drivers, setDrivers] = useState<MapDriver[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [focusId, setFocusId] = useState<number | string | null>(null);

  const load = useCallback(() => {
    api
      .get<MapDriver[]>("/drivers/")
      .then((data) => {
        setDrivers(data);
        setError(null);
        setLastUpdated(new Date());
      })
      .catch((err: Error) => setError(err.message || "Could not load drivers"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  const counts = drivers.reduce<Record<string, number>>((acc, d) => {
    acc[d.status] = (acc[d.status] ?? 0) + 1;
    return acc;
  }, {});
  const unlocated = drivers.filter((d) => d.latitude == null || d.longitude == null);

  if (loading) return <p className="p-6 text-gray-500">Loading drivers...</p>;

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-gray-800 dark:text-white/90">
          Driver Tracking
        </h1>
        <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
          {lastUpdated && <span>Updated {lastUpdated.toLocaleTimeString()}</span>}
          <button
            onClick={load}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/[0.03]"
          >
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600 dark:bg-red-500/10">
          {error} (showing last known positions)
        </p>
      )}

      <div className="mb-4 flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-300">
        {["available", "busy", "offline"].map((s) => (
          <span key={s} className="inline-flex items-center gap-2 capitalize">
            <span
              className="inline-block h-3 w-3 rounded-full"
              style={{ background: statusColor(s) }}
            />
            {s} ({counts[s] ?? 0})
          </span>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <div className="max-h-[70vh] overflow-y-auto rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
          {drivers.length === 0 && (
            <p className="p-4 text-sm text-gray-500">No active drivers.</p>
          )}
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {drivers.map((d) => {
              const located = d.latitude != null && d.longitude != null;
              return (
                <li key={d.id}>
                  <button
                    disabled={!located}
                    onClick={() => setFocusId(d.id)}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left ${
                      located
                        ? "hover:bg-gray-50 dark:hover:bg-white/[0.03]"
                        : "cursor-not-allowed opacity-60"
                    } ${focusId === d.id ? "bg-gray-50 dark:bg-white/[0.05]" : ""}`}
                  >
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ background: statusColor(d.status) }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-gray-800 dark:text-white/90">
                        {d.driver_name}
                      </span>
                      <span className="block truncate text-xs text-gray-500">
                        {d.vehicle_number || "No vehicle"} ·{" "}
                        <span className="capitalize">{d.status}</span>
                        {!located && " · no location yet"}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="h-[70vh] overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
          <DriverMap drivers={drivers} focusId={focusId} />
        </div>
      </div>

      {unlocated.length > 0 && (
        <p className="mt-3 text-xs text-gray-500">
          {unlocated.length} driver(s) haven&apos;t reported a location yet, so
          they aren&apos;t on the map. Locations update when the driver app
          sends them.
        </p>
      )}
    </div>
  );
}
