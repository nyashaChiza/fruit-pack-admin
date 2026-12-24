"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Polyline, Tooltip, useMap } from "react-leaflet";
import type { LatLngBoundsExpression, LatLngTuple } from "leaflet";
import "leaflet/dist/leaflet.css";
import { isDone, type LiveDelivery } from "./types";

const COLORS = { driver: "#1E7B4F", driverStale: "#FF8A1F", pickup: "#FF8A1F", dropoff: "#E0475B", done: "#98a2b3" };

function located(d: LiveDelivery) {
  return d.driver.latitude != null && d.driver.longitude != null;
}

function Fit({ deliveries, focusId }: { deliveries: LiveDelivery[]; focusId: number | null }) {
  const map = useMap();
  const focus = deliveries.find((d) => d.order_id === focusId) ?? null;

  // Fit to what's visible when the selection or the set of deliveries changes,
  // not on every refresh, so the 10s poll never moves the map under the admin.
  const sig = (focus ? [focus] : deliveries).map((d) => d.order_id).join(",");
  useEffect(() => {
    const subset = focus ? [focus] : deliveries;
    const pts: LatLngTuple[] = [];
    subset.forEach((d) => {
      if (located(d)) pts.push([d.driver.latitude as number, d.driver.longitude as number]);
      d.stops.forEach((s) => {
        if (!isDone(s) && s.latitude != null && s.longitude != null) pts.push([s.latitude, s.longitude]);
      });
    });
    if (pts.length === 1) map.setView(pts[0], 14);
    else if (pts.length > 1) map.fitBounds(pts as LatLngBoundsExpression, { padding: [50, 50] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig, map]);
  return null;
}

export default function LiveDeliveriesMap({
  deliveries,
  focusId,
  onSelect,
}: {
  deliveries: LiveDelivery[];
  focusId: number | null;
  onSelect: (orderId: number) => void;
}) {
  return (
    <MapContainer center={[0, 20]} zoom={2} scrollWheelZoom className="h-full w-full" style={{ minHeight: 420 }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Fit deliveries={deliveries} focusId={focusId} />
      {deliveries.map((d) => {
        const selected = d.order_id === focusId;
        const dim = focusId != null && !selected;
        const opacity = dim ? 0.35 : 1;
        const remaining = d.stops.filter((s) => !isDone(s) && s.latitude != null && s.longitude != null);
        const path: LatLngTuple[] = [
          ...(located(d) ? [[d.driver.latitude as number, d.driver.longitude as number] as LatLngTuple] : []),
          ...remaining.map((s) => [s.latitude as number, s.longitude as number] as LatLngTuple),
        ];
        return (
          <div key={d.order_id}>
            {path.length > 1 && (
              <Polyline positions={path} pathOptions={{ color: COLORS.driver, weight: selected ? 4 : 3, dashArray: "6 8", opacity }} />
            )}
            {d.stops.map((s, i) =>
              s.latitude != null && s.longitude != null ? (
                <CircleMarker
                  key={i}
                  center={[s.latitude, s.longitude]}
                  radius={s.kind === "dropoff" ? 9 : 8}
                  pathOptions={{
                    color: "#fff",
                    weight: 2,
                    fillColor: isDone(s) ? COLORS.done : s.kind === "dropoff" ? COLORS.dropoff : COLORS.pickup,
                    fillOpacity: opacity,
                    opacity,
                  }}
                >
                  <Tooltip>
                    #{d.order_number ?? d.order_id} · {s.kind === "pickup" ? "Pickup" : "Drop-off"}: {s.name}
                    {isDone(s) ? " (done)" : ""}
                  </Tooltip>
                </CircleMarker>
              ) : null
            )}
            {located(d) && (
              <CircleMarker
                center={[d.driver.latitude as number, d.driver.longitude as number]}
                radius={selected ? 13 : 11}
                eventHandlers={{ click: () => onSelect(d.order_id) }}
                pathOptions={{
                  color: "#fff",
                  weight: 3,
                  fillColor: d.driver.stale ? COLORS.driverStale : COLORS.driver,
                  fillOpacity: opacity,
                  opacity,
                }}
              >
                <Tooltip permanent={selected} direction="top">
                  {d.driver.name} · order #{d.order_number ?? d.order_id}
                </Tooltip>
              </CircleMarker>
            )}
          </div>
        );
      })}
    </MapContainer>
  );
}
