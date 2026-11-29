# Triyaksh Fine Jewellery

A minimal, contemporary luxury jewellery storefront **and** its admin dashboard, shipped as a single
self-contained HTML file. Hash-routed pages, cinematic GSAP motion, a complete product / order / CMS
back office, responsive from 320 px up, reduced-motion aware.

> **This is a prototype.** Read [Honest limits](#honest-limits) before showing it to anyone as a
> finished shop.

## Run it

```bash
# nothing to install — just open the built file
open dist/index.html          # or double-click it
```

It needs internet for three things only: GSAP (cdnjs), Google Fonts (Cormorant Garamond + Manrope) and
Triyaksh's product photography, loaded from triyakshjewelry.com (see below). Without them it still works, with fallback fonts and empty
image slots.

Open `#admin` (there is an "Open admin" link in the announcement bar) for the dashboard.

## Database (Vercel + Upstash Redis)

Without a database the site runs entirely in each visitor's browser. With one, the catalogue
and settings are shared by every visitor, the admin signs in with a password and every admin
change is saved, and orders, sign-ups, enquiries and appointments reach the admin.

**Set it up once (about 5 minutes, free tier):**
1. Vercel → your project → **Storage** → **Create Database** → **Upstash for Redis** (free) →
   connect it to this project. Vercel adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
2. Vercel → project → **Settings → Environment Variables** → add `ADMIN_PASSWORD` (a long password).
3. **Deployments → Redeploy.**
4. Open `/admin`, sign in. The first sign-in publishes the shop from that browser to the
   database (sample orders and customers are left out). From then on every save goes to the database.

**How it works:** `api/` holds Vercel functions with no dependencies — `db` (public catalogue,
admin save), `login` (password → 12-hour token; 10 wrong tries per 15 minutes per address),
`admin` (everything, admin only), `records` (orders, customers, enquiries, appointments, media),
`order` (shopper checkout: the server assigns the order number, checks pieces are live and
priced, and takes stock down exactly). Stock and sales are counters kept apart from the
catalogue (`tf:stock`, `tf:sales`): orders change them with an exact decrement that is undone if
a piece would go below zero, catalogue saves never touch them, and the admin sends a stock number
only when it was changed. Catalogue saves carry the version they started from; if another admin
window saved first, the two are merged (sections, and pieces one by one) and the admin is told. Shoppers can add enquiries and appointments and save their own
customer details; they cannot read or delete anything else. The admin header shows
"Saved to database", "Saving…" or "Not saved — Retry".

**Limits:** prices on an order are calculated in the shopper's browser and checked only for
availability (no payment is taken). Uploaded images are stored in the database as well; keep
the media library to about 20 images (Upstash's free plan limits each request to about 1 MB),
or move images to Vercel Blob for a large library. The project's Vercel **Root Directory** must
be the repository root (not `dist`) for the `api/` functions to deploy.

Tests: `tests/database.py` runs the real functions against `tests/dev_server.js`, a local
stand-in for Vercel and the Upstash REST API.

## What is in it

**Storefront**

| Area | What it does |
| --- | --- |
| Home | Promotional hero banners, shop by category, trending, new arrivals, wedding/bridal, featured campaign, curated collections, lookbook strip, brand story, craftsmanship and trust |
| Navigation | All Jewellery, Gold, Diamond, Earrings, Rings, Necklaces, Wedding, Gifting — image-led mega-menus, occasion and price navigation, search with suggestions, account, wishlist, bag |
| Shop | Product grid, filters (category, price, metal, purity, gemstone, occasion), sort (popularity, newest, price), quick view, wishlist, mobile filter drawer |
| Product page | Zoom gallery, description, gold purity and diamond info, live price breakdown, delivery estimate by PIN code, Add to bag, WhatsApp enquiry, similar and related pieces, sticky buy bar on mobile |
| Customer care | Store locator and appointment booking, contact and WhatsApp, care guides, FAQs, shipping and returns |
| Compare | Tick up to three pieces on any card or product page; a tray follows you and opens a side-by-side table (price, metal, purity, weights, stones, availability) that flags the lowest price |
| Gold rates | Header popover with today's indicative rates (editable in Admin › Pricing) |
| Share and SEO | Share a piece with the native share sheet (copy-link fallback); per-piece page title, description, Open Graph tags and `Product` JSON-LD. Sample pieces carry no price in JSON-LD |
| Piece details | Jewellery type, gender, metal colour, sizes (ring size, chain length… — customers must pick one before adding to bag), height and width, gemstone and diamond count/shape/setting, BIS hallmark and HUID, return window, lifetime exchange, buyback, customisation and made-to-order lead time, shown as specs and assurance badges; gender and metal-colour shop filters |
| India & state prices | Every weight-priced piece uses the India (national) rate, or the shopper's state rate when state prices are on (Admin › Pricing › State prices: each state's ₹/g difference for 24K gold and silver; 22K/18K/14K follow by purity). Shoppers choose a state in the gold-rate menu or on the piece page; their PIN code or delivery state suggests it, and orders record the rate used |
| Gifting | Optional gift note at checkout, shown on the confirmation and on the packing slip (the slip then hides amounts) |
| Orders | Bag drawer with offer codes, checkout, order confirmation with progress tracker, account page |
| Motion | Page veil transitions, card → product shared-element transition, image reveals, parallax, magnetic buttons, pinned horizontal lookbook, hero slider |

**Admin** (`#admin`)

Live preview on every edit form — the storefront as it will look with unsaved changes, desktop or phone, drawn with the shop's own templates in an isolated frame · Overview (with order-value-by-week, orders-by-status and sales-by-category charts, each with a screen-reader table) · Products (full CRUD) · Inventory · Pricing and gold rates (including bulk edits) ·
Structure (categories, occasions, collections, price bands, navigation) · Homepage (section order and
visibility, banners, campaigns, trust items, gallery) · Content (stores, FAQs, care guides, offers) ·
Orders (printable packing slip) · Customers · Enquiries · Media library (upload, compression, focal-point picker) · Settings (backup and restore, plus CSV export of pieces, orders and customers).

Every homepage section, banner, product, category, image, price, offer and collection is editable
there, and edits show on the storefront immediately.

## Project layout

```
build.py                 assembles src/ → dist/index.html
src/
  html/
    head.html            doctype, meta, font links (opens <style>)
    scripts.html         GSAP tags + tiny bootstrap, closes <head>
    body.html            page shell (header, mega-menu, drawers, page containers, admin shell)
    system.html          the /#system design-spec page
  styles/
    base.css             design tokens, typography, layout, storefront components
    commerce-admin.css   shop, product page, checkout, admin dashboard
    overrides.css        late fixes and mobile polish
  js/                    concatenated in this order into one block scope
    data.js              seed data, pricing engine, delivery rules, storage keys
    core.js              overlays, bag, search, modals, image slots
    home-shop-product.js home sections, hero slider, shop + filters, product page
    pages-router.js      collections, story, craft, lookbook, stores, contact, help,
                         checkout, order, account, footer, motion, hash router + boot
    admin.js             the whole admin engine
tests/                   Playwright end-to-end checks (see below)
dist/index.html          the built, ready-to-open site (committed)
```

Build after any change under `src/`:

```bash
python3 build.py          # writes dist/index.html (and dist/bundle.js for `node --check`)
```

No bundler, no framework, no package install needed for the site itself.

## How it works

* **Routing** – hash routes: `#home`, `#shop?cat=rings&metal=Yellow Gold&sort=asc`,
  `#product-<id>`, `#collections`, `#story`, `#craft`, `#lookbook`, `#stores`, `#contact`,
  `#help?tab=faq|shipping|care`, `#checkout`, `#order-<no>`, `#account`, `#admin?v=<view>`, `#system`.
* **Data** – one object held in `localStorage` under `tfdb3` (the session is `tfs3`, the remembered
  PIN code `tfpin`). It is seeded on first load by `seedDB()` in `src/js/data.js`. Clear those keys,
  or use Admin › Settings, to reset.
* **Pricing** – `calc(p)` = net weight × gold rate for the purity + making charge % + stone value,
  plus GST, minus the product discount, with an optional fixed-price override. The rate table lives
  in Admin › Pricing.
* **Images** – each image is a "slot" with a source and a focal point (`fx`, `fy`, `z`) so crops stay
  on the jewellery at every aspect ratio. Sources are URLs or `media:<id>` references to files
  uploaded in Admin › Media (stored as compressed data URLs).
* **Admin engine** – each view is `{draw, ev, inp, ch, tabs, act}` in `src/js/admin.js`. List editors
  (banners, campaigns, categories, stores, FAQs, …) are generated from small schema objects (`CF`),
  so adding a new editable list is a few lines.

## Tests

Playwright checks drive the real built page on desktop (1440 × 900) and phone (390 × 844) and fail on
any console or page error.

```bash
cd tests
npm install                  # GSAP locally, so the suite runs offline
pip install -r requirements.txt && playwright install chromium   # or set CHROME=/path/to/chrome
python3 run_all.py
```

Covered: compare tray and modal, share, SEO tags, gift checkout, admin charts, CSV export and packing slips, plus every route, filters/sort/quick view, product page and PIN check, bag → checkout → order,
every admin view, admin CRUD with storefront propagation, orders and pricing, mobile menu / filter
drawer / sticky buy bar, horizontal overflow at 390, 360 and 320 px, reduced-motion, lookbook pinned
scroll and keyboard focus. Images are replaced with local gradient fixtures during tests.

## Honest limits

* **Real catalogue, price on request.** The 20 pieces, photographs, banners, brand copy, Jaipur boutique
  address, phone, email, WhatsApp and Instagram come from triyakshjewelry.com. As on that site, every piece is
  *price on request*, so its button opens WhatsApp. To sell a piece online, enter its metal, purity, weights,
  making and stone value (or a fixed price) in Admin › Pieces and switch off "price on request" — the
  price breakdown, bag and checkout then work. Metal, purity, weights and stone details were not published
  on the site and read "To be confirmed"; stock counts (3 each) are placeholders.
* **Gold rates are indicative** only — set real ones in Admin › Pricing.
* **Placeholders to replace.** Boutique hours, delivery rules, shipping, returns and care copy, and the
  sample customers and orders in the admin, are editable there and clearly marked as such.
* **Browser-only data.** Everything lives in `localStorage`: nothing syncs between devices or visitors,
  clearing site data resets it, and there is **no payment, no real order handling and no email**.
  Going live needs a backend (products, orders, auth) and a payment gateway.
* **Images are hotlinked** from Triyaksh's Shopify store (`cdn.shopify.com` and `triyakshjewelry.com/cdn`;
  the `SRC` map in `src/js/data.js`). If a photo is replaced or removed there, it disappears here too — for
  launch, upload the photos in Admin › Media or host them with the site. Alt text was written from what
  each photograph shows.
