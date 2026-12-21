# NAFQ Industries — B2B Leather Garments Manufacturing Website & Admin Panel (PHP + MySQL)

A production-ready B2B website and separate Admin Panel for **NAFQ Industries** (Sialkot, Pakistan), structured in a clean Model–View–Controller (MVC) architecture powered by **PHP (PDO_MYSQL)** and **MySQL / MariaDB** with multi-language RTL/LTR support.

## Folder Structure

```text
nafq-industries-complete/
├── .htaccess                       # Apache / LiteSpeed rewrites (/nafqadmin, /api/*, SEO URLs, security)
├── router.php                      # Local PHP built-in dev router (php -S 127.0.0.1:8000 router.php)
├── api/
│   ├── index.php                   # PHP PDO_MYSQL REST API (/api/health, /api/auth/*, /api/site, /api/inquiries)
│   └── db.config.example.php       # MySQL credentials template (copy to api/db.config.php)
├── database/
│   └── schema.sql                  # MySQL 8.0 / MariaDB schema (site_config, inquiries, admin_auth, login_attempts)
├── models/                         # MODEL LAYER (data, validation, MySQL API + localStorage sync, i18n)
│   ├── SiteModel.js
│   ├── ProductModel.js
│   ├── InquiryModel.js
│   └── I18nModel.js
├── views/                          # VIEW LAYER (DOM rendering, cards, quote basket, modals, SEO)
│   ├── CustomerSharedView.js
│   ├── CatalogView.js
│   ├── HomeView.js
│   └── AdminView.js
├── controllers/                    # CONTROLLER LAYER (events, API orchestration, Model <-> View)
│   ├── HomeController.js
│   ├── ProductsController.js
│   ├── CategoryController.js
│   ├── LegalController.js
│   └── AdminController.js
├── customer/                       # Public B2B customer website
│   ├── index.html
│   ├── products.html
│   ├── category.html
│   ├── catalog-sheet.html
│   ├── privacy.html
│   ├── terms.html
│   └── styles.css
├── NAFQADMIN/                      # Protected Admin Panel (/nafqadmin & /NAFQADMIN)
│   ├── index.html
│   └── styles.css
├── assets/                         # Logo and 120 WebP product/section photos
├── data/                           # Protected runtime session secret & optional MySQL seed dump
├── uploads/                        # Protected buyer tech-pack & admin uploaded photos
├── scripts/
│   └── build-hostinger-zip.sh      # Packages clean /Users/mac/Downloads/nafq-hostinger-upload.zip
├── robots.txt
├── sitemap.xml
├── index.html
└── README.md
```

## Deploy Live on Hostinger (Business / Growth / Shared Plan)

1. **Create MySQL Database:** In **Hostinger hPanel → Databases → Management**, create a MySQL database and user (`host` is `localhost`).
2. **Import Schema *(optional — auto-created on first request)*:** Open **phpMyAdmin**, select your database, and import `database/schema.sql` (and `data/mysql_import.sql` if restoring your earlier local data).
3. **Upload Files:** Build the clean package with `bash scripts/build-hostinger-zip.sh` (or upload `/Users/mac/Downloads/nafq-hostinger-upload.zip`) and extract directly into `public_html/`.
4. **Add MySQL Credentials:** Inside `public_html/api/`, rename or copy `db.config.example.php` to **`db.config.php`** and fill in your Hostinger MySQL `database`, `username`, and `password`.
5. **Verify & Secure:**
   - Open `https://yourdomain.com/api/health` — confirm `{"ok":true,"runtime":"php-mysql","database":"mysql","persistent":true}`.
   - Open `https://yourdomain.com/nafqadmin` and sign in (`admin` / `nafq-admin-2026`). Immediately update your password under **General → Security & Admin Password**.
   - Update `http://localhost:8000` in `robots.txt` and `sitemap.xml` to your real HTTPS domain.

## Run Locally with PHP + MySQL

1. Copy `api/db.config.example.php` to `api/db.config.php` and fill in your local MySQL credentials (e.g., XAMPP MariaDB on `127.0.0.1:3306`).
2. Start the PHP server:
   ```bash
   cd nafq-industries-complete
   php -S 127.0.0.1:8000 router.php
   ```
3. Open:
   - **Customer Website:** `http://127.0.0.1:8000/customer/`
   - **Admin Panel:** `http://127.0.0.1:8000/nafqadmin`
