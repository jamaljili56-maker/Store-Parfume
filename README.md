# NEBULA Parfums — luxury perfume store

A complete, production-style e-commerce store for the **NEBULA** fragrance house.
Built with Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4.
Trilingual: **English, العربية (full RTL) and Français**.

## Features

- **Storefront**: hero, collections, best sellers, limited-time deals with live countdowns, gift-coffret banner, new arrivals, brand story, reviews, benefits strip, newsletter.
- **Shop & category pages**: instant search, filters (collection, olfactive family, size, max price), sorting, empty states.
- **Product page**: zoomable image gallery, notes pyramid (top / heart / base), stock status, quantity, add to cart, buy now, wishlist, compare, specifications, reviews, related products, Product JSON-LD.
- **Cart drawer** with real-time updates, free-shipping progress bar, quantity controls.
- **Cart + checkout on one page**: discount codes (`NEBULA10` 10%, `AURA15` 15% from $250, `FIRST20` 20% from $300), cash on delivery and card payment, order confirmation page.
- **My account**: sign up / sign in, order history, address book, wishlist.
- **Compare page** (up to 4 fragrances) and **wishlist** (saved in the browser).
- **Admin dashboard** (`/en/admin`): revenue / orders / average order / low-stock KPIs, 14-day revenue chart, top products, product create / edit / delete, order status updates, inventory +/−, customer list.
- **Info pages**: About, Contact (message form saved to the database), Return Policy, FAQ (with FAQ JSON-LD).
- **SEO**: localized metadata, hreflang alternates, Open Graph, canonical URLs, `sitemap.xml`, `robots.txt`, Organization / WebSite / Product / FAQ structured data.
- **Analytics**: Google Analytics 4 and Meta Pixel load only when their IDs are set.
- **Security**: server-side validation with Zod, same-origin check on every mutation, scrypt password hashes, HMAC-signed httpOnly session cookie, React escaping, security headers, service-role keys never reach the browser.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Server Actions), React 19, TypeScript |
| Styling | Tailwind CSS 4, self-hosted fonts (Cormorant Garamond, Inter, Cairo via Fontsource) |
| Database | Built-in JSON database by default; **Supabase (Postgres)** when env vars are set |
| Validation | Zod |
| Images | `next/image` (WebP, lazy loading, responsive sizes) |

## Quick start

```bash
cd store
npm install
cp .env.example .env.local     # optional for local use
npm run dev
```

Open http://localhost:3000 — it redirects to `/en` (or `/ar`, `/fr`).

On first run the app creates `store/data/db.json` with the full catalog,
demo orders, coupons and two accounts. Delete that file to re-seed.

| Account | Email | Password |
| --- | --- | --- |
| Admin | `admin@nebula.com` | `Nebula@2026` |
| Customer | `demo@nebula.com` | `Demo@2026` |

- Admin login: http://localhost:3000/en/account → then open `/en/admin`.
- Test card (demo mode): `4242 4242 4242 4242`, any future expiry (`12/30`), any 3-digit CVC.
- **Payments are simulated.** No real charge is made. See "Payments" below.

## Project structure

```
store/
├─ public/
│  ├─ images/                 product & hero images (AI-generated, optimised JPEG)
│  ├─ logo-mark.svg           NEBULA mark
│  └─ icon.svg                favicon / app icon
├─ scripts/seed-supabase.mjs  seeds a Supabase project
├─ supabase/schema.sql        Postgres tables + RLS
├─ src/
│  ├─ actions/                server actions: checkout, account, admin, contact
│  ├─ app/
│  │  ├─ [locale]/            layout (RTL, fonts, providers, header/footer)
│  │  │  ├─ page.tsx          home
│  │  │  ├─ shop/             all fragrances + filters
│  │  │  ├─ category/[slug]/  collection pages
│  │  │  ├─ product/[slug]/   product detail + JSON-LD
│  │  │  ├─ cart/             cart + checkout
│  │  │  ├─ order/[number]/   confirmation
│  │  │  ├─ account/          orders, addresses, wishlist
│  │  │  ├─ admin/            dashboard
│  │  │  ├─ compare/ about/ contact/ faq/ returns/
│  │  ├─ sitemap.ts, robots.ts, not-found.tsx, icon.svg, globals.css
│  ├─ components/             Header, Footer, Hero, CartDrawer, ProductCard, DealCard, ShopClient, ProductGallery, ProductPurchase, CompareClient, CartClient, AccountClient, AdminDashboard, ...
│  ├─ data/catalog.json       5 categories, 10 products, 20 reviews, 3 coupons (EN/AR/FR)
│  └─ lib/
│     ├─ db.ts                table API + JSON backend + Supabase REST backend + seed
│     ├─ auth.ts, password.ts session, scrypt hashing
│     ├─ i18n.ts              dictionaries (en / ar / fr)
│     ├─ pricing.ts, format.ts, validation helpers, security.ts
│     ├─ whatsapp.ts          WhatsApp Cloud API order notification
│     └─ content.ts           About / FAQ / Return Policy copy
├─ .env.example
└─ next.config.ts             security headers, redirects, image formats
```