* **SEO is limited by hash routing.** Pages live at `#product-…`, so search engines see one document; the per-piece tags and JSON-LD help link previews and tools that run scripts, not full crawling. Real indexing needs server-side or path-based routes.
* **The packing slip is not a tax invoice.** It lists items and, for non-gift orders, amounts, and says so; GST invoicing needs a proper billing system.
* **Live gold and silver rates.** Admin › Pricing fetches international spot prices for gold, silver and
  platinum (gold-api.com, converted with open.er-api.com; xaus.com as a fallback) and fills 24K, 22K (91.6%),
  18K (75%), 14K (58.5%), silver 925 and platinum (95%). Indian market rates sit above international spot
  (import duty and local premium), so set the premium % once against your bullion dealer or the IBJA rate.
  The optional daily update runs in the browser that has it switched on; for visitors to get it, the setting
  must be in the deployed data (or served from a backend).
* **Admin login comes with the database.** Without the database set up there is no login. It is a prototype dashboard; add real authentication with a real backend.
* **Reference, not copy.** A large Indian jewellery retailer's site was used only as a *functional and
  UX* reference for what a premium jewellery shop offers (navigation depth, filters, product-page
  content, store and appointment flows). No branding, logo, copy, imagery or page layout was taken;
  the identity here — ivory / sand / champagne / charcoal, Cormorant Garamond + Manrope — is original.

## Licence

No licence has been chosen yet. Until one is added, all rights are reserved by the repository owner.
