-- Run in the Supabase SQL editor.

create table if not exists public.books (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  author      text not null,
  genre       text not null,
  condition   text not null check (condition in ('Like New','Good','Fair','Well Loved')),
  price       numeric(10,2) not null check (price >= 0),
  description text,
  in_stock    boolean not null default true,
  cover_color text,
  created_at  timestamptz not null default now()
);

create table if not exists public.orders (
  id            uuid primary key default gen_random_uuid(),
  reference     text not null unique,
  customer_name text not null,
  phone         text not null,
  email         text,
  book_ids      text[] not null,
  delivery      text not null check (delivery in ('collect','pickup','courier','express')),
  address       jsonb,
  payment       text not null check (payment in ('card','eft','cod','instalments')),
  instalments   int check (instalments between 2 and 4),
  subtotal      numeric(10,2) not null,
  delivery_fee  numeric(10,2) not null,
  total         numeric(10,2) not null,
  status        text not null default 'pending' check (status in ('pending','paid','shipped','completed','cancelled')),
  created_at    timestamptz not null default now()
);

-- Row Level Security
alter table public.books enable row level security;
alter table public.orders enable row level security;

-- The public can browse the catalogue...
create policy "Anyone can read books"
  on public.books for select using (true);

-- ...but orders have NO public policies at all. Customers cannot read,
-- create or change orders directly. Orders are created only by the
-- server-side API route, which uses the service role key (it bypasses RLS)
-- and recalculates every price from the books table.
