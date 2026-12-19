-- NEBULA Parfums — Supabase / PostgreSQL schema
-- Run this once in the Supabase SQL editor, then run: npm run db:seed
-- All access comes from the Next.js server with the service role key,
-- so Row Level Security is enabled with no public policies.

create table if not exists public.categories (
  id text primary key,
  slug text not null unique,
  name jsonb not null,
  "desc" jsonb not null,
  image text not null
);

create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  name jsonb not null,
  tagline jsonb not null,
  "desc" jsonb not null,
  notes jsonb not null,
  price numeric not null,
  "compareAt" numeric,
  category text not null,
  family text not null,
  concentration text not null,
  size text not null,
  "sizeMl" numeric not null default 0,
  image text not null,
  gallery jsonb not null default '[]',
  stock integer not null default 0,
  rating numeric not null default 0,
  "reviewCount" integer not null default 0,
  badges jsonb not null default '[]',
  "dealEndsAt" timestamptz,
  sku text not null,
  longevity text not null default '',
  sillage text not null default '',
  "madeIn" text not null default '',
  "createdAt" timestamptz not null default now(),
  active boolean not null default true
);

create table if not exists public.reviews (
  id text primary key,
  "productId" text not null,
  author text not null,
  rating integer not null,
  date text not null,
  text jsonb not null
);

create table if not exists public.users (
  id text primary key,
  name text not null,
  email text not null unique,
  phone text not null default '',
  "passwordHash" text not null,
  role text not null default 'customer',
  "createdAt" timestamptz not null default now()
);

create table if not exists public.addresses (
  id text primary key,
  "userId" text not null,
  label text not null,
  city text not null,
  line text not null,
  phone text not null default '',
  "isDefault" boolean not null default false
);

create table if not exists public.orders (
  id text primary key,
  number text not null unique,
  "userId" text,
  customer jsonb not null,
  address jsonb not null,
  items jsonb not null,
  subtotal numeric not null,
  discount numeric not null default 0,
  coupon text,
  shipping numeric not null default 0,
  total numeric not null,
  payment text not null,
  status text not null default 'pending',
  "createdAt" timestamptz not null default now(),
  locale text not null default 'en'
);

create table if not exists public.coupons (
  code text primary key,
  percent numeric not null,
  "minSubtotal" numeric not null default 0,
  active boolean not null default true
);

create table if not exists public.messages (
  id text primary key,
  name text not null,
  email text not null,
  subject text not null,
  body text not null,
  "createdAt" timestamptz not null default now()
);

-- Server-only access: lock every table down for anon/authenticated roles.
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.reviews enable row level security;
alter table public.users enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.coupons enable row level security;
alter table public.messages enable row level security;
