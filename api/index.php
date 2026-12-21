<?php
/**
 * NAFQ Industries — Hostinger PHP Backend Adapter (/api/*) using MySQL (PDO_MYSQL)
 * Zero Composer dependencies (compatible with PHP 7.4 – 8.4 on Apache / LiteSpeed).
 *
 * Stores shared cross-device configuration, buyer inquiries, rate-limit attempts,
 * and Admin credentials in MySQL (`site_config`, `inquiries`, `admin_auth`, `login_attempts`),
 * with attachments/media files saved under protected uploads/.
 */
declare(strict_types=1);

$ROOT = dirname(__DIR__);
$DATA_DIR = $ROOT . '/data';
$UPLOADS_DIR = $ROOT . '/uploads/techpacks';
$MEDIA_DIR = $ROOT . '/uploads/media';
$SECRET_FILE = $DATA_DIR . '/.session_secret';
$DB_CONFIG_FILE = __DIR__ . '/db.config.php';
$COOKIE_NAME = 'nafq_admin_session';
$SESSION_TTL = 12 * 60 * 60;
$MAX_LOGIN_ATTEMPTS = 5;
$LOGIN_WINDOW_SEC = 15 * 60;

if (!is_dir($DATA_DIR)) {
    @mkdir($DATA_DIR, 0755, true);
}
if (!is_dir($UPLOADS_DIR)) {
    @mkdir($UPLOADS_DIR, 0755, true);
}
if (!is_dir($MEDIA_DIR)) {
    @mkdir($MEDIA_DIR, 0755, true);
}

// Defense-in-depth .htaccess blocks direct web access to data/ and uploads/
foreach ([$DATA_DIR . '/.htaccess', $ROOT . '/uploads/.htaccess'] as $denyFile) {
    if (!file_exists($denyFile)) {
        @file_put_contents(
            $denyFile,
            "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Deny from all\n</IfModule>\n"
        );
    }
}

function sendJson(int $status, array $payload): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
    header('X-LiteSpeed-Cache-Control: no-cache');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function isHttpsRequest(): bool {
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') return true;
    if (!empty($_SERVER['HTTP_X_FORWARDED_PROTO']) && strtolower((string)$_SERVER['HTTP_X_FORWARDED_PROTO']) === 'https') return true;
    if (!empty($_SERVER['HTTP_X_FORWARDED_SSL']) && strtolower((string)$_SERVER['HTTP_X_FORWARDED_SSL']) === 'on') return true;
    if (!empty($_SERVER['HTTP_CF_VISITOR']) && stripos((string)$_SERVER['HTTP_CF_VISITOR'], '"https"') !== false) return true;
    return isset($_SERVER['SERVER_PORT']) && (int)$_SERVER['SERVER_PORT'] === 443;
}

function loadDbConfig(string $configFile): array {
    $cfg = [
        'host' => (string)(getenv('MYSQL_HOST') ?: 'localhost'),
        'port' => (int)(getenv('MYSQL_PORT') ?: 3306),
        'database' => (string)(getenv('MYSQL_DATABASE') ?: ''),
        'username' => (string)(getenv('MYSQL_USER') ?: ''),
        'password' => (string)(getenv('MYSQL_PASSWORD') ?: ''),
        'charset' => 'utf8mb4',
        'session_secret' => (string)(getenv('NAFQ_SESSION_SECRET') ?: ''),
    ];
    if (is_file($configFile)) {
        $fileCfg = include $configFile;
        if (is_array($fileCfg)) {
            foreach ($cfg as $k => $v) {
                if (array_key_exists($k, $fileCfg) && $fileCfg[$k] !== '' && $fileCfg[$k] !== null) {
                    $cfg[$k] = $k === 'port' ? (int)$fileCfg[$k] : (string)$fileCfg[$k];
                }
            }
            if (array_key_exists('password', $fileCfg) && $fileCfg['password'] !== null) {
                $cfg['password'] = (string)$fileCfg['password'];
            }
        }
    }
    return $cfg;
}

function isDbConfigured(array $cfg): bool {
    if ($cfg['database'] === '' || $cfg['username'] === '') return false;
    if ($cfg['password'] === 'REPLACE_WITH_YOUR_MYSQL_PASSWORD') return false;
    return true;
}

function getSessionSecret(string $secretFile, array $dbCfg): string {
    if (!empty($dbCfg['session_secret'])) return (string)$dbCfg['session_secret'];
    $envSecret = getenv('NAFQ_SESSION_SECRET');
    if ($envSecret) return $envSecret;
    if (file_exists($secretFile)) {
        $saved = trim((string)@file_get_contents($secretFile));
        if ($saved !== '') return $saved;
    }
    $secret = bin2hex(random_bytes(32));
    if (@file_put_contents($secretFile, $secret, LOCK_EX) !== false) {
        @chmod($secretFile, 0600);
        return $secret;
    }
    return hash_hmac('sha256', __FILE__ . '|' . php_uname('n'), 'nafq-php-mysql-session-fallback');
}

