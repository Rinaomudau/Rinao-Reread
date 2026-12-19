# RinaoReRead

A second-hand book marketplace built with **Next.js (App Router) + TypeScript** and **Supabase / Postgres**.

## Features
- Amazon-style storefront: search bar, category strip, sidebar filters (category, condition, max price, hide sold), sorting, "Under R60" and "Like New" shelves
- **Generated book covers**: unique SVG artwork per book, chosen by genre (sun, arches, orbits, code grid, bars, stars, columns, waves) and varied by title
- Product page with condition guide, "Add to cart" and "Buy now"
- Cart saved in the browser
- **Delivery options**: collect in store, pickup point, courier, express. Free standard delivery over R500
- **Payment options**: card (secure payment link), instant EFT, pay on collection, and **interest-free instalments** (2, 3 or 4 payments with a payment schedule, orders from R200)
- Server-side order API that validates input and recalculates every price and fee itself
- Strict TypeScript (`strict`, `noUncheckedIndexedAccess`), no `any`

## Run it
```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
```
Without Supabase keys it runs in **demo mode** on sample books. Orders are accepted but not saved, and no money moves.

## Connect Supabase (optional)
1. Create a Supabase project and run `supabase/schema.sql` in the SQL editor.
2. Copy `.env.example` to `.env.local` and fill in the URL, the anon key and the service role key.
3. Add books in the Supabase table editor (`cover_color` is a hex colour like `#2f5d50`).

## Security notes
- The browser only ever uses the public anon key, which can only read the catalogue.
- `orders` has no public RLS policies. Orders are created only by `/api/order` using the server-only `SUPABASE_SERVICE_ROLE_KEY` (never prefixed `NEXT_PUBLIC_`).
- The API never trusts prices from the browser: it looks books up in the catalogue and recomputes subtotal, delivery and total.
- Each book is a single copy. The API claims the book (`in_stock = false`) before creating the order, and releases it if anything fails, so two people can't buy the same copy.
- No card numbers are collected or stored anywhere in this app.

## Going live: real payments
This demo does not take real payments. To go live, add a South African payment provider (for example PayFast, Yoco or Ozow) that redirects to its own hosted payment page, and confirm payment through its webhook before setting an order to `paid`. Real instalment plans need a licensed provider, because credit checks and agreements can't be done by the store itself.
