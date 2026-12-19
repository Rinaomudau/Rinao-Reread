import type { Book, DeliveryId, PaymentId, Totals } from "./types";

/** Shared by the browser (to show prices) and the server (to recompute them). */

export const FREE_DELIVERY_OVER = 500;
export const MIN_INSTALMENT_ORDER = 200;
export const INSTALMENT_PLANS = [2, 3, 4] as const;

export interface DeliveryOption {
  id: DeliveryId;
  label: string;
  blurb: string;
  eta: string;
  fee: number;
  needsAddress: boolean;
  /** Free once the basket reaches FREE_DELIVERY_OVER */
  freeOverThreshold: boolean;
}

export const DELIVERY_OPTIONS: readonly DeliveryOption[] = [
  { id: "collect", label: "Collect in store", blurb: "Pick up your books in Cape Town", eta: "Ready in 24 hours", fee: 0, needsAddress: false, freeOverThreshold: false },
  { id: "pickup", label: "Pickup point", blurb: "Collect from a convenient pickup point", eta: "3–5 working days", fee: 55, needsAddress: false, freeOverThreshold: true },
  { id: "courier", label: "Courier to your door", blurb: "Delivered to your address", eta: "2–4 working days", fee: 70, needsAddress: true, freeOverThreshold: true },
  { id: "express", label: "Express courier", blurb: "Fastest door-to-door delivery", eta: "Next working day", fee: 120, needsAddress: true, freeOverThreshold: false }
];

export interface PaymentOption {
  id: PaymentId;
  label: string;
  blurb: string;
}

export const PAYMENT_OPTIONS: readonly PaymentOption[] = [
  { id: "card", label: "Card", blurb: "Visa or Mastercard through a secure payment link" },
  { id: "eft", label: "Instant EFT", blurb: "Pay from your bank. Books are held while we confirm" },
  { id: "instalments", label: "Pay in instalments", blurb: "Split into 2–4 monthly payments, interest-free" },
  { id: "cod", label: "Pay on collection", blurb: "Cash or card in store (collection orders only)" }
];

export const getDelivery = (id: string): DeliveryOption | undefined =>
  DELIVERY_OPTIONS.find((d) => d.id === id);

export const isPaymentId = (v: unknown): v is PaymentId =>
  typeof v === "string" && PAYMENT_OPTIONS.some((p) => p.id === v);

export function computeTotals(books: ReadonlyArray<Pick<Book, "price">>, deliveryId: DeliveryId): Totals {
  const subtotal = books.reduce((s, b) => s + b.price, 0);
  const opt = getDelivery(deliveryId);
  const free = Boolean(opt?.freeOverThreshold) && subtotal >= FREE_DELIVERY_OVER;
  const deliveryFee = !opt || free ? 0 : opt.fee;
  return { subtotal, deliveryFee, total: subtotal + deliveryFee };
}

export function paymentAllowed(payment: PaymentId, delivery: DeliveryId, total: number): boolean {
  if (payment === "cod") return delivery === "collect";
  if (payment === "instalments") return total >= MIN_INSTALMENT_ORDER;
  return true;
}

export interface Instalment {
  number: number;
  due: Date;
  amount: number;
}

/** Splits in whole cents so the parts always add up exactly. First payment is due today. */
export function instalmentSchedule(total: number, parts: number, from: Date = new Date()): Instalment[] {
  const cents = Math.round(total * 100);
  const base = Math.floor(cents / parts);
  const remainder = cents - base * parts;
  return Array.from({ length: parts }, (_, i) => ({
    number: i + 1,
    due: new Date(from.getFullYear(), from.getMonth() + i, from.getDate()),
    amount: (base + (i === 0 ? remainder : 0)) / 100
  }));
}

export const CONDITION_NOTES: Record<string, string> = {
  "Like New": "Looks unread. No marks, creases or highlighting.",
  Good: "Gently read. Minor shelf wear, clean pages.",
  Fair: "Clearly read. Some wear, possible notes or yellowing. Fully readable.",
  "Well Loved": "Heavy wear such as a cracked spine, but every page is there."
};