function base64UrlEncode(string $data): string {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64UrlDecode(string $data): string {
    $pad = 4 - (strlen($data) % 4 ?: 4);
    if ($pad < 4) $data .= str_repeat('=', $pad);
    return (string)base64_decode(strtr($data, '-_', '+/'));
}

function setAuthCookie(string $cookieName, string $value, int $ttl): void {
    setcookie($cookieName, $value, [
        'expires' => $ttl > 0 ? time() + $ttl : time() - 3600,
        'path' => '/',
        'secure' => isHttpsRequest(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

function signSession(string $username, string $secret, int $ttl): string {
    $payload = base64UrlEncode((string)json_encode([
        'u' => $username,
        'exp' => (time() + $ttl) * 1000,
    ]));
    $sig = base64UrlEncode(hash_hmac('sha256', $payload, $secret, true));
    return $payload . '.' . $sig;
}

function verifySession(string $cookieName, string $secret): ?array {
    $token = $_COOKIE[$cookieName] ?? '';
    if (!$token || strpos($token, '.') === false) return null;
    [$payload, $sig] = explode('.', $token, 2);
    $expected = base64UrlEncode(hash_hmac('sha256', $payload, $secret, true));
    if (!hash_equals($expected, $sig)) return null;
    $data = json_decode(base64UrlDecode($payload), true);
    if (!is_array($data) || empty($data['u']) || empty($data['exp'])) return null;
    if ((microtime(true) * 1000) > (float)$data['exp']) return null;
    return $data;
}

function hashPasswordPortable(string $password): string {
    $iterations = 120000;
    $salt = bin2hex(random_bytes(16));
    $derived = hash_pbkdf2('sha512', $password, $salt, $iterations, 128, false);
    return 'pbkdf2_sha512$' . $iterations . '$' . $salt . '$' . $derived;
}

function verifyPasswordPortable(string $password, string $storedHash): bool {
    if (strpos($storedHash, 'pbkdf2_sha512$') === 0) {
        $parts = explode('$', $storedHash);
        if (count($parts) !== 4) return false;
        $iter = max(1, (int)$parts[1]);
        $salt = $parts[2];
        $expected = $parts[3];
        $candidate = hash_pbkdf2('sha512', $password, $salt, $iter, strlen($expected), false);
        return hash_equals($expected, $candidate);
    }
    return password_verify($password, $storedHash);
}

function toMysqlDateTime(?string $iso = null): string {
    try {
        $dt = $iso ? new DateTimeImmutable($iso, new DateTimeZone('UTC')) : new DateTimeImmutable('now', new DateTimeZone('UTC'));
        return $dt->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s.v');
    } catch (Throwable $e) {
        return gmdate('Y-m-d H:i:s') . '.000';
    }
}

function fromMysqlDateTime(?string $dt): string {
    if (!$dt) return gmdate('c');
    if (strpos($dt, 'T') !== false) return $dt;
    return str_replace(' ', 'T', trim($dt)) . 'Z';
}

function connectMysql(array $cfg): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;

    $dsn = sprintf(
        'mysql:host=%s;port=%d;dbname=%s;charset=%s',
        $cfg['host'],
        $cfg['port'],
        $cfg['database'],
        $cfg['charset'] ?: 'utf8mb4'
    );
    $pdo = new PDO($dsn, $cfg['username'], $cfg['password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    ensureSchema($pdo);
    return $pdo;
}

function slugifyText(string $str): string {
    $s = strtolower(trim($str));
    $s = str_replace('&', ' and ', $s);
    $s = (string)preg_replace('/[^a-z0-9]+/', '-', $s);
    return trim($s, '-') ?: 'item';
}

function ensureSchema(PDO $pdo): void {
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS `categories` (' .
        '  `id` VARCHAR(80) NOT NULL PRIMARY KEY,' .
        '  `parent_id` VARCHAR(80) NULL DEFAULT NULL,' .
        '  `level` TINYINT UNSIGNED NOT NULL DEFAULT 1,' .
        '  `name` VARCHAR(191) NOT NULL,' .
        '  `slug` VARCHAR(191) NOT NULL,' .
        '  `description` TEXT NULL,' .
        '  `image_url` TEXT NULL,' .
        '  `image_alt` VARCHAR(255) NOT NULL DEFAULT "",' .
        '  `is_active` TINYINT(1) NOT NULL DEFAULT 1,' .
        '  `sort_order` INT UNSIGNED NOT NULL DEFAULT 0,' .
        '  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),' .
        '  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),' .
        '  KEY `idx_categories_parent` (`parent_id`),' .
        '  KEY `idx_categories_level_sort` (`level`, `sort_order`),' .
        '  KEY `idx_categories_slug` (`slug`),' .
        '  CONSTRAINT `fk_categories_parent` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE ON UPDATE CASCADE' .
        ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS `products` (' .
        '  `id` VARCHAR(80) NOT NULL PRIMARY KEY,' .
        '  `category_id` VARCHAR(80) NULL DEFAULT NULL,' .
        '  `subcategory_id` VARCHAR(80) NULL DEFAULT NULL,' .
        '  `sub_subcategory_id` VARCHAR(80) NULL DEFAULT NULL,' .
        '  `name` VARCHAR(255) NOT NULL,' .
        '  `slug` VARCHAR(255) NOT NULL,' .
        '  `description` TEXT NULL,' .
        '  `moq` VARCHAR(120) NOT NULL DEFAULT "MOQ on request",' .
        '  `material` VARCHAR(255) NOT NULL DEFAULT "",' .
        '  `sizes` VARCHAR(255) NOT NULL DEFAULT "",' .
        '  `colors` VARCHAR(255) NOT NULL DEFAULT "",' .
        '  `branding` VARCHAR(255) NOT NULL DEFAULT "",' .
        '  `lead_time` VARCHAR(120) NOT NULL DEFAULT "",' .
        '  `primary_image` TEXT NULL,' .
        '  `image_alt` VARCHAR(255) NOT NULL DEFAULT "",' .
        '  `is_active` TINYINT(1) NOT NULL DEFAULT 1,' .
        '  `sort_order` INT UNSIGNED NOT NULL DEFAULT 0,' .
        '  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),' .
        '  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),' .
        '  KEY `idx_products_cat_l1` (`category_id`),' .
        '  KEY `idx_products_cat_l2` (`subcategory_id`),' .
        '  KEY `idx_products_cat_l3` (`sub_subcategory_id`),' .
        '  KEY `idx_products_active_sort` (`is_active`, `sort_order`),' .
        '  KEY `idx_products_slug` (`slug`),' .
        '  CONSTRAINT `fk_products_cat_l1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,' .
        '  CONSTRAINT `fk_products_cat_l2` FOREIGN KEY (`subcategory_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,' .
        '  CONSTRAINT `fk_products_cat_l3` FOREIGN KEY (`sub_subcategory_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE' .
        ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS `product_images` (' .
        '  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,' .
        '  `product_id` VARCHAR(80) NOT NULL,' .
        '  `image_url` TEXT NOT NULL,' .
        '  `slot_index` TINYINT UNSIGNED NOT NULL DEFAULT 0,' .
        '  `is_primary` TINYINT(1) NOT NULL DEFAULT 0,' .
        '  UNIQUE KEY `uq_product_slot` (`product_id`, `slot_index`),' .
        '  KEY `idx_product_images_product` (`product_id`),' .
        '  CONSTRAINT `fk_product_images_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE' .
        ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS `process_steps` (' .
        '  `id` VARCHAR(64) NOT NULL PRIMARY KEY,' .
        '  `step_number` VARCHAR(16) NOT NULL DEFAULT "01",' .
        '  `title` VARCHAR(191) NOT NULL,' .
        '  `description` TEXT NULL,' .
        '  `is_active` TINYINT(1) NOT NULL DEFAULT 1,' .
        '  `sort_order` INT UNSIGNED NOT NULL DEFAULT 0,' .
        '  KEY `idx_process_steps_sort` (`sort_order`)' .
        ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS `why_us_items` (' .
        '  `id` VARCHAR(64) NOT NULL PRIMARY KEY,' .
        '  `title` VARCHAR(191) NOT NULL,' .
        '  `description` TEXT NULL,' .
        '  `is_active` TINYINT(1) NOT NULL DEFAULT 1,' .
        '  `sort_order` INT UNSIGNED NOT NULL DEFAULT 0,' .
        '  KEY `idx_why_us_sort` (`sort_order`)' .
        ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS `faqs` (' .
        '  `id` VARCHAR(64) NOT NULL PRIMARY KEY,' .
        '  `question` TEXT NOT NULL,' .
        '  `answer` TEXT NOT NULL,' .
        '  `is_active` TINYINT(1) NOT NULL DEFAULT 1,' .
        '  `sort_order` INT UNSIGNED NOT NULL DEFAULT 0,' .
        '  KEY `idx_faqs_sort` (`sort_order`)' .
        ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS `site_settings` (' .
        '  `setting_group` VARCHAR(64) NOT NULL PRIMARY KEY,' .
        '  `payload` LONGTEXT NOT NULL,' .
        '  `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)' .
        ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS `inquiries` (' .
        '  `id` VARCHAR(64) NOT NULL PRIMARY KEY,' .
        '  `product_id` VARCHAR(80) NULL DEFAULT NULL,' .
        '  `name` VARCHAR(191) NOT NULL,' .
        '  `company` VARCHAR(191) NOT NULL DEFAULT "",' .
        '  `email` VARCHAR(191) NOT NULL,' .
        '  `phone` VARCHAR(64) NOT NULL DEFAULT "",' .
        '  `country` VARCHAR(120) NOT NULL DEFAULT "",' .
        '  `product` VARCHAR(255) NOT NULL DEFAULT "",' .
        '  `quantity` VARCHAR(120) NOT NULL DEFAULT "",' .
        '  `message` TEXT NULL,' .
        '  `attachment_name` VARCHAR(255) NOT NULL DEFAULT "",' .
        '  `attachment_file` VARCHAR(255) NOT NULL DEFAULT "",' .
        '  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),' .
        '  `date_label` VARCHAR(64) NOT NULL DEFAULT "",' .
        '  KEY `idx_inquiries_created_at` (`created_at`),' .
        '  KEY `idx_inquiries_product_id` (`product_id`),' .
        '  CONSTRAINT `fk_inquiries_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL ON UPDATE CASCADE' .
        ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    // Upgrade legacy inquiries table if product_id column was absent
    $hasProdIdCol = $pdo->query("SHOW COLUMNS FROM `inquiries` LIKE 'product_id'")->fetch();
    if (!$hasProdIdCol) {
        $pdo->exec('ALTER TABLE `inquiries` ADD COLUMN `product_id` VARCHAR(80) NULL DEFAULT NULL AFTER `id`');
        $pdo->exec('ALTER TABLE `inquiries` ADD KEY `idx_inquiries_product_id` (`product_id`)');
        try {
            $pdo->exec('ALTER TABLE `inquiries` ADD CONSTRAINT `fk_inquiries_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL ON UPDATE CASCADE');
        } catch (Throwable $e) {
            // Ignore if legacy rows prevent immediate FK check
        }
    }
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS `admin_auth` (' .
        '  `id` TINYINT UNSIGNED NOT NULL PRIMARY KEY,' .
        '  `username` VARCHAR(100) NOT NULL,' .
        '  `password_hash` VARCHAR(255) NOT NULL,' .
        '  `salt` VARCHAR(64) NULL DEFAULT NULL,' .
        '  `must_change_password` TINYINT(1) NOT NULL DEFAULT 1,' .
        '  `updated_at` DATETIME(3) NOT NULL' .
        ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS `login_attempts` (' .
        '  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,' .
        '  `ip` VARCHAR(64) NOT NULL,' .
        '  `attempted_at` INT UNSIGNED NOT NULL,' .
        '  KEY `idx_login_attempts_ip_time` (`ip`, `attempted_at`)' .
        ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
}

function getClientIp(): string {
    return substr((string)($_SERVER['REMOTE_ADDR'] ?? 'unknown'), 0, 64);
}

function checkRateLimit(PDO $pdo, string $ip, int $maxAttempts, int $windowSec): bool {
    $cutoff = time() - $windowSec;
    $del = $pdo->prepare('DELETE FROM `login_attempts` WHERE `attempted_at` < ?');
    $del->execute([$cutoff]);
    $stmt = $pdo->prepare('SELECT COUNT(*) FROM `login_attempts` WHERE `ip` = ? AND `attempted_at` >= ?');
    $stmt->execute([$ip, $cutoff]);
    return ((int)$stmt->fetchColumn()) < $maxAttempts;
}

function recordLoginFailure(PDO $pdo, string $ip): void {
    $stmt = $pdo->prepare('INSERT INTO `login_attempts` (`ip`, `attempted_at`) VALUES (?, ?)');
    $stmt->execute([$ip, time()]);
}

function clearLoginFailures(PDO $pdo, string $ip): void {
    $stmt = $pdo->prepare('DELETE FROM `login_attempts` WHERE `ip` = ?');
    $stmt->execute([$ip]);
}

function ensureAdminAuth(PDO $pdo): array {
    $stmt = $pdo->query('SELECT `username`, `password_hash`, `must_change_password` FROM `admin_auth` WHERE `id` = 1');
    $row = $stmt->fetch();
    if (is_array($row) && !empty($row['username']) && !empty($row['password_hash'])) {
        return [
            'username' => (string)$row['username'],
            'passwordHash' => (string)$row['password_hash'],
            'mustChangePassword' => (bool)$row['must_change_password'],
        ];
    }
    $username = trim((string)(getenv('NAFQ_ADMIN_USER') ?: 'admin')) ?: 'admin';
    $envPass = getenv('NAFQ_ADMIN_PASSWORD');
    $initialPass = ($envPass !== false && $envPass !== '') ? (string)$envPass : 'nafq-admin-2026';
    $hash = hashPasswordPortable($initialPass);
    $mustChange = ($envPass === false || $envPass === '') ? 1 : 0;
    $ins = $pdo->prepare(
        'INSERT INTO `admin_auth` (`id`, `username`, `password_hash`, `salt`, `must_change_password`, `updated_at`) VALUES (1, ?, ?, NULL, ?, ?)'
    );
    $ins->execute([$username, $hash, $mustChange, toMysqlDateTime()]);
    return [
        'username' => $username,
        'passwordHash' => $hash,
        'mustChangePassword' => (bool)$mustChange,
    ];
}

function deleteRowsNotIn(PDO $pdo, string $table, array $keptIds, string $extraWhere = ''): void {
    if (empty($keptIds)) {
        $sql = 'DELETE FROM `' . $table . '`' . ($extraWhere !== '' ? ' WHERE ' . $extraWhere : '');
        $pdo->exec($sql);
        return;
    }
    $placeholders = implode(',', array_fill(0, count($keptIds), '?'));
    $sql = 'DELETE FROM `' . $table . '` WHERE `id` NOT IN (' . $placeholders . ')' . ($extraWhere !== '' ? ' AND (' . $extraWhere . ')' : '');
    $stmt = $pdo->prepare($sql);
    $stmt->execute(array_values($keptIds));
}

function saveSiteToDb(PDO $pdo, array $site, string $nowIso): void {
    $nowDt = toMysqlDateTime($nowIso);
    $pdo->beginTransaction();
    try {
        // 1. Upsert 3-Level Category Hierarchy (L1 -> L2 -> L3)
        $catUpsert = $pdo->prepare(
            'INSERT INTO `categories` (`id`, `parent_id`, `level`, `name`, `slug`, `description`, `image_url`, `image_alt`, `is_active`, `sort_order`, `created_at`, `updated_at`) ' .
            'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ' .
            'ON DUPLICATE KEY UPDATE `parent_id` = VALUES(`parent_id`), `level` = VALUES(`level`), `name` = VALUES(`name`), `slug` = VALUES(`slug`), `description` = VALUES(`description`), `image_url` = VALUES(`image_url`), `image_alt` = VALUES(`image_alt`), `is_active` = VALUES(`is_active`), `sort_order` = VALUES(`sort_order`), `updated_at` = VALUES(`updated_at`)'
        );

        $l1Ids = [];
        $l2Ids = [];
        $l3Ids = [];
        $allCatSet = [];
        $categories = is_array($site['categories'] ?? null) ? $site['categories'] : [];

        foreach ($categories as $i => $l1) {
            if (!is_array($l1)) continue;
            $c1Id = substr(trim((string)($l1['id'] ?? ('cat-' . $i))) ?: ('cat-' . $i), 0, 80);
            $c1Name = trim((string)($l1['name'] ?? ''));
            $catUpsert->execute([
                $c1Id,
                null,
                1,
                $c1Name,
                substr(slugifyText($c1Name), 0, 191),
                (string)($l1['desc'] ?? ''),
                (string)($l1['image'] ?? ''),
                substr((string)($l1['imageAlt'] ?? ''), 0, 255),
                (!array_key_exists('active', $l1) || $l1['active'] !== false) ? 1 : 0,
                $i,
                $nowDt,
                $nowDt,
            ]);
            $l1Ids[] = $c1Id;
            $allCatSet[$c1Id] = true;

            $children2 = is_array($l1['children'] ?? null) ? $l1['children'] : [];
            foreach ($children2 as $j => $l2) {
                if (!is_array($l2)) continue;
                $c2Id = substr(trim((string)($l2['id'] ?? ('sub-' . $i . '-' . $j))) ?: ('sub-' . $i . '-' . $j), 0, 80);
                $c2Name = trim((string)($l2['name'] ?? ''));
                $catUpsert->execute([
                    $c2Id,
                    $c1Id,
                    2,
                    $c2Name,
                    substr(slugifyText($c2Name), 0, 191),
                    (string)($l2['desc'] ?? ''),
                    '',
                    '',
                    (!array_key_exists('active', $l2) || $l2['active'] !== false) ? 1 : 0,
                    $j,
                    $nowDt,
                    $nowDt,
                ]);
                $l2Ids[] = $c2Id;
                $allCatSet[$c2Id] = true;

                $children3 = is_array($l2['children'] ?? null) ? $l2['children'] : [];
                foreach ($children3 as $k => $l3) {
                    if (!is_array($l3)) continue;
                    $c3Id = substr(trim((string)($l3['id'] ?? ('sub3-' . $i . '-' . $j . '-' . $k))) ?: ('sub3-' . $i . '-' . $j . '-' . $k), 0, 80);
                    $c3Name = trim((string)($l3['name'] ?? ''));
                    $catUpsert->execute([
                        $c3Id,
                        $c2Id,
                        3,
                        $c3Name,
                        substr(slugifyText($c3Name), 0, 191),
                        (string)($l3['desc'] ?? ''),
                        '',
                        '',
                        (!array_key_exists('active', $l3) || $l3['active'] !== false) ? 1 : 0,
                        $k,
                        $nowDt,
                        $nowDt,
                    ]);
                    $l3Ids[] = $c3Id;
                    $allCatSet[$c3Id] = true;
                }
            }
        }

        // Prune removed categories bottom-up (L3 -> L2 -> L1) to preserve FK integrity
        deleteRowsNotIn($pdo, 'categories', $l3Ids, '`level` = 3');
        deleteRowsNotIn($pdo, 'categories', $l2Ids, '`level` = 2');
        deleteRowsNotIn($pdo, 'categories', $l1Ids, '`level` = 1');

        // 2. Upsert Products + 1-to-Many product_images
        $prodUpsert = $pdo->prepare(
            'INSERT INTO `products` (`id`, `category_id`, `subcategory_id`, `sub_subcategory_id`, `name`, `slug`, `description`, `moq`, `material`, `sizes`, `colors`, `branding`, `lead_time`, `primary_image`, `image_alt`, `is_active`, `sort_order`, `created_at`, `updated_at`) ' .
            'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ' .
            'ON DUPLICATE KEY UPDATE `category_id` = VALUES(`category_id`), `subcategory_id` = VALUES(`subcategory_id`), `sub_subcategory_id` = VALUES(`sub_subcategory_id`), `name` = VALUES(`name`), `slug` = VALUES(`slug`), `description` = VALUES(`description`), `moq` = VALUES(`moq`), `material` = VALUES(`material`), `sizes` = VALUES(`sizes`), `colors` = VALUES(`colors`), `branding` = VALUES(`branding`), `lead_time` = VALUES(`lead_time`), `primary_image` = VALUES(`primary_image`), `image_alt` = VALUES(`image_alt`), `is_active` = VALUES(`is_active`), `sort_order` = VALUES(`sort_order`), `updated_at` = VALUES(`updated_at`)'
        );
        $delProdImgs = $pdo->prepare('DELETE FROM `product_images` WHERE `product_id` = ?');
        $insProdImg = $pdo->prepare('INSERT INTO `product_images` (`product_id`, `image_url`, `slot_index`, `is_primary`) VALUES (?, ?, ?, ?)');

        $keptProdIds = [];
        $products = is_array($site['products'] ?? null) ? $site['products'] : [];
        foreach ($products as $i => $p) {
            if (!is_array($p)) continue;
            $pId = substr(trim((string)($p['id'] ?? ('prod-' . $i))) ?: ('prod-' . $i), 0, 80);
            $pName = trim((string)($p['name'] ?? ''));
            $catId = trim((string)($p['categoryId'] ?? ''));
            $subId = trim((string)($p['subcategoryId'] ?? ''));
            $sub3Id = trim((string)($p['subSubcategoryId'] ?? ''));

            $imgs = is_array($p['images'] ?? null) ? $p['images'] : [];
            $primaryImg = trim((string)($p['image'] ?? ''));
            if ($primaryImg === '') {
                foreach ($imgs as $u) {
                    if (trim((string)$u) !== '') {
                        $primaryImg = trim((string)$u);
                        break;
                    }
                }
            }

            $prodUpsert->execute([
                $pId,
                ($catId !== '' && isset($allCatSet[$catId])) ? $catId : null,
                ($subId !== '' && isset($allCatSet[$subId])) ? $subId : null,
                ($sub3Id !== '' && isset($allCatSet[$sub3Id])) ? $sub3Id : null,
                substr($pName, 0, 255),
                substr(slugifyText($pName), 0, 255),
                (string)($p['desc'] ?? ''),
                substr((string)($p['moq'] ?? 'MOQ on request'), 0, 120),
                substr((string)($p['material'] ?? ''), 0, 255),
                substr((string)($p['sizes'] ?? ''), 0, 255),
                substr((string)($p['colors'] ?? ''), 0, 255),
                substr((string)($p['branding'] ?? ''), 0, 255),
                substr((string)($p['leadTime'] ?? ''), 0, 120),
                $primaryImg,
                substr((string)($p['imageAlt'] ?? ''), 0, 255),
                (!array_key_exists('active', $p) || $p['active'] !== false) ? 1 : 0,
                $i,
                $nowDt,
                $nowDt,
            ]);
            $keptProdIds[] = $pId;

            $delProdImgs->execute([$pId]);
            $primaryAssigned = false;
            for ($slot = 0; $slot < 5; $slot++) {
                $slotUrl = trim((string)($imgs[$slot] ?? ($slot === 0 ? $primaryImg : '')));
                if ($slotUrl === '') continue;
                $isPrim = !$primaryAssigned ? 1 : 0;
                $primaryAssigned = true;
                $insProdImg->execute([$pId, $slotUrl, $slot, $isPrim]);
            }
        }
        deleteRowsNotIn($pdo, 'products', $keptProdIds);

        // 3. Upsert Process Steps, Why-Us Cards & FAQs
        $stepUpsert = $pdo->prepare(
            'INSERT INTO `process_steps` (`id`, `step_number`, `title`, `description`, `is_active`, `sort_order`) VALUES (?, ?, ?, ?, ?, ?) ' .
            'ON DUPLICATE KEY UPDATE `step_number` = VALUES(`step_number`), `title` = VALUES(`title`), `description` = VALUES(`description`), `is_active` = VALUES(`is_active`), `sort_order` = VALUES(`sort_order`)'
        );
        $keptStepIds = [];
        foreach ((is_array($site['processSteps'] ?? null) ? $site['processSteps'] : []) as $i => $st) {
            if (!is_array($st)) continue;
            $sId = substr(trim((string)($st['id'] ?? ('step-' . $i))) ?: ('step-' . $i), 0, 64);
            $stepUpsert->execute([
                $sId,
                substr((string)($st['step'] ?? sprintf('%02d', $i + 1)), 0, 16),
                substr((string)($st['title'] ?? ''), 0, 191),
                (string)($st['desc'] ?? ''),
                (!array_key_exists('active', $st) || $st['active'] !== false) ? 1 : 0,
                $i,
            ]);
            $keptStepIds[] = $sId;
        }
        deleteRowsNotIn($pdo, 'process_steps', $keptStepIds);

        $whyUpsert = $pdo->prepare(
            'INSERT INTO `why_us_items` (`id`, `title`, `description`, `is_active`, `sort_order`) VALUES (?, ?, ?, ?, ?) ' .
            'ON DUPLICATE KEY UPDATE `title` = VALUES(`title`), `description` = VALUES(`description`), `is_active` = VALUES(`is_active`), `sort_order` = VALUES(`sort_order`)'
        );
        $keptWhyIds = [];
        foreach ((is_array($site['why'] ?? null) ? $site['why'] : []) as $i => $w) {
            if (!is_array($w)) continue;
            $wId = substr(trim((string)($w['id'] ?? ('why-' . $i))) ?: ('why-' . $i), 0, 64);
            $whyUpsert->execute([
                $wId,
                substr((string)($w['title'] ?? ''), 0, 191),
                (string)($w['desc'] ?? ''),
                (!array_key_exists('active', $w) || $w['active'] !== false) ? 1 : 0,
                $i,
            ]);
            $keptWhyIds[] = $wId;
        }
        deleteRowsNotIn($pdo, 'why_us_items', $keptWhyIds);

        $faqUpsert = $pdo->prepare(
            'INSERT INTO `faqs` (`id`, `question`, `answer`, `is_active`, `sort_order`) VALUES (?, ?, ?, ?, ?) ' .
            'ON DUPLICATE KEY UPDATE `question` = VALUES(`question`), `answer` = VALUES(`answer`), `is_active` = VALUES(`is_active`), `sort_order` = VALUES(`sort_order`)'
        );
        $keptFaqIds = [];
        foreach ((is_array($site['faqs'] ?? null) ? $site['faqs'] : []) as $i => $fq) {
            if (!is_array($fq)) continue;
            $fId = substr(trim((string)($fq['id'] ?? ('faq-' . $i))) ?: ('faq-' . $i), 0, 64);
            $faqUpsert->execute([
                $fId,
                (string)($fq['q'] ?? ''),
                (string)($fq['a'] ?? ''),
                (!array_key_exists('active', $fq) || $fq['active'] !== false) ? 1 : 0,
                $i,
            ]);
            $keptFaqIds[] = $fId;
        }
        deleteRowsNotIn($pdo, 'faqs', $keptFaqIds);

        // 4. Upsert Grouped Site Settings
        $metaPayload = [];
        foreach ([
            'collectionsHeading',
            'collectionsIntro',
            'productsHeading',
            'productsIntro',
            'processHeading',
            'whyHeading',
            'quoteHeading',
            'quoteIntro',
            'footerText',
            'homeProductsLimit',
        ] as $metaKey) {
            if (array_key_exists($metaKey, $site)) {
                $metaPayload[$metaKey] = $site[$metaKey];
            }
        }
        $settingGroups = [
            'company' => $site['company'] ?? [],
            'sections' => $site['sections'] ?? [],
            'theme' => $site['theme'] ?? [],
            'hero' => $site['hero'] ?? [],
            'about' => $site['about'] ?? [],
            'oem' => $site['oem'] ?? [],
            'contact' => $site['contact'] ?? [],
            'social' => $site['social'] ?? [],
            'seo' => $site['seo'] ?? [],
            'meta' => $metaPayload,
        ];
        $setUpsert = $pdo->prepare(
            'INSERT INTO `site_settings` (`setting_group`, `payload`, `updated_at`) VALUES (?, ?, ?) ' .
            'ON DUPLICATE KEY UPDATE `payload` = VALUES(`payload`), `updated_at` = VALUES(`updated_at`)'
        );
        foreach ($settingGroups as $grp => $payloadVal) {
            $jsonStr = json_encode($payloadVal, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
            $setUpsert->execute([$grp, $jsonStr !== false ? $jsonStr : '{}', $nowDt]);
        }

        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $e;
    }
}

function resetSiteInDb(PDO $pdo): void {
    $pdo->beginTransaction();
    try {
        $pdo->exec('DELETE FROM `product_images`');
        $pdo->exec('DELETE FROM `products`');
        $pdo->exec('DELETE FROM `categories` WHERE `level` = 3');
        $pdo->exec('DELETE FROM `categories` WHERE `level` = 2');
        $pdo->exec('DELETE FROM `categories` WHERE `level` = 1');
        $pdo->exec('DELETE FROM `process_steps`');
        $pdo->exec('DELETE FROM `why_us_items`');
        $pdo->exec('DELETE FROM `faqs`');
        $pdo->exec('DELETE FROM `site_settings`');
        if ($pdo->query("SHOW TABLES LIKE 'site_config'")->fetch()) {
            $pdo->exec('DELETE FROM `site_config`');
        }
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $e;
    }
}

function loadSiteFromDb(PDO $pdo): ?array {
    $settingsRows = $pdo->query('SELECT `setting_group`, `payload` FROM `site_settings`')->fetchAll();
    $catRows = $pdo->query('SELECT * FROM `categories` ORDER BY `level` ASC, `sort_order` ASC')->fetchAll();
    $prodRows = $pdo->query('SELECT * FROM `products` ORDER BY `sort_order` ASC')->fetchAll();

    // Auto-migrate legacy single-blob site_config table if relational tables are still empty
    if (empty($settingsRows) && empty($catRows) && empty($prodRows)) {
        $hasLegacy = $pdo->query("SHOW TABLES LIKE 'site_config'")->fetch();
        if ($hasLegacy) {
            $raw = $pdo->query('SELECT `data` FROM `site_config` WHERE `id` = 1')->fetchColumn();
            if (is_string($raw) && $raw !== '') {
                $legacy = json_decode($raw, true);
                if (json_last_error() === JSON_ERROR_NONE && is_array($legacy) && !empty($legacy)) {
                    saveSiteToDb($pdo, $legacy, gmdate('c'));
                    $settingsRows = $pdo->query('SELECT `setting_group`, `payload` FROM `site_settings`')->fetchAll();
                    $catRows = $pdo->query('SELECT * FROM `categories` ORDER BY `level` ASC, `sort_order` ASC')->fetchAll();
                    $prodRows = $pdo->query('SELECT * FROM `products` ORDER BY `sort_order` ASC')->fetchAll();
                }
            }
        }
    }

    if (empty($settingsRows) && empty($catRows) && empty($prodRows)) {
        return null;
    }

    $site = [];
    foreach ($settingsRows as $sr) {
        $grp = (string)$sr['setting_group'];
        $decoded = json_decode((string)$sr['payload'], true);
        if (!is_array($decoded)) continue;
        if ($grp === 'meta') {
            foreach ($decoded as $k => $v) {
                $site[$k] = $v;
            }
        } else {
            $site[$grp] = $decoded;
        }
    }

    // Reconstruct 3-level nested category tree
    $l1List = [];
    $l1Index = [];
    $l2Ref = [];
    foreach ($catRows as $cr) {
        $lvl = (int)$cr['level'];
        $id = (string)$cr['id'];
        if ($lvl === 1) {
            $idx = count($l1List);
            $l1List[] = [
                'id' => $id,
                'name' => (string)$cr['name'],
                'desc' => (string)($cr['description'] ?? ''),
                'image' => (string)($cr['image_url'] ?? ''),
                'imageAlt' => (string)($cr['image_alt'] ?? ''),
                'active' => ((int)$cr['is_active']) === 1,
                'children' => [],
            ];
            $l1Index[$id] = $idx;
        } elseif ($lvl === 2) {
            $parentId = (string)($cr['parent_id'] ?? '');
            if (!isset($l1Index[$parentId])) continue;
            $pIdx = $l1Index[$parentId];
            $cIdx = count($l1List[$pIdx]['children']);
            $l1List[$pIdx]['children'][] = [
                'id' => $id,
                'name' => (string)$cr['name'],
                'desc' => (string)($cr['description'] ?? ''),
                'active' => ((int)$cr['is_active']) === 1,
                'children' => [],
            ];
            $l2Ref[$id] = [$pIdx, $cIdx];
        } elseif ($lvl === 3) {
            $parentId = (string)($cr['parent_id'] ?? '');
            if (!isset($l2Ref[$parentId])) continue;
            [$pIdx, $cIdx] = $l2Ref[$parentId];
            $l1List[$pIdx]['children'][$cIdx]['children'][] = [
                'id' => $id,
                'name' => (string)$cr['name'],
                'desc' => (string)($cr['description'] ?? ''),
                'active' => ((int)$cr['is_active']) === 1,
            ];
        }
    }
    $site['categories'] = $l1List;

    // Reconstruct Products + 5-slot Product Gallery Images
    $imgRows = $pdo->query('SELECT `product_id`, `image_url`, `slot_index` FROM `product_images` ORDER BY `product_id` ASC, `slot_index` ASC')->fetchAll();
    $imgsByProd = [];
    foreach ($imgRows as $ir) {
        $pid = (string)$ir['product_id'];
        $slot = max(0, min(4, (int)$ir['slot_index']));
        if (!isset($imgsByProd[$pid])) {
            $imgsByProd[$pid] = ['', '', '', '', ''];
        }
        $imgsByProd[$pid][$slot] = (string)$ir['image_url'];
    }

    $prodList = [];
    foreach ($prodRows as $pr) {
        $pid = (string)$pr['id'];
        $slots = $imgsByProd[$pid] ?? ['', '', '', '', ''];
        $primary = (string)($pr['primary_image'] ?? '');
        if ($primary === '') {
            foreach ($slots as $u) {
                if ($u !== '') {
                    $primary = $u;
                    break;
                }
            }
        }
        if ($slots[0] === '' && $primary !== '') {
            $slots[0] = $primary;
        }
        $prodList[] = [
            'id' => $pid,
            'name' => (string)$pr['name'],
            'categoryId' => (string)($pr['category_id'] ?? ''),
            'subcategoryId' => (string)($pr['subcategory_id'] ?? ''),
            'subSubcategoryId' => (string)($pr['sub_subcategory_id'] ?? ''),
            'desc' => (string)($pr['description'] ?? ''),
            'moq' => (string)($pr['moq'] ?? 'MOQ on request'),
            'material' => (string)($pr['material'] ?? ''),
            'sizes' => (string)($pr['sizes'] ?? ''),
            'colors' => (string)($pr['colors'] ?? ''),
            'branding' => (string)($pr['branding'] ?? ''),
            'leadTime' => (string)($pr['lead_time'] ?? ''),
            'image' => $primary,
            'images' => $slots,
            'imageAlt' => (string)($pr['image_alt'] ?? ''),
            'active' => ((int)$pr['is_active']) === 1,
        ];
    }
    $site['products'] = $prodList;

    // Reconstruct Process Steps, Why-Us Cards & FAQs
    $stepRows = $pdo->query('SELECT * FROM `process_steps` ORDER BY `sort_order` ASC')->fetchAll();
    if (!empty($stepRows)) {
        $site['processSteps'] = array_map(function ($r) {
            return [
                'id' => (string)$r['id'],
                'step' => (string)$r['step_number'],
                'title' => (string)$r['title'],
                'desc' => (string)($r['description'] ?? ''),
                'active' => ((int)$r['is_active']) === 1,
            ];
        }, $stepRows);
    }

    $whyRows = $pdo->query('SELECT * FROM `why_us_items` ORDER BY `sort_order` ASC')->fetchAll();
    if (!empty($whyRows)) {
        $site['why'] = array_map(function ($r) {
            return [
                'id' => (string)$r['id'],
                'title' => (string)$r['title'],
                'desc' => (string)($r['description'] ?? ''),
                'active' => ((int)$r['is_active']) === 1,
            ];
        }, $whyRows);
    }

    $faqRows = $pdo->query('SELECT * FROM `faqs` ORDER BY `sort_order` ASC')->fetchAll();
    if (!empty($faqRows)) {
        $site['faqs'] = array_map(function ($r) {
            return [
                'id' => (string)$r['id'],
                'q' => (string)$r['question'],
                'a' => (string)$r['answer'],
                'active' => ((int)$r['is_active']) === 1,
            ];
        }, $faqRows);
    }

    return $site;
}

function readRequestJson(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') return [];
    $decoded = json_decode($raw, true);
    if (json_last_error() !== JSON_ERROR_NONE || !is_array($decoded)) {
        sendJson(400, ['error' => 'Invalid JSON body']);
    }
    return $decoded;
}

function notifyWebhook(?array $site, array $inquiry): void {
    $webhookUrl = getenv('NAFQ_INQUIRY_WEBHOOK') ?: ($site['contact']['webhookUrl'] ?? '');
    $webhookUrl = trim((string)$webhookUrl);
    if ($webhookUrl === '' || !preg_match('#^https?://#i', $webhookUrl)) return;
    $body = json_encode(['event' => 'nafq_b2b_inquiry', 'inquiry' => $inquiry]);
    if (function_exists('curl_init')) {
        $ch = curl_init($webhookUrl);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
            CURLOPT_POSTFIELDS => $body,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 3,
        ]);
        @curl_exec($ch);
        @curl_close($ch);
    } else {
        $ctx = stream_context_create([
            'http' => [
                'method' => 'POST',
                'header' => "Content-Type: application/json\r\n",
                'content' => $body,
                'timeout' => 3,
                'ignore_errors' => true,
            ],
        ]);
        @file_get_contents($webhookUrl, false, $ctx);
    }
}

$dbCfg = loadDbConfig($DB_CONFIG_FILE);
$secret = getSessionSecret($SECRET_FILE, $dbCfg);
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$rawUri = (string)($_SERVER['REQUEST_URI'] ?? '/');
$pathname = parse_url($rawUri, PHP_URL_PATH) ?: '/';
$apiPos = strpos($pathname, '/api/');
if ($apiPos !== false) {
    $pathname = substr($pathname, $apiPos);
}
$session = verifySession($COOKIE_NAME, $secret);

// --- Media & Attachment Static Delivery (Does not require DB) ---
if (strpos($pathname, '/api/media/') === 0 && $method === 'GET') {
    $fileName = basename(urldecode(substr($pathname, strlen('/api/media/'))));
    $filePath = $MEDIA_DIR . '/' . $fileName;
    if ($fileName === '' || !is_file($filePath)) {
        http_response_code(404);
        echo 'Media not found';
        exit;
    }
    $ext = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));
    $mimes = ['webp' => 'image/webp', 'png' => 'image/png', 'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg'];
    header('Content-Type: ' . ($mimes[$ext] ?? 'application/octet-stream'));
    header('Cache-Control: public, max-age=86400');
    header('Content-Length: ' . filesize($filePath));
    readfile($filePath);
    exit;
}

if (strpos($pathname, '/api/attachments/') === 0 && $method === 'GET') {
    if (!$session) sendJson(401, ['error' => 'Admin authentication required']);
    $fileName = basename(urldecode(substr($pathname, strlen('/api/attachments/'))));
    $filePath = $UPLOADS_DIR . '/' . $fileName;
    if ($fileName === '' || !is_file($filePath)) {
        http_response_code(404);
        echo 'Attachment not found';
        exit;
    }
    $ext = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));
    $mimes = [
        'pdf' => 'application/pdf',
        'png' => 'image/png',
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'webp' => 'image/webp',
        'svg' => 'image/svg+xml',
        'zip' => 'application/zip',
    ];
    header('Content-Type: ' . ($mimes[$ext] ?? 'application/octet-stream'));
    header('Content-Disposition: attachment; filename="' . str_replace('"', '', $fileName) . '"');
    header('Content-Security-Policy: default-src \'none\'; sandbox');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');
    header('Content-Length: ' . filesize($filePath));
    readfile($filePath);
    exit;
}

// --- Require MySQL Configuration & Connection ---
if (!isDbConfigured($dbCfg)) {
    if ($pathname === '/api/health' && $method === 'GET') {
        sendJson(200, [
            'ok' => false,
            'runtime' => 'php-mysql',
            'database' => 'mysql',
            'persistent' => false,
            'localOnly' => true,
            'error' => 'MySQL not configured. Create api/db.config.php from api/db.config.example.php.',
        ]);
    }
    if ($pathname === '/api/auth/me' && $method === 'GET') {
        sendJson(200, ['authenticated' => false, 'runtime' => 'php-mysql', 'persistent' => false, 'localOnly' => true]);
    }
    if ($pathname === '/api/site' && $method === 'GET') {
        sendJson(200, ['ok' => true, 'initialized' => false, 'localOnly' => true, 'persistent' => false, 'data' => null]);
    }
    sendJson(503, [
        'error' => 'MySQL database is not configured yet. Copy api/db.config.example.php to api/db.config.php with your Hostinger MySQL credentials.',
    ]);
}

try {
    $pdo = connectMysql($dbCfg);
} catch (Throwable $e) {
    sendJson(500, [
        'ok' => false,
        'runtime' => 'php-mysql',
        'database' => 'mysql',
        'persistent' => false,
        'error' => 'MySQL connection failed: ' . $e->getMessage(),
    ]);
}

// --- Health Check ---
if ($pathname === '/api/health' && $method === 'GET') {
    $pdo->query('SELECT 1');
    sendJson(200, ['ok' => true, 'runtime' => 'php-mysql', 'database' => 'mysql', 'persistent' => true, 'localOnly' => false]);
}

// --- Auth Endpoints ---
if ($pathname === '/api/auth/me' && $method === 'GET') {
    if (!$session) {
        sendJson(200, ['authenticated' => false, 'runtime' => 'php-mysql', 'database' => 'mysql', 'persistent' => true, 'localOnly' => false]);
    }
    $auth = ensureAdminAuth($pdo);
    sendJson(200, [
        'authenticated' => true,
        'username' => $auth['username'],
        'mustChangePassword' => $auth['mustChangePassword'],
        'runtime' => 'php-mysql',
        'database' => 'mysql',
        'persistent' => true,
        'localOnly' => false,
    ]);
}

if ($pathname === '/api/auth/login' && $method === 'POST') {
    $clientIp = getClientIp();
    if (!checkRateLimit($pdo, $clientIp, $MAX_LOGIN_ATTEMPTS, $LOGIN_WINDOW_SEC)) {
        sendJson(429, ['error' => 'Too many failed login attempts. Please wait 15 minutes and try again.']);
    }
    $body = readRequestJson();
    $username = trim((string)($body['username'] ?? ''));
    $password = (string)($body['password'] ?? '');
    $auth = ensureAdminAuth($pdo);

    if (!hash_equals($auth['username'], $username) || !verifyPasswordPortable($password, $auth['passwordHash'])) {
        recordLoginFailure($pdo, $clientIp);
        sendJson(401, ['error' => 'Invalid username or password']);
    }

    clearLoginFailures($pdo, $clientIp);
    $token = signSession($auth['username'], $secret, $SESSION_TTL);
    setAuthCookie($COOKIE_NAME, $token, $SESSION_TTL);
    sendJson(200, [
        'ok' => true,
        'username' => $auth['username'],
        'mustChangePassword' => $auth['mustChangePassword'],
        'runtime' => 'php-mysql',
        'database' => 'mysql',
        'persistent' => true,
        'localOnly' => false,
    ]);
}

if ($pathname === '/api/auth/logout' && $method === 'POST') {
    setAuthCookie($COOKIE_NAME, '', 0);
    sendJson(200, ['ok' => true]);
}

if ($pathname === '/api/auth/password' && $method === 'POST') {
    if (!$session) sendJson(401, ['error' => 'Authentication required']);
    $body = readRequestJson();
    $currentPassword = (string)($body['currentPassword'] ?? '');
    $newPassword = (string)($body['newPassword'] ?? '');
    $newUsername = trim((string)($body['newUsername'] ?? ''));
    if (strlen($newPassword) < 8) {
        sendJson(400, ['error' => 'New password must be at least 8 characters']);
    }
    $auth = ensureAdminAuth($pdo);
    if (!verifyPasswordPortable($currentPassword, $auth['passwordHash'])) {
        sendJson(401, ['error' => 'Current password is incorrect']);
    }
    $finalUser = $newUsername !== '' ? $newUsername : $auth['username'];
    $nextHash = hashPasswordPortable($newPassword);
    $upd = $pdo->prepare(
        'UPDATE `admin_auth` SET `username` = ?, `password_hash` = ?, `salt` = NULL, `must_change_password` = 0, `updated_at` = ? WHERE `id` = 1'
    );
    $upd->execute([$finalUser, $nextHash, toMysqlDateTime()]);

    $token = signSession($finalUser, $secret, $SESSION_TTL);
    setAuthCookie($COOKIE_NAME, $token, $SESSION_TTL);
    sendJson(200, ['ok' => true, 'username' => $finalUser]);
}

// --- Site Config Endpoints (Shared Across All Devices via MySQL) ---
if ($pathname === '/api/site' && $method === 'GET') {
    $site = loadSiteFromDb($pdo);
    sendJson(200, [
        'ok' => true,
        'initialized' => is_array($site),
        'localOnly' => false,
        'persistent' => true,
        'database' => 'mysql',
        'data' => is_array($site) ? $site : null,
    ]);
}

if ($pathname === '/api/site' && ($method === 'PUT' || $method === 'POST')) {
    if (!$session) sendJson(401, ['error' => 'Admin authentication required']);
    $body = readRequestJson();
    $siteObj = (isset($body['data']) && is_array($body['data'])) ? $body['data'] : $body;
    if (!is_array($siteObj) || empty($siteObj)) {
        sendJson(400, ['error' => 'Invalid site payload']);
    }
    $now = gmdate('c');
    saveSiteToDb($pdo, $siteObj, $now);
    sendJson(200, ['ok' => true, 'localOnly' => false, 'persistent' => true, 'database' => 'mysql', 'updatedAt' => $now]);
}

if (($pathname === '/api/site' && $method === 'DELETE') || ($pathname === '/api/site/reset' && $method === 'POST')) {
    if (!$session) sendJson(401, ['error' => 'Admin authentication required']);
    resetSiteInDb($pdo);
    sendJson(200, ['ok' => true, 'localOnly' => false, 'persistent' => true]);
}

// --- Admin Media Uploads (keep MySQL site_config lightweight) ---
if ($pathname === '/api/media' && $method === 'POST') {
    if (!$session) sendJson(401, ['error' => 'Admin authentication required']);
    $body = readRequestJson();
    $dataUrl = (string)($body['dataUrl'] ?? '');
    if (strpos($dataUrl, 'data:image/') !== 0 || strpos($dataUrl, ',') === false) {
        sendJson(400, ['error' => 'Invalid image dataUrl']);
    }
    [$meta, $b64] = explode(',', $dataUrl, 2);
    $ext = 'jpg';
    if (stripos($meta, 'image/webp') !== false) $ext = 'webp';
    elseif (stripos($meta, 'image/png') !== false) $ext = 'png';
    $bytes = base64_decode($b64, true);
    if ($bytes === false || strlen($bytes) > 5 * 1024 * 1024) {
        sendJson(400, ['error' => 'Image invalid or exceeds 5 MB']);
    }
    $fileName = 'img-' . round(microtime(true) * 1000) . '-' . bin2hex(random_bytes(4)) . '.' . $ext;
    if (@file_put_contents($MEDIA_DIR . '/' . $fileName, $bytes, LOCK_EX) === false) {
        sendJson(500, ['error' => 'Could not write image file to uploads/media/']);
    }
    sendJson(201, ['ok' => true, 'localOnly' => false, 'url' => '/api/media/' . $fileName]);
}

// --- Inquiries Endpoints (Shared Across All Devices via MySQL) ---
if ($pathname === '/api/inquiries' && $method === 'POST') {
    $body = readRequestJson();
    $name = trim((string)($body['name'] ?? ''));
    $email = trim((string)($body['email'] ?? ''));
    if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        sendJson(400, ['error' => 'Valid name and business email are required']);
    }

    $allowedExt = ['pdf' => true, 'png' => true, 'jpg' => true, 'jpeg' => true, 'webp' => true, 'svg' => true, 'ai' => true, 'eps' => true, 'zip' => true];
    $attachmentName = '';
    $attachmentFile = '';

    if (!empty($body['attachment']) && is_array($body['attachment']) && !empty($body['attachment']['dataUrl']) && !empty($body['attachment']['name'])) {
        $origName = preg_replace('/[^a-zA-Z0-9._-]/', '_', basename((string)$body['attachment']['name']));
        $ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
        if (!isset($allowedExt[$ext])) {
            sendJson(400, ['error' => 'Unsupported attachment file type']);
        }
        $rawUrl = (string)$body['attachment']['dataUrl'];
        $commaPos = strpos($rawUrl, ',');
        if ($commaPos === false) {
            sendJson(400, ['error' => 'Invalid attachment payload']);
        }
        $decodedBytes = base64_decode(substr($rawUrl, $commaPos + 1), true);
        if ($decodedBytes === false || strlen($decodedBytes) > 5 * 1024 * 1024) {
            sendJson(400, ['error' => 'Attachment invalid or exceeds 5 MB limit']);
        }
        $attachmentFile = 'tp-' . round(microtime(true) * 1000) . '-' . bin2hex(random_bytes(4)) . '.' . $ext;
        $attachmentName = $origName;
        if (@file_put_contents($UPLOADS_DIR . '/' . $attachmentFile, $decodedBytes, LOCK_EX) === false) {
            sendJson(500, ['error' => 'Could not save uploaded attachment']);
        }
    }

    $prodMatchId = null;
    $reqProdId = trim((string)($body['productId'] ?? ''));
    if ($reqProdId !== '') {
        $chk = $pdo->prepare('SELECT `id` FROM `products` WHERE `id` = ? LIMIT 1');
        $chk->execute([$reqProdId]);
        $found = $chk->fetchColumn();
        if (is_string($found) && $found !== '') $prodMatchId = $found;
    }
    if ($prodMatchId === null && trim((string)($body['product'] ?? '')) !== '') {
        $chk = $pdo->prepare('SELECT `id` FROM `products` WHERE `name` = ? LIMIT 1');
        $chk->execute([trim((string)$body['product'])]);
        $found = $chk->fetchColumn();
        if (is_string($found) && $found !== '') $prodMatchId = $found;
    }

    $record = [
        'id' => 'inq-' . round(microtime(true) * 1000) . '-' . bin2hex(random_bytes(3)),
        'productId' => $prodMatchId,
        'name' => $name,
        'company' => trim((string)($body['company'] ?? '')),
        'email' => $email,
        'phone' => trim((string)($body['phone'] ?? '')),
        'country' => trim((string)($body['country'] ?? '')),
        'product' => trim((string)($body['product'] ?? '')),
        'quantity' => trim((string)($body['quantity'] ?? '')),
        'message' => trim((string)($body['message'] ?? '')),
        'attachmentName' => $attachmentName,
        'attachmentFile' => $attachmentFile,
        'createdAt' => gmdate('c'),
        'dateLabel' => gmdate('M j, Y, H:i') . ' UTC',
    ];

    $ins = $pdo->prepare(
        'INSERT INTO `inquiries` (`id`, `product_id`, `name`, `company`, `email`, `phone`, `country`, `product`, `quantity`, `message`, `attachment_name`, `attachment_file`, `created_at`, `date_label`) ' .
        'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $ins->execute([
        $record['id'],
        $record['productId'],
        $record['name'],
        $record['company'],
        $record['email'],
        $record['phone'],
        $record['country'],
        $record['product'],
        $record['quantity'],
        $record['message'],
        $record['attachmentName'],
        $record['attachmentFile'],
        toMysqlDateTime($record['createdAt']),
        $record['dateLabel'],
    ]);

    $site = loadSiteFromDb($pdo);
    notifyWebhook($site, $record);
    sendJson(201, ['ok' => true, 'localOnly' => false, 'persistent' => true, 'inquiry' => $record]);
}

if ($pathname === '/api/inquiries' && $method === 'GET') {
    if (!$session) sendJson(401, ['error' => 'Admin authentication required']);
    $limit = isset($_GET['limit']) ? max(1, min(200, (int)$_GET['limit'])) : 0;
    $offset = isset($_GET['offset']) ? max(0, (int)$_GET['offset']) : 0;
    $total = (int)$pdo->query('SELECT COUNT(*) FROM `inquiries`')->fetchColumn();
    if ($limit > 0) {
        $stmt = $pdo->prepare('SELECT * FROM `inquiries` ORDER BY `created_at` DESC LIMIT ? OFFSET ?');
        $stmt->bindValue(1, $limit, PDO::PARAM_INT);
        $stmt->bindValue(2, $offset, PDO::PARAM_INT);
        $stmt->execute();
        $rows = $stmt->fetchAll();
    } else {
        $rows = $pdo->query('SELECT * FROM `inquiries` ORDER BY `created_at` DESC')->fetchAll();
    }
    $outList = [];
    foreach ($rows as $r) {
        $outList[] = [
            'id' => (string)$r['id'],
            'name' => (string)$r['name'],
            'company' => (string)($r['company'] ?? ''),
            'email' => (string)$r['email'],
            'phone' => (string)($r['phone'] ?? ''),
            'country' => (string)($r['country'] ?? ''),
            'product' => (string)($r['product'] ?? ''),
            'quantity' => (string)($r['quantity'] ?? ''),
            'message' => (string)($r['message'] ?? ''),
            'attachmentName' => (string)($r['attachment_name'] ?? ''),
            'attachmentFile' => (string)($r['attachment_file'] ?? ''),
            'createdAt' => fromMysqlDateTime((string)$r['created_at']),
            'dateLabel' => (string)($r['date_label'] ?? ''),
        ];
    }
    sendJson(200, ['ok' => true, 'localOnly' => false, 'persistent' => true, 'total' => $total, 'inquiries' => $outList]);
}

if (($pathname === '/api/inquiries/delete' && $method === 'POST') || (strpos($pathname, '/api/inquiries/') === 0 && $method === 'DELETE')) {
    if (!$session) sendJson(401, ['error' => 'Admin authentication required']);
    if ($method === 'POST') {
        $b = readRequestJson();
        $targetId = trim((string)($b['id'] ?? ''));
    } else {
        $targetId = urldecode(substr($pathname, strlen('/api/inquiries/')));
    }
    $sel = $pdo->prepare('SELECT `attachment_file` FROM `inquiries` WHERE `id` = ?');
    $sel->execute([$targetId]);
    $file = $sel->fetchColumn();
    if (is_string($file) && $file !== '') {
        $f = $UPLOADS_DIR . '/' . basename($file);
        if (file_exists($f)) @unlink($f);
    }
    $del = $pdo->prepare('DELETE FROM `inquiries` WHERE `id` = ?');
    $del->execute([$targetId]);
    sendJson(200, ['ok' => true]);
}

if (($pathname === '/api/inquiries/clear' && $method === 'POST') || ($pathname === '/api/inquiries' && $method === 'DELETE')) {
    if (!$session) sendJson(401, ['error' => 'Admin authentication required']);
    $files = $pdo->query('SELECT `attachment_file` FROM `inquiries` WHERE `attachment_file` <> ""')->fetchAll(PDO::FETCH_COLUMN);
    foreach ($files as $file) {
        $f = $UPLOADS_DIR . '/' . basename((string)$file);
        if (file_exists($f)) @unlink($f);
    }
    $pdo->exec('DELETE FROM `inquiries`');
    sendJson(200, ['ok' => true]);
}

sendJson(404, ['error' => 'API route not found']);
