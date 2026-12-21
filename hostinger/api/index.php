<?php
/**
 * NAFQ Industries — Hostinger PHP Backend Adapter (/api/*)
 * Zero external dependencies (compatible with PHP 7.4 – 8.4 on Apache / LiteSpeed).
 *
 * Stores shared cross-device configuration, buyer inquiries, tech-pack attachments,
 * and Admin credentials on the server inside protected data/ and uploads/ folders.
 */
declare(strict_types=1);

$ROOT = dirname(__DIR__);
$DATA_DIR = $ROOT . '/data';
$UPLOADS_DIR = $ROOT . '/uploads/techpacks';
$MEDIA_DIR = $ROOT . '/uploads/media';
$SITE_FILE = $DATA_DIR . '/site_config.json';
$INQUIRIES_FILE = $DATA_DIR . '/inquiries.json';
$AUTH_FILE = $DATA_DIR . '/admin_auth.json';
$LOGIN_LIMIT_FILE = $DATA_DIR . '/login_attempts.json';
$SECRET_FILE = $DATA_DIR . '/.session_secret';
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

function getSessionSecret(string $secretFile): string {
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
    // Deterministic host-bound fallback if data/ directory is temporarily read-only
    return hash_hmac('sha256', __FILE__ . '|' . php_uname('n'), 'nafq-php-session-fallback');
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

function loadJsonFile(string $path, $fallback = null) {
    if (!file_exists($path)) return $fallback;
    $raw = @file_get_contents($path);
    if ($raw === false || $raw === '') return $fallback;
    $decoded = json_decode($raw, true);
    return json_last_error() === JSON_ERROR_NONE ? $decoded : $fallback;
}

function saveJsonFile(string $path, $data): bool {
    $encoded = json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    if ($encoded === false) return false;
    return file_put_contents($path, $encoded, LOCK_EX) !== false;
}

/**
 * Atomically read, transform, and persist JSON while holding an exclusive flock across the full cycle.
 */
function withLockedJsonFile(string $path, $fallback, callable $mutator): array {
    $fp = @fopen($path, 'c+');
    if (!$fp) {
        return ['ok' => false, 'result' => $fallback];
    }
    if (!flock($fp, LOCK_EX)) {
        fclose($fp);
        return ['ok' => false, 'result' => $fallback];
    }
    clearstatcache(true, $path);
    $raw = stream_get_contents($fp);
    $current = $fallback;
    if (is_string($raw) && $raw !== '') {
        $decoded = json_decode($raw, true);
        if (json_last_error() === JSON_ERROR_NONE) {
            $current = $decoded;
        }
    }
    $outcome = $mutator($current);
    $nextData = is_array($outcome) && array_key_exists('data', $outcome) ? $outcome['data'] : $outcome;
    $returnVal = is_array($outcome) && array_key_exists('result', $outcome) ? $outcome['result'] : $nextData;
    $writeOk = true;
    if (!is_array($outcome) || !array_key_exists('write', $outcome) || $outcome['write'] !== false) {
        $encoded = json_encode($nextData, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        if ($encoded === false) {
            $writeOk = false;
        } else {
            rewind($fp);
            ftruncate($fp, 0);
            $written = fwrite($fp, $encoded);
            fflush($fp);
            $writeOk = ($written !== false);
        }
    }
    flock($fp, LOCK_UN);
    fclose($fp);
    return ['ok' => $writeOk, 'result' => $returnVal];
}

function getClientIp(): string {
    return (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
}

function checkRateLimit(string $limitFile, string $ip, int $maxAttempts, int $windowSec): bool {
    $now = time();
    $res = withLockedJsonFile($limitFile, [], function ($attempts) use ($ip, $now, $maxAttempts, $windowSec) {
        if (!is_array($attempts)) $attempts = [];
        $list = array_values(array_filter($attempts[$ip] ?? [], function ($ts) use ($now, $windowSec) {
            return is_numeric($ts) && ($now - (int)$ts) < $windowSec;
        }));
        $attempts[$ip] = $list;
        return ['data' => $attempts, 'result' => count($list) < $maxAttempts, 'write' => false];
    });
    return (bool)($res['result'] ?? true);
}

function recordLoginFailure(string $limitFile, string $ip, int $windowSec): void {
    $now = time();
    withLockedJsonFile($limitFile, [], function ($attempts) use ($ip, $now, $windowSec) {
        if (!is_array($attempts)) $attempts = [];
        foreach ($attempts as $k => $vals) {
            $filtered = array_values(array_filter((array)$vals, function ($ts) use ($now, $windowSec) {
                return is_numeric($ts) && ($now - (int)$ts) < $windowSec;
            }));
            if (empty($filtered)) unset($attempts[$k]);
            else $attempts[$k] = $filtered;
        }
        $attempts[$ip][] = $now;
        return ['data' => $attempts, 'result' => true];
    });
}

function clearLoginFailures(string $limitFile, string $ip): void {
    withLockedJsonFile($limitFile, [], function ($attempts) use ($ip) {
        if (!is_array($attempts)) $attempts = [];
        unset($attempts[$ip]);
        return ['data' => $attempts, 'result' => true];
    });
}

function ensureAdminAuth(string $authFile): array {
    $existing = loadJsonFile($authFile, null);
    if (is_array($existing) && !empty($existing['username']) && !empty($existing['passwordHash'])) {
        return $existing;
    }
    $username = trim((string)(getenv('NAFQ_ADMIN_USER') ?: 'admin')) ?: 'admin';
    $envPass = getenv('NAFQ_ADMIN_PASSWORD');
    $initialPass = ($envPass !== false && $envPass !== '') ? (string)$envPass : 'nafq-admin-2026';
    $record = [
        'username' => $username,
        'passwordHash' => password_hash($initialPass, PASSWORD_DEFAULT),
        'mustChangePassword' => ($envPass === false || $envPass === ''),
        'updatedAt' => gmdate('c'),
    ];
    saveJsonFile($authFile, $record);
    return $record;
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

$secret = getSessionSecret($SECRET_FILE);
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$rawUri = (string)($_SERVER['REQUEST_URI'] ?? '/');
$pathname = parse_url($rawUri, PHP_URL_PATH) ?: '/';
$apiPos = strpos($pathname, '/api/');
if ($apiPos !== false) {
    $pathname = substr($pathname, $apiPos);
}
$session = verifySession($COOKIE_NAME, $secret);
$isDataWritable = is_dir($DATA_DIR) && is_writable($DATA_DIR);

// --- Health Check ---
if ($pathname === '/api/health' && $method === 'GET') {
    sendJson(200, ['ok' => true, 'runtime' => 'php', 'persistent' => $isDataWritable, 'localOnly' => !$isDataWritable]);
}

// --- Auth Endpoints ---
if ($pathname === '/api/auth/me' && $method === 'GET') {
    if (!$session) {
        sendJson(200, ['authenticated' => false, 'runtime' => 'php', 'persistent' => $isDataWritable, 'localOnly' => !$isDataWritable]);
    }
    $auth = ensureAdminAuth($AUTH_FILE);
    sendJson(200, [
        'authenticated' => true,
        'username' => $auth['username'],
        'mustChangePassword' => (bool)($auth['mustChangePassword'] ?? false),
        'runtime' => 'php',
        'persistent' => $isDataWritable,
        'localOnly' => !$isDataWritable,
    ]);
}

if ($pathname === '/api/auth/login' && $method === 'POST') {
    $clientIp = getClientIp();
    if (!checkRateLimit($LOGIN_LIMIT_FILE, $clientIp, $MAX_LOGIN_ATTEMPTS, $LOGIN_WINDOW_SEC)) {
        sendJson(429, ['error' => 'Too many failed login attempts. Please wait 15 minutes and try again.']);
    }
    $body = readRequestJson();
    $username = trim((string)($body['username'] ?? ''));
    $password = (string)($body['password'] ?? '');
    $auth = ensureAdminAuth($AUTH_FILE);

    if (!hash_equals($auth['username'], $username) || !password_verify($password, $auth['passwordHash'])) {
        recordLoginFailure($LOGIN_LIMIT_FILE, $clientIp, $LOGIN_WINDOW_SEC);
        sendJson(401, ['error' => 'Invalid username or password']);
    }

    clearLoginFailures($LOGIN_LIMIT_FILE, $clientIp);
    $token = signSession($auth['username'], $secret, $SESSION_TTL);
    setAuthCookie($COOKIE_NAME, $token, $SESSION_TTL);
    sendJson(200, [
        'ok' => true,
        'username' => $auth['username'],
        'mustChangePassword' => (bool)($auth['mustChangePassword'] ?? false),
        'runtime' => 'php',
        'persistent' => $isDataWritable,
        'localOnly' => !$isDataWritable,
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
    $auth = ensureAdminAuth($AUTH_FILE);
    if (!password_verify($currentPassword, $auth['passwordHash'])) {
        sendJson(401, ['error' => 'Current password is incorrect']);
    }
    $finalUser = $newUsername !== '' ? $newUsername : $auth['username'];
    $updatedAuth = [
        'username' => $finalUser,
        'passwordHash' => password_hash($newPassword, PASSWORD_DEFAULT),
        'mustChangePassword' => false,
        'updatedAt' => gmdate('c'),
    ];
    if (!saveJsonFile($AUTH_FILE, $updatedAuth)) {
        sendJson(500, ['error' => 'Could not write admin_auth.json — check directory permissions']);
    }
    $token = signSession($finalUser, $secret, $SESSION_TTL);
    setAuthCookie($COOKIE_NAME, $token, $SESSION_TTL);
    sendJson(200, ['ok' => true, 'username' => $finalUser]);
}

// --- Site Config Endpoints (Shared Across All Devices) ---
if ($pathname === '/api/site' && $method === 'GET') {
    $site = loadJsonFile($SITE_FILE, null);
    sendJson(200, [
        'ok' => true,
        'initialized' => is_array($site),
        'localOnly' => false,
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
    if (!saveJsonFile($SITE_FILE, $siteObj)) {
        sendJson(500, ['error' => 'Could not save site_config.json — check data/ permissions']);
    }
    sendJson(200, ['ok' => true, 'localOnly' => false, 'updatedAt' => gmdate('c')]);
}

if (($pathname === '/api/site' && $method === 'DELETE') || ($pathname === '/api/site/reset' && $method === 'POST')) {
    if (!$session) sendJson(401, ['error' => 'Admin authentication required']);
    if (file_exists($SITE_FILE)) {
        @unlink($SITE_FILE);
    }
    sendJson(200, ['ok' => true, 'localOnly' => false]);
}

// --- Admin Media Uploads (keep site_config.json lightweight) ---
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

// --- Inquiries Endpoints (Shared Across All Devices) ---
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

    $record = [
        'id' => 'inq-' . round(microtime(true) * 1000) . '-' . bin2hex(random_bytes(3)),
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

    $tx = withLockedJsonFile($INQUIRIES_FILE, [], function ($list) use ($record) {
        if (!is_array($list)) $list = [];
        array_unshift($list, $record);
        return ['data' => $list, 'result' => $record];
    });
    if (!$tx['ok']) {
        sendJson(500, ['error' => 'Could not save inquiry to server']);
    }

    $site = loadJsonFile($SITE_FILE, null);
    notifyWebhook(is_array($site) ? $site : null, $record);
    sendJson(201, ['ok' => true, 'localOnly' => false, 'inquiry' => $record]);
}

if ($pathname === '/api/inquiries' && $method === 'GET') {
    if (!$session) sendJson(401, ['error' => 'Admin authentication required']);
    $list = loadJsonFile($INQUIRIES_FILE, []);
    if (!is_array($list)) $list = [];
    $limit = isset($_GET['limit']) ? max(1, min(200, (int)$_GET['limit'])) : 0;
    $offset = isset($_GET['offset']) ? max(0, (int)$_GET['offset']) : 0;
    $outList = $limit > 0 ? array_slice($list, $offset, $limit) : $list;
    sendJson(200, ['ok' => true, 'localOnly' => false, 'total' => count($list), 'inquiries' => $outList]);
}

if (($pathname === '/api/inquiries/delete' && $method === 'POST') || (strpos($pathname, '/api/inquiries/') === 0 && $method === 'DELETE')) {
    if (!$session) sendJson(401, ['error' => 'Admin authentication required']);
    if ($method === 'POST') {
        $b = readRequestJson();
        $targetId = trim((string)($b['id'] ?? ''));
    } else {
        $targetId = urldecode(substr($pathname, strlen('/api/inquiries/')));
    }
    $tx = withLockedJsonFile($INQUIRIES_FILE, [], function ($list) use ($targetId, $UPLOADS_DIR) {
        if (!is_array($list)) $list = [];
        $next = [];
        foreach ($list as $item) {
            if (($item['id'] ?? '') === $targetId) {
                if (!empty($item['attachmentFile'])) {
                    $f = $UPLOADS_DIR . '/' . basename((string)$item['attachmentFile']);
                    if (file_exists($f)) @unlink($f);
                }
                continue;
            }
            $next[] = $item;
        }
        return ['data' => $next, 'result' => true];
    });
    if (!$tx['ok']) {
        sendJson(500, ['error' => 'Could not update inquiries store']);
    }
    sendJson(200, ['ok' => true]);
}

if (($pathname === '/api/inquiries/clear' && $method === 'POST') || ($pathname === '/api/inquiries' && $method === 'DELETE')) {
    if (!$session) sendJson(401, ['error' => 'Admin authentication required']);
    withLockedJsonFile($INQUIRIES_FILE, [], function ($list) use ($UPLOADS_DIR) {
        if (is_array($list)) {
            foreach ($list as $item) {
                if (!empty($item['attachmentFile'])) {
                    $f = $UPLOADS_DIR . '/' . basename((string)$item['attachmentFile']);
                    if (file_exists($f)) @unlink($f);
                }
            }
        }
        return ['data' => [], 'result' => true];
    });
    sendJson(200, ['ok' => true]);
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

sendJson(404, ['error' => 'API route not found']);

