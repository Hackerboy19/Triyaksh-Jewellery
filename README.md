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

**Optional integrations** (add the variables in Vercel, then redeploy):

| Feature | Variables | Without them |
|---|---|---|
| Owner sign-in | `ADMIN_PASSWORD` | the admin shows a setup screen (demo mode is an explicit choice) |
| Cloud image storage (Cloudinary) | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | images are kept in the database (keep the library small) |
| Email alerts (Resend) — new orders, enquiries, low stock, test email | `RESEND_API_KEY`, `NOTIFY_FROM` (a sender on a domain verified in Resend) | no emails; the admin says so |
| AI answers in the concierge (Claude) | `ANTHROPIC_API_KEY` (optional `CHAT_MODEL`, default `claude-haiku-5-5`) | the built-in concierge answers everything from the shop's data |
| Team on WhatsApp — order alerts, commands, team chat (Meta WhatsApp Cloud API) | `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`; optional `WHATSAPP_TEMPLATE` (+ `WHATSAPP_TEMPLATE_LANG`) | no WhatsApp; email alerts still work |
| Online card / netbanking payments (Razorpay) | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` + a payment step (not built) | checkout offers boutique, bank transfer / UPI and (if switched on) cash on delivery |

**Price display.** Admin › Pricing › Price display: show or hide every price in the shop (hidden
prices show your own label, e.g. “Price on request”, with a WhatsApp enquiry instead of Add to bag,
and the server refuses online orders), switch the price breakup and the struck-through original
price on or off, and show or hide the price of each piece. The admin always sees every price.

**Concierge (chat).** A chat button in the shop (bottom right; hidden in the admin) searches the
collection in plain words ("emerald rings under 2 lakh", "gifts for my wife", "new arrivals"),
answers from the FAQs, care guides, boutiques, delivery rules, gold rates and offers, checks
delivery by PIN, adds pieces to the bag (asking the size when needed), applies coupons, takes the
whole order inside the chat — through the same `placeOrder()` as the checkout page, so the server
prices it — tracks orders (on another device only with the order number **and** the email or phone
used on it, via `api/chat`), and hands over to WhatsApp or leaves a message in Admin › Enquiries.
Every price shows whether it is estimated or verified. With `ANTHROPIC_API_KEY`, open-ended
questions go to Claude with the published catalogue and policies as its only source (pieces it
names are checked against the catalogue; 40 questions per 10 minutes per address). Name, greeting,
suggestions, WhatsApp hand-over and AI answers are set in Admin › Settings › Concierge.

**Team on WhatsApp.** In Admin › Settings › Team on WhatsApp the owner adds team members (name,
number, which alerts each gets — new orders, enquiries and customer messages, low stock, order
updates — whether they are in the team chat and whether they may change orders). Then:
* new orders, enquiries and low stock arrive on WhatsApp at once;
* team members reply with commands: `orders`, `today` / `week` / `month`, `TF-1005`,
  `confirm TF-1005`, `process TF-1005`, `dispatch TF-1005 BlueDart AWB123`, `deliver TF-1005`,
  `paid TF-1005 110081 UPI-REF`, `cancel TF-1005 reason`, `stock emerald`, `low`, `enquiries`, `help`
  — order changes go through the same rules as the admin (stock, history, activity log);
* anything else a team member sends is passed to the rest of the team (a team chat through the
  shop's number), which the admin can also read and post to;
* customers who message the shop's number become enquiries and the team is told.
Setup: Meta for Developers → app with WhatsApp → add the business number; add the variables above
in Vercel; set the webhook to `https://<your-site>/api/whatsapp` with the verify token and subscribe
to `messages`. WhatsApp allows free text only within 24 hours of a person's last message, so for
reliable alerts create an approved utility template whose body is `{{1}}` and set `WHATSAPP_TEMPLATE`;
ask each team member to send `help` to the number once.

**How it works:** `api/` holds Vercel functions with no dependencies (10 functions, under the Hobby limit of 12):

* `db` — public catalogue (cost prices removed) and the admin's save. Each changed section needs the
  matching permission, the catalogue is validated (`validateCat`: SKUs, weights, discounts, sale dates,
  verified prices, SEO lengths, coupons, GSTIN) and saves are version-checked with a merge.
