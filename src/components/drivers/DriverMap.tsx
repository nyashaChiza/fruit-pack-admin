"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import type { LatLngBoundsExpression } from "leaflet";
import "leaflet/dist/leaflet.css";

export type MapDriver = {
  id: number | string;
  driver_name: string;
  vehicle_number: string;
  status: string;
  latitude: number | null;
  longitude: number | null;
};

export const STATUS_COLORS: Record<string, string> = {
  available: "#12b76a",
  busy: "#f79009",
  offline: "#98a2b3",
};

export const statusColor = (status: string) => STATUS_COLORS[status] ?? "#465fff";

function FitToDrivers({ points, focus }: { points: [number, number][]; focus: [number, number] | null }) {
  const map = useMap();
  // Re-fit only when the number of located drivers changes or a driver is
  // picked, so the 15s refresh never yanks the map away from the admin.
  const hasPoints = points.length > 0;

  useEffect(() => {
    if (focus) {
      map.setView(focus, Math.max(map.getZoom(), 14));
    }
  }, [focus, map]);

  useEffect(() => {
    if (!hasPoints) return;
    if (points.length === 1) {
      map.setView(points[0], 13);
    } else {
      map.fitBounds(points as LatLngBoundsExpression, { padding: [40, 40] });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasPoints, points.length, map]);

  return null;
}

export default function DriverMap({
  drivers,
  focusId,
}: {
  drivers: MapDriver[];
  focusId: number | string | null;
}) {
  const located = drivers.filter(
    (d): d is MapDriver & { latitude: number; longitude: number } =>
      d.latitude != null && d.longitude != null
  );
  const points = located.map((d) => [d.latitude, d.longitude] as [number, number]);
  const focused = located.find((d) => d.id === focusId);

  return (
    <MapContainer
      center={[0, 20]}
      zoom={2}
      scrollWheelZoom
      className="h-full w-full rounded-xl"
      style={{ minHeight: 420 }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitToDrivers
        points={points}
        focus={focused ? [focused.latitude, focused.longitude] : null}
      />
      {located.map((d) => (
        <CircleMarker
          key={d.id}
          center={[d.latitude, d.longitude]}
          radius={d.id === focusId ? 13 : 9}
          pathOptions={{
            color: "#ffffff",
            weight: 2,
            fillColor: statusColor(d.status),
            fillOpacity: 0.95,
          }}
        >
          <Popup>
            <div className="text-sm">
              <div className="font-semibold">{d.driver_name}</div>
              <div>Vehicle: {d.vehicle_number || "—"}</div>
              <div className="capitalize">Status: {d.status}</div>
              <div className="text-xs text-gray-500">
                {d.latitude.toFixed(5)}, {d.longitude.toFixed(5)}
              </div>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
