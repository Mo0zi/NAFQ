<?php
/**
 * NAFQ Industries — Local PHP Built-in Server Router
 * Usage: php -S 127.0.0.1:8000 router.php
 * (On Hostinger Apache/LiteSpeed, .htaccess handles these routes automatically.)
 */
declare(strict_types=1);

$uriPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$decoded = rawurldecode($uriPath);

// Block sensitive directories & config files
if (
    preg_match('#^/(data|uploads|database|\.git|scripts)(/|$)#', $decoded) ||
    preg_match('#^/(router\.php|\.htaccess|\.gitignore|api/db\.config(\.example)?\.php)$#', $decoded) ||
    preg_match('#^/admin(/|$)#', $decoded)
) {
    http_response_code(404);
    echo 'Not Found';
    return true;
}

// Route /api/* to PHP MySQL API
if (strpos($decoded, '/api/') === 0) {
    require __DIR__ . '/api/index.php';
    return true;
}

// Support both /nafqadmin and /NAFQADMIN cleanly
if (preg_match('#^/(nafqadmin|NAFQADMIN)/?$#', $decoded)) {
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Robots-Tag: noindex, nofollow');
    readfile(__DIR__ . '/nafqadmin/index.html');
    return true;
}

// Clean SEO Category URLs: /customer/<slug>
$categorySlugMap = [
    '/customer/leather-jackets' => 'cat-jackets',
    '/customer/leather-bags' => 'cat-bags',
    '/customer/leather-wallets' => 'cat-wallets',
    '/customer/leather-belts' => 'cat-belts',
    '/customer/leather-gloves' => 'cat-gloves',
    '/customer/leather-vests' => 'cat-vests',
    '/customer/leather-trousers' => 'cat-trousers',
    '/customer/leather-skirts-dresses' => 'cat-skirts',
    '/customer/leather-accessories' => 'cat-acc',
    '/customer/leather-small-goods' => 'cat-slg',
];
$trimmed = rtrim($decoded, '/');
if (isset($categorySlugMap[$trimmed])) {
    $_GET['id'] = $categorySlugMap[$trimmed];
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: no-cache, must-revalidate');
    readfile(__DIR__ . '/customer/category.html');
    return true;
}

// Serve static files cleanly
$target = __DIR__ . ($decoded === '/' ? '/index.html' : $decoded);
if (is_dir($target)) {
    $target = rtrim($target, '/') . '/index.html';
}
if (is_file($target)) {
    return false;
}

http_response_code(404);
echo 'Not Found';
return true;
