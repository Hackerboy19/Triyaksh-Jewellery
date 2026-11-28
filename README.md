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
the illustrative photography (see below). Without them it still works, with fallback fonts and empty
image slots.

Open `#admin` (there is an "Open admin" link in the announcement bar) for the dashboard.

## What is in it

**Storefront**

| Area | What it does |
| --- | --- |
| Home | Promotional hero banners, shop by category, trending, new arrivals, wedding/bridal, featured campaign, curated collections, lookbook strip, brand story, craftsmanship and trust |
| Navigation | All Jewellery, Gold, Diamond, Earrings, Rings, Necklaces, Wedding, Gifting — image-led mega-menus, occasion and price navigation, search with suggestions, account, wishlist, bag |
| Shop | Product grid, filters (category, price, metal, purity, gemstone, occasion), sort (popularity, newest, price), quick view, wishlist, mobile filter drawer |
| Product page | Zoom gallery, description, gold purity and diamond info, live price breakdown, delivery estimate by PIN code, Add to bag, WhatsApp enquiry, similar and related pieces, sticky buy bar on mobile |
| Customer care | Store locator and appointment booking, contact and WhatsApp, care guides, FAQs, shipping and returns |
| Orders | Bag drawer with offer codes, checkout, order confirmation with progress tracker, account page |
| Motion | Page veil transitions, card → product shared-element transition, image reveals, parallax, magnetic buttons, pinned horizontal lookbook, hero slider |

**Admin** (`#admin`)

Overview · Products (full CRUD) · Inventory · Pricing and gold rates (including bulk edits) ·
Structure (categories, occasions, collections, price bands, navigation) · Homepage (section order and
visibility, banners, campaigns, trust items, gallery) · Content (stores, FAQs, care guides, offers) ·
Orders · Customers · Enquiries · Media library (upload, compression, focal-point picker) · Settings.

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

Covered: every route, filters/sort/quick view, product page and PIN check, bag → checkout → order,
every admin view, admin CRUD with storefront propagation, orders and pricing, mobile menu / filter
drawer / sticky buy bar, horizontal overflow at 390, 360 and 320 px, reduced-motion, lookbook pinned
scroll and keyboard focus. Images are replaced with local gradient fixtures during tests.

## Honest limits

* **Sample catalogue.** Six sample pieces. Names, weights, making charges, stone values and prices are
  placeholders; diamond carat, clarity, colour and certification read "To be confirmed".
* **Gold rates are indicative** only — set real ones in Admin › Pricing.
* **Placeholders to replace.** Store addresses, phone, email, WhatsApp number, hours, delivery rules,
  shipping, returns and care copy are all editable in the admin and clearly marked as such.
* **Browser-only data.** Everything lives in `localStorage`: nothing syncs between devices or visitors,
  clearing site data resets it, and there is **no payment, no real order handling and no email**.
  Going live needs a backend (products, orders, auth) and a payment gateway.
* **Images are hotlinked** from the concept site at
  `https://triyaksh-luxury-concept-2026.neighborlycomet4.chatgpt.site/assets/` (the `BASE` constant in
  `src/js/data.js`), which describes them as illustrative. Several of its file names do not match what
  the photographs show, so the alt text was written from what is visible. Upload Triyaksh's own
  photography in Admin › Media, or change `BASE`, before launch.
* **Admin has no login.** It is a prototype dashboard; add real authentication with a real backend.
* **Reference, not copy.** A large Indian jewellery retailer's site was used only as a *functional and
  UX* reference for what a premium jewellery shop offers (navigation depth, filters, product-page
  content, store and appointment flows). No branding, logo, copy, imagery or page layout was taken;
  the identity here — ivory / sand / champagne / charcoal, Cormorant Garamond + Manrope — is original.

## Licence

No licence has been chosen yet. Until one is added, all rights are reserved by the repository owner.
