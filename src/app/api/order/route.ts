import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getBooks } from "@/lib/books";
import { getServerSupabase } from "@/lib/supabase";
import {
  INSTALMENT_PLANS,
  computeTotals,
  getDelivery,
  isPaymentId,
  paymentAllowed
} from "@/lib/checkout";
import type { Address, DeliveryId, OrderRequest } from "@/lib/types";

const PHONE_RE = /^\+?[0-9 ()-]{9,18}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const str = (v: unknown, max: number): string =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

function parseAddress(v: unknown): Address | null {
  if (typeof v !== "object" || v === null) return null;
  const a = v as Record<string, unknown>;
  const address: Address = {
    street: str(a.street, 120),
    suburb: str(a.suburb, 80),
    city: str(a.city, 80),
    postalCode: str(a.postalCode, 10)
  };
  const ok = address.street && address.suburb && address.city && /^[0-9]{4}$/.test(address.postalCode);
  return ok ? address : null;
}

function parse(body: unknown): OrderRequest | string {
  if (typeof body !== "object" || body === null) return "Invalid request";
  const b = body as Record<string, unknown>;

  const name = str(b.name, 80);
  const phone = str(b.phone, 20);
  const email = str(b.email, 120);
  const bookIds = Array.isArray(b.bookIds)
    ? Array.from(new Set(b.bookIds.filter((x): x is string => typeof x === "string")))
    : [];

  if (name.length < 2) return "Please enter your name";
  if (!PHONE_RE.test(phone)) return "Please enter a valid cellphone number";
  if (email && !EMAIL_RE.test(email)) return "Please enter a valid email address";
  if (bookIds.length === 0 || bookIds.length > 30) return "Your cart is empty";

  const delivery = getDelivery(str(b.delivery, 20));
  if (!delivery) return "Please choose a delivery option";

  let address: Address | undefined;
  if (delivery.needsAddress) {
    const parsed = parseAddress(b.address);
    if (!parsed) return "Please enter a complete delivery address (4-digit postal code)";
    address = parsed;
  }

  if (!isPaymentId(b.payment)) return "Please choose a payment method";

  let instalments: number | undefined;
  if (b.payment === "instalments") {
    const n = Number(b.instalments);
    if (!(INSTALMENT_PLANS as readonly number[]).includes(n)) return "Please choose an instalment plan";
    instalments = n;
  }

  return { name, phone, email: email || undefined, bookIds, delivery: delivery.id as DeliveryId, address, payment: b.payment, instalments };
}

export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const order = parse(json);
  if (typeof order === "string") return NextResponse.json({ error: order }, { status: 400 });

  // Prices come from the catalogue, never from the browser.
  const catalogue = await getBooks();
  const books = [];
  for (const id of order.bookIds) {
    const book = catalogue.find((b) => b.id === id);
    if (!book || !book.inStock) {
      return NextResponse.json(
        { error: `Sorry, ${book ? `"${book.title}"` : "a book in your cart"} is no longer available.` },
        { status: 409 }
      );
    }
    books.push(book);
  }

  const totals = computeTotals(books, order.delivery);
  if (!paymentAllowed(order.payment, order.delivery, totals.total)) {
    return NextResponse.json({ error: "That payment method isn't available for this order" }, { status: 400 });
  }

  const reference = `RR-${crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase()}`;
  const summary = { reference, total: totals.total, payment: order.payment, delivery: order.delivery };

  const db = getServerSupabase();
  if (!db) {
    return NextResponse.json({ ok: true, demo: true, ...summary });
  }

  // Claim the books first so two people can't buy the same single copy.
  const { data: claimed, error: claimError } = await db
    .from("books")
    .update({ in_stock: false })
    .in("id", order.bookIds)
    .eq("in_stock", true)
    .select("id");

  if (claimError || !claimed) {
    console.error("Claim failed:", claimError?.message);
    return NextResponse.json({ error: "Could not place your order" }, { status: 500 });
  }
  if (claimed.length !== order.bookIds.length) {
    const ids = claimed.map((r: { id: string }) => r.id);
    if (ids.length) await db.from("books").update({ in_stock: true }).in("id", ids);
    return NextResponse.json({ error: "One of your books was just sold. Please review your cart." }, { status: 409 });
  }

  const { error: insertError } = await db.from("orders").insert({
    reference,
    customer_name: order.name,
    phone: order.phone,
    email: order.email ?? null,
    book_ids: order.bookIds,
    delivery: order.delivery,
    address: order.address ?? null,
    payment: order.payment,
    instalments: order.instalments ?? null,
    subtotal: totals.subtotal,
    delivery_fee: totals.deliveryFee,
    total: totals.total,
    status: "pending"
  });

  if (insertError) {
    console.error("Order insert failed:", insertError.message);
    await db.from("books").update({ in_stock: true }).in("id", order.bookIds); // release the books
    return NextResponse.json({ error: "Could not save your order" }, { status: 500 });
  }

  revalidatePath("/");
  return NextResponse.json({ ok: true, ...summary });
}