## Database

### Option A — local JSON (default, zero config)

Tables live in `store/data/db.json` (git-ignored). Good for local work and demos.
It needs a writable disk, so on a serverless host use Option B.

### Option B — Supabase (Postgres)

1. Create a project at https://supabase.com.
2. Open **SQL Editor** and run `supabase/schema.sql`.
3. Copy the project URL and the **service_role** key into `.env.local`:

   ```env
   SUPABASE_URL=https://<project>.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=<service_role key>
   ```

4. Seed the catalog and accounts: `npm run db:seed` (reads `.env.local`).
5. Restart the app. `lib/db.ts` switches to Supabase REST automatically.

The service role key is only used on the server. Row Level Security is enabled
with no public policies, so the anon key cannot read or write any table.

> Any PostgreSQL host works too: run `supabase/schema.sql` and point the app at
> it with an adapter in `src/lib/db.ts` (the table API is small: `select`, `insert`, `update`, `remove`).

## Payments

Checkout supports **cash on delivery** and **card**. Card data is validated on the
server (Luhn check, expiry, CVC format) and never stored. This demo does not
charge cards. To take real payments, replace the card branch in
`src/actions/checkout.ts` with a payment-intent call (for example Stripe or a
local provider such as CMI / PayTabs), create the order only after the provider
confirms, and keep the same order model.

## WhatsApp notifications

Each new order builds a summary message (`src/lib/whatsapp.ts`):

- If `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID` and `WHATSAPP_TO` are set, it is sent
  through the WhatsApp Cloud API.
- Otherwise it is printed in the server log (as in this demo).
- `NEXT_PUBLIC_WHATSAPP_NUMBER` controls the floating chat button.

## Analytics & SEO

- Set `NEXT_PUBLIC_GA_ID` and/or `NEXT_PUBLIC_META_PIXEL_ID` to enable tracking.
- Set `NEXT_PUBLIC_SITE_URL` in production so canonical URLs, Open Graph,
  JSON-LD and the sitemap use the real domain.

## Security notes

- All mutations are Server Actions with Zod schemas and an Origin/Host check (`assertSameOrigin`).
- Passwords: scrypt with a per-user salt. Sessions: HMAC-SHA256 signed cookie, `httpOnly`, `sameSite=lax`, `secure` in production.
- Prices, stock, coupons and totals are recalculated on the server at checkout.
- Admin actions call `requireAdmin()` on every request.
- `next.config.ts` adds `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and HSTS.

## Deploy

### Vercel (recommended)

1. Push the `store` folder to a Git repository.
2. Import it in Vercel (framework preset: Next.js; build `npm run build`).
3. Use Supabase (Option B) and add the environment variables from `.env.example`:
   `NEXT_PUBLIC_SITE_URL`, `AUTH_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, optional WhatsApp / analytics IDs.
4. Deploy, then set `NEXT_PUBLIC_SITE_URL` to the final domain and redeploy.

### VPS / Docker / Node host

```bash
npm ci
npm run build
npm start        # serves on port 3000 behind your reverse proxy
```

A persistent disk lets you keep the JSON database; otherwise use Supabase.

## Quality checks

```bash
npm run typecheck   # tsc --noEmit
npm run build       # production build
```

## Notes and limits

- Product visuals are AI-generated product renders; the NEBULA logo is hand-built SVG (`public/logo-mark.svg`, `src/components/Logo.tsx`).
- Card payment is simulated, review submission by customers is not implemented (reviews come from the seed data), and newsletter signup shows a confirmation without storing the email.
- Translations are provided for all UI text and catalog content. Admin-created products reuse the English description for AR/FR until edited.
