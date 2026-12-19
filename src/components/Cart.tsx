"use client";

import { useMemo, useState, type FormEvent } from "react";
import BookCover from "./BookCover";
import {
  DELIVERY_OPTIONS,
  FREE_DELIVERY_OVER,
  INSTALMENT_PLANS,
  MIN_INSTALMENT_ORDER,
  PAYMENT_OPTIONS,
  computeTotals,
  getDelivery,
  instalmentSchedule,
  paymentAllowed
} from "@/lib/checkout";
import { formatDate, formatZAR } from "@/lib/format";
import type { Book, DeliveryId, PaymentId } from "@/lib/types";

interface Props {
  items: Book[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onClose: () => void;
}

interface Placed {
  reference: string;
  total: number;
  payment: PaymentId;
  delivery: DeliveryId;
  demo: boolean;
}

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "done"; order: Placed }
  | { kind: "error"; message: string };

const NEXT_STEPS: Record<PaymentId, string> = {
  card: "We'll send you a secure card payment link to finish paying.",
  eft: "We'll send our banking details with your reference. Your books are held until we receive payment.",
  instalments: "We'll send your instalment agreement. Your first payment is due when you accept it.",
  cod: "Nothing to pay now. Pay in store when you collect your books."
};

export default function Cart({ items, onRemove, onClear, onClose }: Props) {
  const [delivery, setDelivery] = useState<DeliveryId>("collect");
  const [payment, setPayment] = useState<PaymentId>("card");
  const [plan, setPlan] = useState<number>(3);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [street, setStreet] = useState("");
  const [suburb, setSuburb] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const totals = useMemo(() => computeTotals(items, delivery), [items, delivery]);
  const deliveryOpt = getDelivery(delivery);
  const needsAddress = Boolean(deliveryOpt?.needsAddress);
  const schedule = useMemo(() => instalmentSchedule(totals.total, plan), [totals.total, plan]);
  const toFree = Math.max(0, FREE_DELIVERY_OVER - totals.subtotal);

  const allowed = (p: PaymentId) => paymentAllowed(p, delivery, totals.total);
  // If the chosen payment stops being valid (e.g. basket shrinks), fall back to card.
  const activePayment: PaymentId = allowed(payment) ? payment : "card";

  function chooseDelivery(id: DeliveryId) {
    setDelivery(id);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          bookIds: items.map((b) => b.id),
          delivery,
          address: needsAddress ? { street, suburb, city, postalCode } : undefined,
          payment: activePayment,
          instalments: activePayment === "instalments" ? plan : undefined
        })
      });
      const data = (await res.json()) as Partial<Placed> & { ok?: boolean; error?: string };
      if (!res.ok || !data.ok || !data.reference) {
        setStatus({ kind: "error", message: data.error ?? "Something went wrong" });
        return;
      }
      setStatus({
        kind: "done",
        order: {
          reference: data.reference,
          total: data.total ?? totals.total,
          payment: data.payment ?? activePayment,
          delivery: data.delivery ?? delivery,
          demo: Boolean(data.demo)
        }
      });
      onClear();
    } catch {
      setStatus({ kind: "error", message: "Network error. Please try again." });
    }
  }

  /* ----- order confirmation ----- */
  if (status.kind === "done") {
    const { order } = status;
    const opt = getDelivery(order.delivery);
    return (
      <aside className="drawer" role="dialog" aria-label="Order confirmation">
        <div className="drawer-head">
          <h2>Order placed 🎉</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="notice">
          <p><strong>Reference: {order.reference}</strong></p>
          <p>Total: {formatZAR(order.total)}</p>
          <p>{opt?.label}: {opt?.eta}</p>
        </div>
        <p>{NEXT_STEPS[order.payment]}</p>
        {order.demo && <p className="muted">Demo mode: this order was not saved and no payment was taken.</p>}
        <button className="btn btn-primary btn-big" onClick={onClose}>Keep browsing</button>
      </aside>
    );
  }

  return (
    <aside className="drawer" role="dialog" aria-label="Your cart">
      <div className="drawer-head">
        <h2>Your cart</h2>
        <button className="icon-btn" onClick={onClose} aria-label="Close cart">✕</button>
      </div>

      {items.length === 0 ? (
        <p className="muted">Your cart is empty. Find your next read!</p>
      ) : (
        <form onSubmit={submit}>
          <ul className="lines">
            {items.map((b) => (
              <li key={b.id}>
                <div className="line-cover"><BookCover book={b} size="sm" /></div>
                <div className="line-info">
                  <strong>{b.title}</strong>
                  <span className="muted">{b.author} · {b.condition}</span>
                  <button type="button" className="link" onClick={() => onRemove(b.id)}>Remove</button>
                </div>
                <strong>{formatZAR(b.price)}</strong>
              </li>
            ))}
          </ul>

          {toFree > 0 ? (
            <p className="hint">Add {formatZAR(toFree)} more for free pickup-point or courier delivery.</p>
          ) : (
            <p className="hint hint-ok">🎉 You qualify for free standard delivery!</p>
          )}

          <h3 className="step">1. Delivery</h3>
          <div className="opts">
            {DELIVERY_OPTIONS.map((d) => {
              const t = computeTotals(items, d.id);
              return (
                <label key={d.id} className={"opt" + (delivery === d.id ? " sel" : "")}>
                  <input type="radio" name="delivery" checked={delivery === d.id} onChange={() => chooseDelivery(d.id)} />
                  <span className="opt-main">
                    <strong>{d.label}</strong>
                    <span className="muted">{d.blurb} · {d.eta}</span>
                  </span>
                  <strong>{t.deliveryFee === 0 ? "FREE" : formatZAR(t.deliveryFee)}</strong>
                </label>
              );
            })}
          </div>

          {needsAddress && (
            <div className="form">
              <label>Street address
                <input value={street} onChange={(e) => setStreet(e.target.value)} required maxLength={120} autoComplete="address-line1" />
              </label>
              <div className="two">
                <label>Suburb
                  <input value={suburb} onChange={(e) => setSuburb(e.target.value)} required maxLength={80} />
                </label>
                <label>City
                  <input value={city} onChange={(e) => setCity(e.target.value)} required maxLength={80} />
                </label>
              </div>
              <label>Postal code
                <input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} required inputMode="numeric" pattern="[0-9]{4}" maxLength={4} placeholder="8001" />
              </label>
            </div>
          )}

          <h3 className="step">2. Payment</h3>
          <div className="opts">
            {PAYMENT_OPTIONS.map((p) => {
              const ok = allowed(p.id);
              const why =
                p.id === "cod" ? "Collection orders only" : p.id === "instalments" ? `Orders from ${formatZAR(MIN_INSTALMENT_ORDER)}` : "";
              return (
                <label key={p.id} className={"opt" + (activePayment === p.id ? " sel" : "") + (ok ? "" : " off")}>
                  <input type="radio" name="payment" disabled={!ok} checked={activePayment === p.id} onChange={() => setPayment(p.id)} />
                  <span className="opt-main">
                    <strong>{p.label}</strong>
                    <span className="muted">{ok ? p.blurb : why}</span>
                  </span>
                </label>
              );
            })}
          </div>

          {activePayment === "instalments" && (
            <div className="plan">
              <div className="plan-pick" role="radiogroup" aria-label="Instalment plan">
                {INSTALMENT_PLANS.map((n) => (
                  <button type="button" key={n} className={"chip" + (plan === n ? " on" : "")} onClick={() => setPlan(n)}>
                    {n} × {formatZAR(totals.total / n)}
                  </button>
                ))}
              </div>
              <table className="sched">
                <tbody>
                  {schedule.map((s) => (
                    <tr key={s.number}>
                      <td>{s.number === 1 ? "Today" : formatDate(s.due)}</td>
                      <td>{formatZAR(s.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="muted">Interest-free. Final terms are confirmed in your instalment agreement.</p>
            </div>
          )}

          {activePayment === "card" && (
            <p className="muted">🔒 No card details are typed on this page. You'll pay on a secure payment-provider page.</p>
          )}

          <h3 className="step">3. Your details</h3>
          <div className="form">
            <label>Full name
              <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={80} autoComplete="name" />
            </label>
            <label>Cellphone
              <input value={phone} onChange={(e) => setPhone(e.target.value)} required inputMode="tel" placeholder="082 123 4567" autoComplete="tel" />
            </label>
            <label>Email (optional)
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" />
            </label>
          </div>

          <div className="sum">
            <div><span>Items ({items.length})</span><span>{formatZAR(totals.subtotal)}</span></div>
            <div><span>Delivery</span><span>{totals.deliveryFee === 0 ? "FREE" : formatZAR(totals.deliveryFee)}</span></div>
            <div className="sum-total"><span>Order total</span><span>{formatZAR(totals.total)}</span></div>
          </div>

          {status.kind === "error" && <p className="error" role="alert">{status.message}</p>}
          <button className="btn btn-primary btn-big btn-block" disabled={status.kind === "sending"}>
            {status.kind === "sending" ? "Placing order…" : `Place order · ${formatZAR(totals.total)}`}
          </button>
        </form>
      )}
    </aside>
  );
}