* `login` — owner (`ADMIN_PASSWORD`) or a manager / staff account (scrypt-hashed passwords in `tf:users`);
  12-hour signed token carrying the role; 10 wrong tries per 15 minutes per address. Disabling or
  removing an account ends its tokens at once.
* `admin` — everything the signed-in role may see. `records` — record changes and stock counts (each stock
  change is stored as a movement with its reason in `tf:moves`). `orders` — the order lifecycle:
  confirm, status, cancel (stock back) / re-open (stock off), payment, refund, shipping, GST invoice
  number (`TFI/2026-27/0001`, per financial year). `order` — shopper checkout: **the server works out every
  price, the coupon (dates, minimum, cap, usage limit) and shipping again** and refuses the order if the
  shopper saw different numbers, then takes stock down exactly. `chat` — concierge order tracking and optional Claude answers. `whatsapp` — the team bot's webhook (signature-checked). `manage` — accounts, activity log
  (`tf:audit`, last 2,000), stock movements, integration status, test email. `upload` — Cloudinary signed upload.
* `api/_shared.js` holds the business rules — prices (metal × rate, making with category defaults, diamonds
  from the rate table, promotions, sale prices, GST, state rates), coupons, shipping, totals, GST split,
  invoice numbers, amount in words, the order lifecycle and validation. The **same file** is bundled into
  the page, so the browser and the server always agree.
* Roles: **owner** — everything; **manager** — pieces, pricing, content, orders, customers, enquiries, stock,
  media and the activity log (not business settings or accounts); **staff** — orders, customers, enquiries,
  stock and media.
* Estimated vs verified prices: a price worked out from today's rates is labelled **Estimated price** in
  the shop, bag, checkout, order page and invoice; a **verified retail quotation** (a fixed price the
  boutique checked, with the date) is labelled **Verified retail price** and does not move with the rate.
  Orders with estimated prices are flagged in the admin until they are confirmed.

Tests: `tests/database.py`, `tests/business.py` and `tests/whatsapp_team.py` run the real functions against
`tests/dev_server.js`, a local stand-in for Vercel, the Upstash REST API, Cloudinary, Resend, Claude and the WhatsApp Cloud API;
`tests/shared_unit.js` checks the shared business rules.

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
* **The database is the business record.** On the website the admin works only with the database
  (a setup screen appears until it is connected). Opened as a file, or in explicit demo mode, data stays in
  that browser only. **No payment is taken online** until a payment gateway (Razorpay) is connected.
* **Images are hotlinked** from Triyaksh's Shopify store (`cdn.shopify.com` and `triyakshjewelry.com/cdn`;
  the `SRC` map in `src/js/data.js`). If a photo is replaced or removed there, it disappears here too — for
  launch, upload the photos in Admin › Media or host them with the site. Alt text was written from what
  each photograph shows.
* **SEO is limited by hash routing.** Pages live at `#product-…`, so search engines see one document; the per-piece tags and JSON-LD help link previews and tools that run scripts, not full crawling. Real indexing needs server-side or path-based routes.
* **Tax invoices** are printed from the order (GSTIN, HSN 7113, CGST + SGST inside the shop's state, IGST
  outside, amount in words). Check the format with your accountant before relying on it; e-invoicing (IRN)
  is not connected.
* **Live gold and silver rates.** Admin › Pricing fetches international spot prices for gold, silver and
  platinum (gold-api.com, converted with open.er-api.com; xaus.com as a fallback) and fills 24K, 22K (91.6%),
  18K (75%), 14K (58.5%), silver 925 and platinum (95%). Indian market rates sit above international spot
  (import duty and local premium), so set the premium % once against your bullion dealer or the IBJA rate.
  The optional daily update runs in the browser that has it switched on; for visitors to get it, the setting
  must be in the deployed data (or served from a backend).
* **Admin login comes with the database.** Owner, manager and staff accounts with roles; the owner's password is `ADMIN_PASSWORD`. There is no password-reset email or two-factor sign-in.
* **Reference, not copy.** A large Indian jewellery retailer's site was used only as a *functional and
  UX* reference for what a premium jewellery shop offers (navigation depth, filters, product-page
  content, store and appointment flows). No branding, logo, copy, imagery or page layout was taken;
  the identity here — ivory / sand / champagne / charcoal, Cormorant Garamond + Manrope — is original.

## Licence

No licence has been chosen yet. Until one is added, all rights are reserved by the repository owner.
