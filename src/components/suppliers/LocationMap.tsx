"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

type Point = { lat: number; lng: number } | null;

function ClickToPin({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// Leaflet measures its container once on mount. Inside a modal, a flex/grid
// cell or anything still animating, that measurement is wrong, so only part of
// the map's tiles load. Re-measure whenever the container's size changes.
function KeepSized() {
  const map = useMap();
  useEffect(() => {
    const el = map.getContainer();
    const fix = () => map.invalidateSize();
    const ro = new ResizeObserver(fix);
    ro.observe(el);
    const t = setTimeout(fix, 250);
    return () => {
      ro.disconnect();
      clearTimeout(t);
    };
  }, [map]);
  return null;
}

function Recenter({ point }: { point: Point }) {
  const map = useMap();
  const lat = point?.lat;
  const lng = point?.lng;
  useEffect(() => {
    if (lat != null && lng != null) map.setView([lat, lng], Math.max(map.getZoom(), 14));
  }, [lat, lng, map]);
  return null;
}

export default function LocationMap({
  point,
  onPick,
  height = 260,
}: {
  point: Point;
  onPick: (lat: number, lng: number) => void;
  height?: number;
}) {
  return (
    <MapContainer
      center={point ? [point.lat, point.lng] : [0, 20]}
      zoom={point ? 14 : 2}
      scrollWheelZoom
      style={{ height, width: "100%" }}
      className="rounded-lg"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <KeepSized />
      <ClickToPin onPick={onPick} />
      <Recenter point={point} />
      {point && (
        <CircleMarker
          center={[point.lat, point.lng]}
          radius={10}
          pathOptions={{ color: "#fff", weight: 2, fillColor: "#f04438", fillOpacity: 1 }}
        />
      )}
    </MapContainer>
  );
}
