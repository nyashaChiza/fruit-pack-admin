export type LiveStop = {
  kind: "pickup" | "dropoff";
  supplier_id: number | null;
  name: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  status: string;
  distance_km: number | null;
  eta_minutes: number | null;
};

export type LiveDelivery = {
  order_id: number;
  order_number: string | null;
  customer_name: string | null;
  destination_address: string | null;
  stage: "pickup" | "delivery" | string;
  flow_started: boolean;
  driver: {
    id: number;
    name: string;
    vehicle_number: string | null;
    status: string | null;
    latitude: number | null;
    longitude: number | null;
    last_seen: string | null;
    stale: boolean;
  };
  stops: LiveStop[];
  progress_done: number;
  progress_total: number;
  next_stop_name: string | null;
  next_stop_kind: string | null;
  eta_minutes_next: number | null;
  distance_km_next: number | null;
  eta_minutes_total: number | null;
  eta_at: string | null;
  eta_partial: boolean;
};

export const isDone = (s: LiveStop) => s.status === "picked_up" || s.status === "delivered";

export function formatMinutes(min: number | null | undefined): string {
  if (min == null) return "—";
  if (min < 1) return "<1 min";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

// The API can return UTC timestamps without a zone suffix.
export function parseApiDate(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const d = new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? iso : `${iso}Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatClock(iso: string | null | undefined): string {
  const d = parseApiDate(iso);
  return d ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—";
}

export function timeAgo(iso: string | null | undefined): string {
  const d = parseApiDate(iso);
  if (!d) return "never";
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins <= 0) return "just now";
  if (mins < 60) return `${mins} min ago`;
  return `${Math.floor(mins / 60)} h ${mins % 60} min ago`;
}
