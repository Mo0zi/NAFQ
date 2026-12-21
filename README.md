# NAFQ Industries — B2B Leather Garments Manufacturing Website & Admin Panel

A production-ready B2B website and separate Admin Panel for **NAFQ Industries** (Sialkot, Pakistan), structured in a clean Model–View–Controller (MVC) architecture with persistent browser sync and multi-language RTL/LTR support.

## Folder Structure

```text
nafq-industries-complete/
├── server.js                       # Zero-dependency Node 22 HTTP + SQLite API + /NAFQADMIN auth + SEO routes
├── models/                         # MODEL LAYER (data, validation, SQLite/localStorage sync, i18n)
│   ├── SiteModel.js                # Site config, defaults, B2B capabilities, Schema.org builder
│   ├── ProductModel.js             # Product 3–5 photo rules, tree resolution & filtering
│   ├── InquiryModel.js             # Bulk quote inquiries, tech-pack attachments & CSV export
│   └── I18nModel.js                # Multi-language dictionary (6 languages) & RTL layout support
├── views/                          # VIEW LAYER (DOM rendering, cards, quote basket, modals, SEO)
│   ├── CustomerSharedView.js       # Shared header, cascading nav, quote basket bar, cards, modal, zoom
│   ├── CatalogView.js              # Shared 3-level tree filters, Products & Category page views
│   ├── HomeView.js                 # Homepage sections, OEM specs grid, featured preview & scrollspy
│   └── AdminView.js                # /NAFQADMIN login gate, forms, 3-level tree, 5-photo editor, attachments
├── controllers/                    # CONTROLLER LAYER (events, API orchestration, Model <-> View)
│   ├── HomeController.js           # Customer homepage, quote basket & tech-pack RFQ submission
│   ├── ProductsController.js       # Full wholesale Products page controller
│   ├── CategoryController.js       # Dedicated Category & clean slug page controller
│   └── AdminController.js          # /NAFQADMIN authenticated dashboard controller
├── customer/                       # Public B2B customer HTML entry pages & CSS
│   ├── index.html                  # Main B2B storefront & Bulk Quote form
│   ├── products.html               # Full filterable wholesale catalog
│   ├── category.html               # Category & subcategory explorer
│   ├── catalog-sheet.html          # Printable / Save-as-PDF Wholesale Line Sheet
│   ├── privacy.html                # B2B Privacy & Tech-Pack Confidentiality Policy
│   ├── terms.html                  # B2B Export, Sampling & MOQ Terms
│   └── styles.css
├── NAFQADMIN/                      # Protected Admin Panel HTML entry & CSS (served at /NAFQADMIN/)
│   ├── index.html
│   └── styles.css
├── assets/                         # Static media assets (optimized logo and photography only)
│   ├── logo.jpg
│   └── images/
│       ├── sections/               # Hero, About, and OEM banner photography
│       └── products/               # 10 category folders × 30 product styles (120 WebP photos)
├── data/                           # Auto-created SQLite database (nafq.sqlite)
├── uploads/                        # Auto-created buyer tech-pack upload directory
├── robots.txt                      # Search crawler directives (blocks /NAFQADMIN/ and /api/)
├── sitemap.xml                     # Public XML sitemap with all 10 category URLs
├── index.html                      # Canonical redirect to customer/index.html
└── README.md                       # Run instructions, MVC overview, and deployment checklist
```

## Run on Localhost (One Command)

1. Open a terminal inside this folder (requires **Node.js 22+**):
   ```bash
   cd nafq-industries-complete
   node server.js
   ```
2. Open in your browser:
   - **Customer Website:** http://localhost:8000/customer/ *(clean category URLs like http://localhost:8000/customer/leather-jackets also work directly)*
   - **Protected Admin Panel:** http://localhost:8000/NAFQADMIN/

> **Default Local Admin Login:** Username `admin`, Password `nafq-admin-2026` (set `NAFQ_ADMIN_PASSWORD` in environment or change it inside **NAFQADMIN → General → Security & Admin Password** immediately before going live).

## How Admin Changes Sync to the Customer Website

