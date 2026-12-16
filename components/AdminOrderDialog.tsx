"use client";

import { useEffect, useRef, useState } from "react";
import { AdminOrder, formatLkr, pendingStatuses } from "@/lib/orders";

interface Props {
  order: AdminOrder;
  onClose: () => void;
  onShipped: (order: AdminOrder, emailSent: boolean) => void;
}

export default function AdminOrderDialog({ order, onClose, onShipped }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const address = order.shipping_address;
  const name = [address?.firstName, address?.lastName].filter(Boolean).join(" ");
  const destination = [address?.address, address?.apartment, address?.city, address?.state,
    address?.zip, address?.country].filter(Boolean).join(", ");

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  async function ship() {
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "Could not mark this order as shipped.");
        return;
      }
      onShipped(order, result.emailSent);
    } catch {
      setError("Could not confirm shipping status. Refresh the dashboard to check.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="order-heading"
      onCancel={event => { event.preventDefault(); if (!saving) onClose(); }}
      className="m-auto w-[92vw] max-w-xl max-h-[88dvh] overflow-y-auto overscroll-contain border border-surface-variant bg-surface-container-lowest text-on-surface backdrop:bg-black/70"
    >
      <div className="space-y-5 p-5 sm:p-7 text-sm break-words">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h2 id="order-heading" className="text-xl font-bold">Order #{order.id.slice(0, 8).toUpperCase()}</h2>
            <p className="font-mono text-xs text-on-surface-variant mt-1 break-all">{order.id}</p>
            <p className="mt-2 capitalize">{order.status} · {order.payment_method === "cod" ? "Cash on delivery" : "Paid online"}</p>
          </div>
          <button disabled={saving} onClick={onClose} aria-label="Close order details" className="text-2xl px-2 hover:text-primary">×</button>
        </header>
        <div className="grid gap-4 sm:grid-cols-2 border-y border-surface-variant py-4">
          <section>
            <h3 className="uppercase text-xs tracking-wider text-primary mb-2">Customer</h3>
            <p className="font-semibold">{name || "Name unavailable"}</p>
            <p>{order.customer_email}</p>
            <p>{order.customer_phone}</p>
            <p className="text-xs text-on-surface-variant mt-2 break-all">Customer ID: {order.user_id || "Guest"}</p>
          </section>
          <section>
            <h3 className="uppercase text-xs tracking-wider text-primary mb-2">Shipping address</h3>
            <p>{destination || "Address unavailable"}</p>
          </section>
        </div>
        <ul className="space-y-3">
          {order.order_items?.map(item => (
            <li key={item.id} className="flex flex-wrap justify-between gap-2">
              <div>
                <p className="font-semibold">{item.name}</p>
                <p className="text-on-surface-variant">{item.color} · {item.size} · Qty {item.quantity}</p>
              </div>
              <span>{formatLkr(item.quantity * item.price)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-surface-variant pt-4">
          <div className="flex justify-between"><dt>Subtotal after discounts</dt><dd>{formatLkr(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>{formatLkr(order.shipping)}</dd></div>
          <div className="flex justify-between font-bold"><dt>Total</dt><dd>{formatLkr(order.total)}</dd></div>
        </dl>
        {error && <p role="alert">{error}</p>}
        {pendingStatuses.includes(order.status) && (
          <button onClick={ship} disabled={saving} className="w-full bg-primary text-on-primary uppercase font-bold py-3 disabled:opacity-60">
            {saving ? "Marking as shipped…" : "Mark as shipped"}
          </button>
        )}
      </div>
    </dialog>
  );
}
