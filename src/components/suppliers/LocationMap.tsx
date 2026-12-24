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
}: {
  point: Point;
  onPick: (lat: number, lng: number) => void;
}) {
  return (
    <MapContainer
      center={point ? [point.lat, point.lng] : [0, 20]}
      zoom={point ? 14 : 2}
      scrollWheelZoom
      style={{ height: 260, width: "100%" }}
      className="rounded-lg"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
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
