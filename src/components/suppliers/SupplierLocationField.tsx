"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Input from "@/components/form/input/InputField";

const LocationMap = dynamic(() => import("./LocationMap"), {
  ssr: false,
  loading: () => <p className="p-4 text-sm text-gray-500">Loading map...</p>,
});

export type LocationValue = { address: string; latitude: string; longitude: string };
export const EMPTY_LOCATION: LocationValue = { address: "", latitude: "", longitude: "" };

/** Returns an error message, or null when the value is empty or valid. */
export function validateLocation(v: LocationValue): string | null {
  const hasLat = v.latitude.trim() !== "";
  const hasLng = v.longitude.trim() !== "";
  if (!hasLat && !hasLng) return null;
  if (hasLat !== hasLng) return "Enter both latitude and longitude, or clear both.";
  const lat = Number(v.latitude);
  const lng = Number(v.longitude);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) return "Latitude must be between -90 and 90.";
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) return "Longitude must be between -180 and 180.";
  return null;
}

export const hasLocation = (v: LocationValue) =>
  v.latitude.trim() !== "" && v.longitude.trim() !== "";

export const locationPayload = (v: LocationValue) => ({
  address: v.address.trim() || null,
  latitude: Number(v.latitude),
  longitude: Number(v.longitude),
});

export default function SupplierLocationField({
  value,
  onChange,
  mapHeight,
}: {
  value: LocationValue;
  onChange: (v: LocationValue) => void;
  mapHeight?: number;
}) {
  const [geoError, setGeoError] = useState<string | null>(null);
  const lat = Number(value.latitude);
  const lng = Number(value.longitude);
  const point =
    hasLocation(value) && validateLocation(value) === null ? { lat, lng } : null;

  const pick = (la: number, ln: number) =>
    onChange({ ...value, latitude: la.toFixed(6), longitude: ln.toFixed(6) });

  const useMyLocation = () => {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError("This browser can't provide your location.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => pick(p.coords.latitude, p.coords.longitude),
      () => setGeoError("Couldn't get your location. Click the map instead."),
      { timeout: 10000 }
    );
  };

  const error = validateLocation(value);

  return (
    <div className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-800 dark:text-white/90">
          Pickup location
        </h3>
        <button
          type="button"
          onClick={useMyLocation}
          className="text-xs text-blue-600 hover:underline dark:text-blue-400"
        >
          Use my current location
        </button>
      </div>
      <p className="text-xs text-gray-500">
        Where drivers collect orders. Click the map to drop a pin. Without one,
        drivers see the supplier&apos;s name but can&apos;t navigate to it.
      </p>
      <Input
        placeholder="Address (shown to the driver)"
        name="address"
        value={value.address}
        onChange={(e) => onChange({ ...value, address: e.target.value })}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          placeholder="Latitude"
          name="latitude"
          value={value.latitude}
          onChange={(e) => onChange({ ...value, latitude: e.target.value })}
        />
        <Input
          placeholder="Longitude"
          name="longitude"
          value={value.longitude}
          onChange={(e) => onChange({ ...value, longitude: e.target.value })}
        />
      </div>
      <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-800">
        <LocationMap point={point} onPick={pick} height={mapHeight} />
      </div>
      {(error || geoError) && (
        <p className="text-xs text-red-600">{error ?? geoError}</p>
      )}
    </div>
  );
}
