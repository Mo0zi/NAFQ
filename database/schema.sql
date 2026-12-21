-- ============================================================================
-- NAFQ Industries — Professional Relational MySQL Schema (3NF / InnoDB / utf8mb4)
-- Compatible with MySQL 8.0+ and MariaDB 10.5+ (Hostinger phpMyAdmin ready)
-- ============================================================================

SET NAMES utf8mb4;

-- 1. 3-Level Self-Referencing Category Tree (Level 1 -> Level 2 -> Level 3)
CREATE TABLE IF NOT EXISTS `categories` (
  `id` VARCHAR(80) NOT NULL PRIMARY KEY,
  `parent_id` VARCHAR(80) NULL DEFAULT NULL,
  `level` TINYINT UNSIGNED NOT NULL DEFAULT 1 COMMENT '1=Category, 2=Subcategory, 3=Sub-subcategory',
  `name` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `image_url` TEXT NULL,
  `image_alt` VARCHAR(255) NOT NULL DEFAULT '',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  KEY `idx_categories_parent` (`parent_id`),
  KEY `idx_categories_level_sort` (`level`, `sort_order`),
  KEY `idx_categories_slug` (`slug`),
  CONSTRAINT `fk_categories_parent`
    FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. B2B Products Catalog (Linked to 3-Level Category Hierarchy)
CREATE TABLE IF NOT EXISTS `products` (
  `id` VARCHAR(80) NOT NULL PRIMARY KEY,
  `category_id` VARCHAR(80) NULL DEFAULT NULL COMMENT 'Level 1 Category FK',
  `subcategory_id` VARCHAR(80) NULL DEFAULT NULL COMMENT 'Level 2 Subcategory FK',
  `sub_subcategory_id` VARCHAR(80) NULL DEFAULT NULL COMMENT 'Level 3 Sub-subcategory FK',
  `name` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(255) NOT NULL,
  `description` TEXT NULL,
  `moq` VARCHAR(120) NOT NULL DEFAULT 'MOQ on request',
  `material` VARCHAR(255) NOT NULL DEFAULT '',
  `sizes` VARCHAR(255) NOT NULL DEFAULT '',
  `colors` VARCHAR(255) NOT NULL DEFAULT '',
  `branding` VARCHAR(255) NOT NULL DEFAULT '',
  `lead_time` VARCHAR(120) NOT NULL DEFAULT '',
  `primary_image` TEXT NULL,
  `image_alt` VARCHAR(255) NOT NULL DEFAULT '',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT UNSIGNED NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  KEY `idx_products_cat_l1` (`category_id`),
  KEY `idx_products_cat_l2` (`subcategory_id`),
  KEY `idx_products_cat_l3` (`sub_subcategory_id`),
  KEY `idx_products_active_sort` (`is_active`, `sort_order`),
  KEY `idx_products_slug` (`slug`),
  CONSTRAINT `fk_products_cat_l1`
    FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_products_cat_l2`
    FOREIGN KEY (`subcategory_id`) REFERENCES `categories` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_products_cat_l3`
    FOREIGN KEY (`sub_subcategory_id`) REFERENCES `categories` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Product Gallery Photos (1-to-Many: 3 to 5 images per Product)
CREATE TABLE IF NOT EXISTS `product_images` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `product_id` VARCHAR(80) NOT NULL,
  `image_url` TEXT NOT NULL,
  `slot_index` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `is_primary` TINYINT(1) NOT NULL DEFAULT 0,
  UNIQUE KEY `uq_product_slot` (`product_id`, `slot_index`),
  KEY `idx_product_images_product` (`product_id`),
  CONSTRAINT `fk_product_images_product`
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Manufacturing Process Steps (Ordered Workflow)
CREATE TABLE IF NOT EXISTS `process_steps` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `step_number` VARCHAR(16) NOT NULL DEFAULT '01',
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT UNSIGNED NOT NULL DEFAULT 0,
  KEY `idx_process_steps_sort` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. B2B Advantage Cards ("Why Choose NAFQ")
CREATE TABLE IF NOT EXISTS `why_us_items` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `title` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT UNSIGNED NOT NULL DEFAULT 0,
  KEY `idx_why_us_sort` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Frequently Asked Questions (FAQ Accordion)
CREATE TABLE IF NOT EXISTS `faqs` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `question` TEXT NOT NULL,
  `answer` TEXT NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT UNSIGNED NOT NULL DEFAULT 0,
  KEY `idx_faqs_sort` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Grouped Site Settings (company, hero, about, oem, contact, social, seo, theme, sections, headings)
CREATE TABLE IF NOT EXISTS `site_settings` (
  `setting_group` VARCHAR(64) NOT NULL PRIMARY KEY,
  `payload` LONGTEXT NOT NULL,
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. B2B Buyer Quote Inquiries (Linked Optionally to Catalog Product)
CREATE TABLE IF NOT EXISTS `inquiries` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `product_id` VARCHAR(80) NULL DEFAULT NULL COMMENT 'Optional FK to products(id)',
  `name` VARCHAR(191) NOT NULL,
  `company` VARCHAR(191) NOT NULL DEFAULT '',
  `email` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(64) NOT NULL DEFAULT '',
  `country` VARCHAR(120) NOT NULL DEFAULT '',
  `product` VARCHAR(255) NOT NULL DEFAULT '',
  `quantity` VARCHAR(120) NOT NULL DEFAULT '',
  `message` TEXT NULL,
  `attachment_name` VARCHAR(255) NOT NULL DEFAULT '',
  `attachment_file` VARCHAR(255) NOT NULL DEFAULT '',
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `date_label` VARCHAR(64) NOT NULL DEFAULT '',
  KEY `idx_inquiries_created_at` (`created_at`),
  KEY `idx_inquiries_product_id` (`product_id`),
  CONSTRAINT `fk_inquiries_product`
    FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Admin Portal Authentication & Brute-Force Protection
CREATE TABLE IF NOT EXISTS `admin_auth` (
  `id` TINYINT UNSIGNED NOT NULL PRIMARY KEY,
  `username` VARCHAR(100) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `salt` VARCHAR(64) NULL DEFAULT NULL,
  `must_change_password` TINYINT(1) NOT NULL DEFAULT 1,
  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `login_attempts` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `ip` VARCHAR(64) NOT NULL,
  `attempted_at` INT UNSIGNED NOT NULL,
  KEY `idx_login_attempts_ip_time` (`ip`, `attempted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