- All website content—company identity, logo, theme colours, hero, about section, product collections, wholesale products, manufacturing process steps, buyer advantage cards, FAQs, contact details, and SEO metadata—is managed via `NafqModels.Site` (`models/SiteModel.js`) backed by `data/nafq.sqlite` via `server.js` (`/api/site`).
- When you sign in at **/NAFQADMIN**, edit any field, and click **Save Changes**, the configuration is persisted to SQLite (`data/nafq.sqlite`) so all visitors see updates on page load.
- Quote requests (including optional tech-pack attachments) submitted through **Request a Bulk Quote** are stored via `NafqModels.Inquiry` (`POST /api/inquiries`) in `data/nafq.sqlite` and appear under **NAFQADMIN > Inquiries**.
- **Notification Webhook:** Set an optional webhook URL in **NAFQADMIN > Contact** (or `NAFQ_INQUIRY_WEBHOOK` env var) to forward every new buyer RFQ automatically to Zapier, Make, n8n, Slack, or your email workflow.

## Admin Panel Overview

- **General:** Section Visibility toggles (show/hide any section on the customer site), company name, tagline, descriptor, location, top bar text, logo upload/URL, hero text & badges (with Active/Inactive toggles), about section & checklist points (with Active/Inactive toggles), OEM/private label section & points (with Active/Inactive toggles), manufacturing process steps (with Active/Inactive toggles), Why NAFQ cards (with Active/Inactive toggles), FAQ accordion items (with Active/Inactive toggles), and theme colours.
- **Contact:** Phone number, WhatsApp number (enables the floating WhatsApp button when set and active), business email, working hours, factory address, social links (each with an Active/Inactive toggle), and quote/footer copy.
- **Categories:** Modal-driven category creation (**+ Add Category**), click-to-maximize/minimize 3-level Category tree (**Level 1 Category → Level 2 Subcategory → Level 3 Sub-subcategory**), collections heading/intro, photo upload/URL, and Active/Inactive toggles at every level.
- **Products:** Modal-driven product creation (**+ Add Product**) enforcing **3 to 5 photos** (`min 3, max 5`), click-to-maximize/minimize rows, cascading 3-level assignment, MOQ, leather/material, sizes/grading, colours, branding/packaging, lead time, SEO description, and Active/Inactive toggles.
- **SEO:** Editable SEO title, meta description, keywords, and Footer SEO items (synced into `<title>`, canonical, Open Graph, Twitter cards, footer specialties, and `Organization` + `WebSite` + `CollectionPage` + `BreadcrumbList` + `ItemList` + `FAQPage` JSON-LD).
- **Inquiries:** View, export (CSV), or delete B2B bulk quote inquiries submitted by buyers.

## Before Going Live (Checklist)

1. Open **Admin > Contact** and enter your real **phone number**, **WhatsApp number**, **business email**, **factory address**, **working hours**, and social links.
2. Open **Admin > Products** and verify your **product photos** and real **MOQ** values.
3. Review **Admin > General** and **Admin > SEO** to confirm all brand text and search metadata.

## Deployment Guide

- **Hostinger Shared / Business / Cloud Hosting (Live Production — Cross-Device Sync Included):**
  1. Run `bash scripts/build-hostinger-zip.sh` to build `/Users/mac/Downloads/nafq-hostinger-upload.zip` (automatically packages `.htaccess`, `api/index.php`, `customer/`, `NAFQADMIN/`, `models/`, `views/`, `controllers/`, `assets/` while excluding Vercel `api/index.js` and `vercel.json`).
  2. Upload and extract `nafq-hostinger-upload.zip` directly inside Hostinger `public_html/`.
  3. Open `https://yourdomain.com/nafqadmin`, sign in with `admin` / `nafq-admin-2026`, and immediately update your password under **General → Security & Admin Password**.
- **Vercel Preview (`main` branch auto-deploy):**
  Vercel deploys only `api/index.js` + static frontend (`hostinger/api/index.php` and `hostinger/.htaccess` sit outside `api/` and are excluded via `.vercelignore` so Vercel builds without function conflicts). Note that Vercel preview saves changes in browser `localStorage` only; Hostinger is the persistent live host.
- **Node.js Hosting (Render, Railway, Fly.io, DigitalOcean, VPS with Nginx/PM2):**
  Upload the complete `nafq-industries-complete/` folder and run `node server.js` (set `PORT`, `NAFQ_ADMIN_PASSWORD`, `NAFQ_SESSION_SECRET`, and optionally `NAFQ_INQUIRY_WEBHOOK` environment variables). Update `http://localhost:8000` in `robots.txt` and `sitemap.xml` to your real HTTPS domain.
- **Security Checklist Before Going Live:**
  Always replace the initial local admin password (`nafq-admin-2026`) via **NAFQADMIN → General → Security & Admin Password** or `NAFQ_ADMIN_PASSWORD` and serve behind HTTPS in production.
