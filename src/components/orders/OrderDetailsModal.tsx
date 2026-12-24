"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Modal } from "@/components/ui/modal/index";
import { parseApiDate } from "@/components/deliveries/types";

type OrderDetails = {
  id: number;
  user_id: number;
  driver_id: number | null;
  order_number: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  destination_address: string | null;
  destination_latitude: number | null;
  destination_longitude: number | null;
  distance_from_driver: number | null;
  delivery_status: string | null;
  delivery_code: number | null;
  payment_status: string | null;
  payment_method: string | null;
  total: number;
  created: string;
  updated: string;
  items: {
    id: number;
    product_id: number;
    name: string;
    quantity: number;
    price: number;
  }[] | null;
};

type Driver = {
  driver_name: string | null;
  vehicle_number: string | null;
};

type Props = {
  orderId: number | null;
  onClose: () => void;
};

const money = (value: number) => `R${Number(value).toFixed(2)}`;

const dateTime = (iso: string) => parseApiDate(iso)?.toLocaleString() ?? "—";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="mt-1 break-words text-sm text-gray-800 dark:text-white/90">
        {children ?? "—"}
      </dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-gray-100 pt-4 dark:border-gray-800">
      <h3 className="mb-3 text-sm font-semibold text-gray-800 dark:text-white">{title}</h3>
      {children}
    </section>
  );
}

function OrderDetailsContent({ orderId }: { orderId: number }) {
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [driver, setDriver] = useState<Driver | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    api
      .get<OrderDetails>(`/orders/${orderId}`)
      .then((data) => {
        if (cancelled) return;
        setOrder(data);
        if (data.driver_id == null) return;

        // The order only holds the driver's id; if this fails the id is still shown.
        api
          .get<Driver>(`/drivers/${data.driver_id}`)
          .then((d) => {
            if (!cancelled) setDriver(d);
          })
          .catch((err) => console.error("Failed to fetch driver", err));
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Unknown error");
      });

    return () => {
      cancelled = true;
    };
  }, [orderId]);

  if (error) return <p className="text-sm text-red-600">Failed to load order: {error}</p>;
  if (!order) return <p className="text-sm text-gray-500">Loading order...</p>;

  const items = order.items ?? [];
  const hasLocation = order.destination_latitude != null && order.destination_longitude != null;

  return (
    <div className="space-y-4">
      <Section title="Order">
        <dl className="grid grid-cols-2 gap-4">
          <Field label="Order number">{order.order_number}</Field>
          <Field label="Delivery status">{order.delivery_status}</Field>
          <Field label="Placed">{dateTime(order.created)}</Field>
          <Field label="Last updated">{dateTime(order.updated)}</Field>
        </dl>
      </Section>

      <Section title="Customer">
        <dl className="grid grid-cols-2 gap-4">
          <Field label="Name">{order.customer_name}</Field>
          <Field label="Phone">{order.customer_phone}</Field>
          <Field label="Customer ID">{order.user_id}</Field>
        </dl>
      </Section>

      <Section title="Delivery">
        <dl className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Field label="Address">{order.destination_address}</Field>
          </div>
          <Field label="Location">
            {hasLocation ? (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${order.destination_latitude},${order.destination_longitude}`}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 hover:underline"
              >
                View on map
              </a>
            ) : null}
          </Field>
          <Field label="Delivery code">{order.delivery_code}</Field>
          <Field label="Driver">
            {order.driver_id == null
              ? "Not assigned"
              : driver?.driver_name ?? `Driver #${order.driver_id}`}
          </Field>
          <Field label="Vehicle">{driver?.vehicle_number}</Field>
          <Field label="Distance from driver">{order.distance_from_driver}</Field>
        </dl>
      </Section>

      <Section title="Items">
        {items.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="text-xs text-gray-500 dark:text-gray-400">
                <tr>
                  <th className="py-2 pr-3 text-left font-medium">Product</th>
                  <th className="py-2 px-3 text-right font-medium">Qty</th>
                  <th className="py-2 px-3 text-right font-medium">Price</th>
                  <th className="py-2 pl-3 text-right font-medium">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700 dark:divide-gray-800 dark:text-gray-300">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2 pr-3">{item.name}</td>
                    <td className="py-2 px-3 text-right">{item.quantity}</td>
                    <td className="py-2 px-3 text-right">{money(item.price)}</td>
                    <td className="py-2 pl-3 text-right">{money(item.price * item.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-gray-500">No items on this order.</p>
        )}
      </Section>

      <Section title="Payment">
        <dl className="grid grid-cols-2 gap-4">
          <Field label="Method">{order.payment_method}</Field>
          <Field label="Status">{order.payment_status}</Field>
          <Field label="Total">
            <span className="font-semibold">{money(order.total)}</span>
          </Field>
        </dl>
      </Section>
    </div>
  );
}

export default function OrderDetailsModal({ orderId, onClose }: Props) {
  return (
    <Modal isOpen={orderId !== null} onClose={onClose}>
      <div className="max-h-[85vh] overflow-y-auto p-6 sm:p-8">
        <h2 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white">
          Order #{orderId}
        </h2>
        {orderId !== null && <OrderDetailsContent key={orderId} orderId={orderId} />}
      </div>
    </Modal>
  );
}
