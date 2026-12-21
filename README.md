# NAFQ Industries — B2B Leather Garments Manufacturing Website & Admin Panel

A production-ready B2B website and separate Admin Panel for **NAFQ Industries** (Sialkot, Pakistan), structured in a clean Model–View–Controller (MVC) architecture with persistent browser sync and multi-language RTL/LTR support.

## Folder Structure

```text
nafq-industries-complete/
├── server.js                       # Node.js HTTP + MySQL (mysql2) API + /NAFQADMIN auth + SEO routes
├── package.json                    # Node dependency manifest (mysql2)
├── .env.example                    # MySQL & admin environment variable template
├── database/
│   └── schema.sql                  # MySQL 8.0 / MariaDB schema (site_config, inquiries, admin_auth, login_attempts)
├── hostinger/                      # Hostinger Business/Shared PHP (PDO_MYSQL) deployment package
│   ├── .htaccess
│   └── api/
│       ├── index.php               # PHP PDO_MYSQL API backend (/api/*)
│       └── db.config.example.php   # Hostinger MySQL credentials template
├── models/                         # MODEL LAYER (data, validation, MySQL/localStorage sync, i18n)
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
├── data/                           # Runtime session secret & optional MySQL export (mysql_import.sql)
├── uploads/                        # Buyer tech-pack & admin image upload directory
├── robots.txt                      # Search crawler directives (blocks /NAFQADMIN/ and /api/)
├── sitemap.xml                     # Public XML sitemap with all 10 category URLs
├── index.html                      # Canonical redirect to customer/index.html
└── README.md                       # Run instructions, MVC overview, and deployment checklist
```

## Run on Localhost (MySQL + Node.js)

1. Copy `.env.example` to `.env` and fill in your **MySQL** connection details (`MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`).
2. Install dependencies & start the server (`Node.js 18+`):
   ```bash
   cd nafq-industries-complete
   npm install
   node server.js
   ```
   (`server.js` automatically initializes `site_config`, `inquiries`, `admin_auth`, and `login_attempts` in MySQL on first startup, or you can import `database/schema.sql` manually.)
3. Open in your browser:
   - **Customer Website:** http://localhost:8000/customer/ *(clean category URLs like http://localhost:8000/customer/leather-jackets also work directly)*
   - **Protected Admin Panel:** http://localhost:8000/NAFQADMIN/

> **Default Local Admin Login:** Username `admin`, Password `nafq-admin-2026` (set `NAFQ_ADMIN_PASSWORD` in `.env` or change it inside **NAFQADMIN → General → Security & Admin Password** immediately before going live).

## How Admin Changes Sync to the Customer Website

- All website content—company identity, logo, theme colours, hero, about section, product collections, wholesale products, manufacturing process steps, buyer advantage cards, FAQs, contact details, and SEO metadata—is managed via `NafqModels.Site` (`models/SiteModel.js`) backed by **MySQL** (`site_config` table) via `server.js` or `hostinger/api/index.php` (`/api/site`).
- When you sign in at **/NAFQADMIN**, edit any field, and click **Save Changes**, the configuration is persisted to **MySQL** so all visitors across all devices see updates on page load.
- Quote requests (including optional tech-pack attachments) submitted through **Request a Bulk Quote** are stored via `NafqModels.Inquiry` (`POST /api/inquiries`) in the MySQL `inquiries` table and appear under **NAFQADMIN > Inquiries**.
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

- **Hostinger Business / Growth / Shared Hosting (MySQL + PHP Live Production):**
  1. In **Hostinger hPanel → Databases → Management**, create a MySQL database and user (keep the DB name, username, password, and host `localhost`).
  2. *(Optional)* In **phpMyAdmin**, import `database/schema.sql` (and `data/mysql_import.sql` if migrating existing local content). Tables are also auto-created on first API request.
  3. Run `bash scripts/build-hostinger-zip.sh` to build `/Users/mac/Downloads/nafq-hostinger-upload.zip` (packages `.htaccess`, `api/index.php`, `api/db.config.example.php`, `database/schema.sql`, `customer/`, `NAFQADMIN/`, `models/`, `views/`, `controllers/`, `assets/`).
  4. Upload and extract `nafq-hostinger-upload.zip` directly inside Hostinger `public_html/`.
  5. Inside `public_html/api/`, rename or copy `db.config.example.php` to **`db.config.php`** and fill in your Hostinger MySQL `database`, `username`, and `password`.
  6. Open `https://yourdomain.com/api/health` to confirm `"persistent":true,"database":"mysql"`, then sign in at `https://yourdomain.com/nafqadmin` (`admin` / `nafq-admin-2026`) and immediately change your password under **General → Security & Admin Password**.
- **Vercel (`main` branch auto-deploy):**
  Vercel runs `api/index.js` + static frontend (`hostinger/`, `server.js`, and `database/` are excluded via `.vercelignore`). Set `MYSQL_URL` / `MYSQL_*` (or `KV_REST_API_*`) in Vercel Environment Variables if connecting Vercel to a cloud MySQL / Redis database; otherwise Vercel runs in browser-only preview mode.
- **Node.js Hosting (Render, Railway, Fly.io, DigitalOcean, VPS with Nginx/PM2):**
  Upload `nafq-industries-complete/`, run `npm install --omit=dev && node server.js` with `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, `NAFQ_ADMIN_PASSWORD`, and `NAFQ_SESSION_SECRET` environment variables set. Update `http://localhost:8000` in `robots.txt` and `sitemap.xml` to your real HTTPS domain.
- **Security Checklist Before Going Live:**
  Always replace the initial local admin password (`nafq-admin-2026`) via **NAFQADMIN → General → Security & Admin Password** or `NAFQ_ADMIN_PASSWORD` and serve behind HTTPS in production.
