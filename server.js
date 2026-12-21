/**
 * NAFQ Industries — Full-Stack MVC Server (MySQL Backend)
 * Uses Node.js built-in http/crypto/fs + mysql2/promise (zero SQLite dependencies).
 *
 * Serves:
 *   - Public Customer Website: http://localhost:8000/customer/ (plus clean /customer/<slug> SEO routes)
 *   - Authenticated Admin Panel: http://localhost:8000/NAFQADMIN/
 *   - Persistent MySQL API: /api/site, /api/inquiries, /api/auth/*, /api/attachments/*
 */
'use strict';

var http = require('node:http');
var fs = require('node:fs');
var path = require('node:path');
var crypto = require('node:crypto');
var url = require('node:url');
var mysql = require('mysql2/promise');

var ROOT = __dirname;

(function loadDotEnv() {
  var envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  try {
    var raw = fs.readFileSync(envPath, 'utf8');
    raw.split(/\r?\n/).forEach(function (line) {
      var trimmed = line.trim();
      if (!trimmed || trimmed.charAt(0) === '#') return;
      var eqIdx = trimmed.indexOf('=');
      if (eqIdx <= 0) return;
      var key = trimmed.slice(0, eqIdx).trim();
      var val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (process.env[key] === undefined) {
        process.env[key] = val;
      }
    });
  } catch (e) {}
})();

var PORT = Number(process.env.PORT || 8000);
var HOST = process.env.HOST || '0.0.0.0';

var DATA_DIR = path.join(ROOT, 'data');
var UPLOADS_DIR = path.join(ROOT, 'uploads', 'techpacks');
var MEDIA_DIR = path.join(ROOT, 'uploads', 'media');
var SECRET_PATH = path.join(DATA_DIR, '.session_secret');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(MEDIA_DIR, { recursive: true });

var SESSION_SECRET = (function loadOrCreateSecret() {
  if (process.env.NAFQ_SESSION_SECRET) return process.env.NAFQ_SESSION_SECRET;
  try {
    if (fs.existsSync(SECRET_PATH)) {
      var saved = fs.readFileSync(SECRET_PATH, 'utf8').trim();
      if (saved) return saved;
    }
  } catch (e) {}
  var secret = crypto.randomBytes(32).toString('hex');
  try {
    fs.writeFileSync(SECRET_PATH, secret, { mode: 0o600 });
  } catch (e) {}
  return secret;
})();

var MYSQL_HOST = process.env.MYSQL_HOST || '127.0.0.1';
var MYSQL_PORT = Number(process.env.MYSQL_PORT || 3306);
var MYSQL_DATABASE = process.env.MYSQL_DATABASE || 'nafq_industries';
var MYSQL_USER = process.env.MYSQL_USER || 'root';
var MYSQL_PASSWORD = process.env.MYSQL_PASSWORD !== undefined ? process.env.MYSQL_PASSWORD : '';
var MYSQL_SSL = String(process.env.MYSQL_SSL || '').toLowerCase() === 'true';

var pool = null;

function createPoolConfig(includeDatabase) {
  if (process.env.MYSQL_URL) {
    return {
      uri: process.env.MYSQL_URL,
      waitForConnections: true,
      connectionLimit: 10,
      charset: 'utf8mb4',
      dateStrings: true
    };
  }
  var cfg = {
    host: MYSQL_HOST,
    port: MYSQL_PORT,
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    waitForConnections: true,
    connectionLimit: 10,
    charset: 'utf8mb4',
    dateStrings: true
  };
  if (includeDatabase) cfg.database = MYSQL_DATABASE;
  if (MYSQL_SSL) {
    cfg.ssl = { rejectUnauthorized: false };
  }
  return cfg;
}

function hashPassword(password) {
  var iterations = 120000;
  var salt = crypto.randomBytes(16).toString('hex');
  var derived = crypto.pbkdf2Sync(String(password), salt, iterations, 64, 'sha512').toString('hex');
  return 'pbkdf2_sha512$' + iterations + '$' + salt + '$' + derived;
}

function verifyPassword(password, storedHash, legacySalt) {
  var hashStr = String(storedHash || '');
  if (hashStr.indexOf('pbkdf2_sha512$') === 0) {
    var parts = hashStr.split('$');
    if (parts.length !== 4) return false;
    var iter = Number(parts[1]) || 120000;
    var salt = parts[2];
    var expected = parts[3];
    var candidate = crypto.pbkdf2Sync(String(password), salt, iter, 64, 'sha512').toString('hex');
    if (candidate.length !== expected.length) return false;
    return crypto.timingSafeEqual(Buffer.from(candidate), Buffer.from(expected));
  }
  if (legacySalt) {
    var scryptHex = crypto.scryptSync(String(password), String(legacySalt), 64).toString('hex');
    if (scryptHex.length !== hashStr.length) return false;
    return crypto.timingSafeEqual(Buffer.from(scryptHex), Buffer.from(hashStr));
  }
  return false;
}

function toMysqlDateTime(isoOrDate) {
  var d = isoOrDate ? new Date(isoOrDate) : new Date();
  if (Number.isNaN(d.getTime())) d = new Date();
  return d.toISOString().slice(0, 23).replace('T', ' ');
}

function fromMysqlDateTime(dt) {
  if (!dt) return new Date().toISOString();
  var str = String(dt);
  if (str.indexOf('T') !== -1) return str;
  return str.replace(' ', 'T') + 'Z';
}

async function initDatabase() {
  if (!process.env.MYSQL_URL && /^[a-zA-Z0-9_]+$/.test(MYSQL_DATABASE)) {
    try {
      var bootstrapConn = await mysql.createConnection(createPoolConfig(false));
      await bootstrapConn.query(
        'CREATE DATABASE IF NOT EXISTS `' + MYSQL_DATABASE + '` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
      );
      await bootstrapConn.end();
    } catch (e) {
      // Shared MySQL users often lack CREATE DATABASE privileges when DB already exists
    }
  }

  pool = process.env.MYSQL_URL
    ? mysql.createPool(process.env.MYSQL_URL)
    : mysql.createPool(createPoolConfig(true));

  await pool.query(
    'CREATE TABLE IF NOT EXISTS `site_config` (' +
      '  `id` TINYINT UNSIGNED NOT NULL PRIMARY KEY,' +
      '  `data` LONGTEXT NOT NULL,' +
      '  `updated_at` DATETIME(3) NOT NULL' +
      ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
  );
  await pool.query(
    'CREATE TABLE IF NOT EXISTS `inquiries` (' +
      '  `id` VARCHAR(64) NOT NULL PRIMARY KEY,' +
      '  `name` VARCHAR(191) NOT NULL,' +
      '  `company` VARCHAR(191) NOT NULL DEFAULT "",' +
      '  `email` VARCHAR(191) NOT NULL,' +
      '  `phone` VARCHAR(64) NOT NULL DEFAULT "",' +
      '  `country` VARCHAR(120) NOT NULL DEFAULT "",' +
      '  `product` VARCHAR(255) NOT NULL DEFAULT "",' +
      '  `quantity` VARCHAR(120) NOT NULL DEFAULT "",' +
      '  `message` TEXT NULL,' +
      '  `attachment_name` VARCHAR(255) NOT NULL DEFAULT "",' +
      '  `attachment_file` VARCHAR(255) NOT NULL DEFAULT "",' +
      '  `created_at` DATETIME(3) NOT NULL,' +
      '  `date_label` VARCHAR(64) NOT NULL DEFAULT "",' +
      '  KEY `idx_inquiries_created_at` (`created_at`)' +
      ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
  );
  await pool.query(
    'CREATE TABLE IF NOT EXISTS `admin_auth` (' +
      '  `id` TINYINT UNSIGNED NOT NULL PRIMARY KEY,' +
      '  `username` VARCHAR(100) NOT NULL,' +
      '  `password_hash` VARCHAR(255) NOT NULL,' +
      '  `salt` VARCHAR(64) NULL DEFAULT NULL,' +
      '  `must_change_password` TINYINT(1) NOT NULL DEFAULT 1,' +
      '  `updated_at` DATETIME(3) NOT NULL' +
      ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
  );
  await pool.query(
    'CREATE TABLE IF NOT EXISTS `login_attempts` (' +
      '  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,' +
      '  `ip` VARCHAR(64) NOT NULL,' +
      '  `attempted_at` INT UNSIGNED NOT NULL,' +
      '  KEY `idx_login_attempts_ip_time` (`ip`, `attempted_at`)' +
      ') ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
  );

  var authRows = await pool.query('SELECT id FROM admin_auth WHERE id = 1');
  if (!authRows[0].length) {
    var username = String(process.env.NAFQ_ADMIN_USER || 'admin').trim() || 'admin';
    var envPass = process.env.NAFQ_ADMIN_PASSWORD;
    var initialPassword = envPass ? String(envPass) : 'nafq-admin-2026';
    var encodedHash = hashPassword(initialPassword);
    await pool.execute(
      'INSERT INTO admin_auth (id, username, password_hash, salt, must_change_password, updated_at) VALUES (1, ?, ?, NULL, ?, ?)',
      [username, encodedHash, envPass ? 0 : 1, toMysqlDateTime()]
    );
  }
}

var MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.zip': 'application/zip'
};

var ALLOWED_UPLOAD_EXT = {
  '.pdf': true,
  '.png': true,
  '.jpg': true,
  '.jpeg': true,
  '.webp': true,
  '.svg': true,
  '.ai': true,
  '.eps': true,
  '.zip': true
};

var COOKIE_NAME = 'nafq_admin_session';
var SESSION_TTL_MS = 12 * 60 * 60 * 1000;
var MAX_LOGIN_ATTEMPTS = 5;
var LOGIN_WINDOW_SEC = 15 * 60;

function getClientIp(req) {
  return String((req.socket && req.socket.remoteAddress) || 'unknown').slice(0, 64);
}

async function isLoginRateLimited(ip) {
  var cutoff = Math.floor(Date.now() / 1000) - LOGIN_WINDOW_SEC;
  await pool.execute('DELETE FROM login_attempts WHERE attempted_at < ?', [cutoff]);
  var res = await pool.execute(
    'SELECT COUNT(*) AS cnt FROM login_attempts WHERE ip = ? AND attempted_at >= ?',
    [ip, cutoff]
  );
  return Number(res[0][0].cnt || 0) >= MAX_LOGIN_ATTEMPTS;
}

async function recordLoginFailure(ip) {
  var nowSec = Math.floor(Date.now() / 1000);
  await pool.execute('INSERT INTO login_attempts (ip, attempted_at) VALUES (?, ?)', [ip, nowSec]);
}

async function clearLoginFailures(ip) {
  await pool.execute('DELETE FROM login_attempts WHERE ip = ?', [ip]);
}

function buildCookieAttrs(req, maxAge) {
  var isHttps = req.headers['x-forwarded-proto'] === 'https' || Boolean(req.socket && req.socket.encrypted);
  return '; HttpOnly; Path=/; SameSite=Lax; Max-Age=' + maxAge + (isHttps ? '; Secure' : '');
}

function base64UrlEncode(str) {
  return Buffer.from(str, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function base64UrlDecode(str) {
  var pad = 4 - (str.length % 4 || 4);
  var norm = str.replace(/-/g, '+').replace(/_/g, '/') + (pad < 4 ? '='.repeat(pad) : '');
  return Buffer.from(norm, 'base64').toString('utf8');
}

function signSession(username) {
  var payload = base64UrlEncode(
    JSON.stringify({
      u: username,
      exp: Date.now() + SESSION_TTL_MS
    })
  );
  var sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return payload + '.' + sig;
}

function verifySession(cookieHeader) {
  if (!cookieHeader) return null;
  var cookies = cookieHeader.split(';');
  var token = '';
  for (var i = 0; i < cookies.length; i++) {
    var parts = cookies[i].trim().split('=');
    if (parts[0] === COOKIE_NAME) {
      token = parts.slice(1).join('=');
      break;
    }
  }
  if (!token || token.indexOf('.') === -1) return null;
  var split = token.split('.');
  var payload = split[0];
  var sig = split[1];
  var expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (sig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return null;
  try {
    var data = JSON.parse(base64UrlDecode(payload));
    if (!data || !data.u || !data.exp || Date.now() > data.exp) return null;
    return data;
  } catch (e) {
    return null;
  }
}

function sendJson(res, statusCode, payload, extraHeaders) {
  var headers = Object.assign(
    {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    },
    extraHeaders || {}
  );
  res.writeHead(statusCode, headers);
  res.end(JSON.stringify(payload));
}

function readJsonBody(req, maxBytes) {
  return new Promise(function (resolve, reject) {
    var limit = maxBytes || 8 * 1024 * 1024;
    var chunks = [];
    var size = 0;
    req.on('data', function (chunk) {
      size += chunk.length;
      if (size > limit) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', function () {
      try {
        var raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function escapeHtmlAttr(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function getStoredSite() {
  var res = await pool.query('SELECT data FROM site_config WHERE id = 1');
  var row = res[0][0];
  if (!row) return null;
  try {
    return JSON.parse(row.data);
  } catch (e) {
    return null;
  }
}

var FALLBACK_CATEGORY_SLUGS = {
  'leather-jackets': 'cat-jackets',
  'leather-bags': 'cat-bags',
  'leather-wallets': 'cat-wallets',
  'leather-belts': 'cat-belts',
  'leather-gloves': 'cat-gloves',
  'leather-vests': 'cat-vests',
  'leather-trousers': 'cat-trousers',
  'leather-skirts-and-dresses': 'cat-skirts',
  'leather-skirts-dresses': 'cat-skirts',
  'leather-accessories': 'cat-acc',
  'leather-small-goods': 'cat-slg'
};

function findCategoryBySlug(site, slug) {
  var target = slugify(slug);
  if (!site || !Array.isArray(site.categories)) {
    var fallbackId = FALLBACK_CATEGORY_SLUGS[target];
    return fallbackId ? { id: fallbackId, name: target.replace(/-/g, ' '), desc: '' } : null;
  }
  for (var i = 0; i < site.categories.length; i++) {
    var c = site.categories[i];
    if (c.active === false) continue;
    if (c.id === slug || c.id === 'cat-' + target || slugify(c.name) === target) {
      return c;
    }
  }
  return null;
}

function notifyWebhook(site, inquiry) {
  var webhookUrl =
    process.env.NAFQ_INQUIRY_WEBHOOK ||
    (site && site.contact && site.contact.webhookUrl ? String(site.contact.webhookUrl).trim() : '');
  if (!webhookUrl || !/^https?:\/\//i.test(webhookUrl)) return;
  try {
    fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'nafq_b2b_inquiry',
        inquiry: inquiry
      })
    }).catch(function () {});
  } catch (e) {}
}

async function handleApi(req, res, parsedUrl) {
  var pathname = parsedUrl.pathname;
  var method = (req.method || 'GET').toUpperCase();
  var session = verifySession(req.headers.cookie);

  try {
    if (pathname === '/api/health' && method === 'GET') {
      await pool.query('SELECT 1');
      return sendJson(res, 200, { ok: true, runtime: 'node-mysql', database: 'mysql', persistent: true, localOnly: false });
    }

    // --- Auth Endpoints ---
    if (pathname === '/api/auth/me' && method === 'GET') {
      if (!session) {
        return sendJson(res, 200, { authenticated: false, runtime: 'node-mysql', database: 'mysql', persistent: true, localOnly: false });
      }
      var meRows = await pool.query('SELECT username, must_change_password FROM admin_auth WHERE id = 1');
      var authRow = meRows[0][0];
      return sendJson(res, 200, {
        authenticated: true,
        username: authRow ? authRow.username : session.u,
        mustChangePassword: authRow ? Boolean(authRow.must_change_password) : false,
        runtime: 'node-mysql',
        database: 'mysql',
        persistent: true,
        localOnly: false
      });
    }

    if (pathname === '/api/auth/login' && method === 'POST') {
      var clientIp = getClientIp(req);
      if (await isLoginRateLimited(clientIp)) {
        return sendJson(res, 429, { error: 'Too many failed login attempts. Please wait 15 minutes and try again.' });
      }
      var body = await readJsonBody(req, 16 * 1024);
      var username = String(body.username || '').trim();
      var password = String(body.password || '');
      var loginRows = await pool.query('SELECT * FROM admin_auth WHERE id = 1');
      var authRow = loginRows[0][0];
      if (!authRow) return sendJson(res, 500, { error: 'Auth not configured' });

      var userMatch = username === authRow.username;
      var passMatch = verifyPassword(password, authRow.password_hash, authRow.salt);

      if (!userMatch || !passMatch) {
        await recordLoginFailure(clientIp);
        return sendJson(res, 401, { error: 'Invalid username or password' });
      }

      await clearLoginFailures(clientIp);
      var token = signSession(authRow.username);
      var cookie = COOKIE_NAME + '=' + token + buildCookieAttrs(req, 43200);
      return sendJson(
        res,
        200,
        {
          ok: true,
          username: authRow.username,
          mustChangePassword: Boolean(authRow.must_change_password),
          runtime: 'node-mysql',
          database: 'mysql',
          persistent: true,
          localOnly: false
        },
        { 'Set-Cookie': cookie }
      );
    }

    if (pathname === '/api/auth/logout' && method === 'POST') {
      var clearCookie = COOKIE_NAME + '=' + buildCookieAttrs(req, 0);
      return sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearCookie });
    }

    if (pathname === '/api/auth/password' && method === 'POST') {
      if (!session) return sendJson(res, 401, { error: 'Authentication required' });
      var pwBody = await readJsonBody(req, 16 * 1024);
      var currentPassword = String(pwBody.currentPassword || '');
      var newPassword = String(pwBody.newPassword || '');
      var newUsername = String(pwBody.newUsername || '').trim();
      if (newPassword.length < 8) {
        return sendJson(res, 400, { error: 'New password must be at least 8 characters' });
      }
      var curRows = await pool.query('SELECT * FROM admin_auth WHERE id = 1');
      var curAuth = curRows[0][0];
      if (!curAuth || !verifyPassword(currentPassword, curAuth.password_hash, curAuth.salt)) {
        return sendJson(res, 401, { error: 'Current password is incorrect' });
      }
      var nextHash = hashPassword(newPassword);
      var finalUser = newUsername || curAuth.username;
      await pool.execute(
        'UPDATE admin_auth SET username = ?, password_hash = ?, salt = NULL, must_change_password = 0, updated_at = ? WHERE id = 1',
        [finalUser, nextHash, toMysqlDateTime()]
      );

      var nextToken = signSession(finalUser);
      var nextCookie = COOKIE_NAME + '=' + nextToken + buildCookieAttrs(req, 43200);
      return sendJson(res, 200, { ok: true, username: finalUser }, { 'Set-Cookie': nextCookie });
    }

    // --- Site Config Endpoints ---
    if (pathname === '/api/site' && method === 'GET') {
      var stored = await getStoredSite();
      return sendJson(res, 200, {
        ok: true,
        initialized: Boolean(stored),
        localOnly: false,
        persistent: true,
        database: 'mysql',
        data: stored
      });
    }

    if (pathname === '/api/site' && (method === 'PUT' || method === 'POST')) {
      if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
      var siteBody = await readJsonBody(req, 12 * 1024 * 1024);
      var siteObj = siteBody && siteBody.data ? siteBody.data : siteBody;
      if (!siteObj || typeof siteObj !== 'object') {
        return sendJson(res, 400, { error: 'Invalid site payload' });
      }
      var nowIso = new Date().toISOString();
      await pool.execute(
        'INSERT INTO site_config (id, data, updated_at) VALUES (1, ?, ?) ' +
          'ON DUPLICATE KEY UPDATE data = VALUES(data), updated_at = VALUES(updated_at)',
        [JSON.stringify(siteObj), toMysqlDateTime(nowIso)]
      );
      return sendJson(res, 200, { ok: true, localOnly: false, persistent: true, database: 'mysql', updatedAt: nowIso });
    }

    if ((pathname === '/api/site' && method === 'DELETE') || (pathname === '/api/site/reset' && method === 'POST')) {
      if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
      await pool.execute('DELETE FROM site_config WHERE id = 1');
      return sendJson(res, 200, { ok: true, localOnly: false, persistent: true });
    }

    if (pathname === '/api/media' && method === 'POST') {
      if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
      var mBody = await readJsonBody(req, 8 * 1024 * 1024);
      var rawMediaUrl = String((mBody && mBody.dataUrl) || '');
      var mediaComma = rawMediaUrl.indexOf(',');
      if (rawMediaUrl.indexOf('data:image/') !== 0 || mediaComma === -1) {
        return sendJson(res, 400, { error: 'Invalid image payload' });
      }
      var mediaMeta = rawMediaUrl.slice(0, mediaComma).toLowerCase();
      var mediaExt = mediaMeta.indexOf('image/webp') !== -1 ? '.webp' : mediaMeta.indexOf('image/png') !== -1 ? '.png' : '.jpg';
      var mediaBuf = Buffer.from(rawMediaUrl.slice(mediaComma + 1), 'base64');
      if (mediaBuf.length > 5 * 1024 * 1024) {
        return sendJson(res, 400, { error: 'Image exceeds 5 MB limit' });
      }
      var mediaFileName = 'img-' + Date.now() + '-' + crypto.randomBytes(4).toString('hex') + mediaExt;
      fs.writeFileSync(path.join(MEDIA_DIR, mediaFileName), mediaBuf);
      return sendJson(res, 201, { ok: true, localOnly: false, url: '/api/media/' + mediaFileName });
    }

    if (pathname.indexOf('/api/media/') === 0 && method === 'GET') {
      var mFile = path.basename(decodeURIComponent(pathname.slice('/api/media/'.length)));
      var mPath = path.join(MEDIA_DIR, mFile);
      if (!mFile || !mPath.startsWith(MEDIA_DIR + path.sep) || !fs.existsSync(mPath)) {
        res.writeHead(404);
        res.end('Media not found');
        return;
      }
      var mExt = path.extname(mPath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[mExt] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=86400'
      });
      fs.createReadStream(mPath).pipe(res);
      return;
    }

    // --- Inquiries Endpoints ---
    if (pathname === '/api/inquiries' && method === 'POST') {
      var inqBody = await readJsonBody(req, 8 * 1024 * 1024);
      var name = String(inqBody.name || '').trim();
      var email = String(inqBody.email || '').trim();
      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return sendJson(res, 400, { error: 'Valid name and business email are required' });
      }

      var attachmentName = '';
      var attachmentFile = '';
      if (inqBody.attachment && inqBody.attachment.dataUrl && inqBody.attachment.name) {
        var origName = path.basename(String(inqBody.attachment.name)).replace(/[^a-zA-Z0-9._-]/g, '_');
        var ext = path.extname(origName).toLowerCase();
        if (!ALLOWED_UPLOAD_EXT[ext]) {
          return sendJson(res, 400, { error: 'Unsupported attachment file type' });
        }
        var rawUrl = String(inqBody.attachment.dataUrl);
        var commaIdx = rawUrl.indexOf(',');
        if (commaIdx === -1) {
          return sendJson(res, 400, { error: 'Invalid attachment payload' });
        }
        var buf = Buffer.from(rawUrl.slice(commaIdx + 1), 'base64');
        if (buf.length > 5 * 1024 * 1024) {
          return sendJson(res, 400, { error: 'Attachment exceeds 5 MB limit' });
        }
        attachmentFile = 'tp-' + Date.now() + '-' + crypto.randomBytes(4).toString('hex') + ext;
        attachmentName = origName;
        fs.writeFileSync(path.join(UPLOADS_DIR, attachmentFile), buf);
      }

      var id = 'inq-' + Date.now() + '-' + crypto.randomBytes(3).toString('hex');
      var createdAt = new Date().toISOString();
      var dateLabel = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      var record = {
        id: id,
        name: name,
        company: String(inqBody.company || '').trim(),
        email: email,
        phone: String(inqBody.phone || '').trim(),
        country: String(inqBody.country || '').trim(),
        product: String(inqBody.product || '').trim(),
        quantity: String(inqBody.quantity || '').trim(),
        message: String(inqBody.message || '').trim(),
        attachmentName: attachmentName,
        attachmentFile: attachmentFile,
        createdAt: createdAt,
        dateLabel: dateLabel
      };

      await pool.execute(
        'INSERT INTO inquiries (id, name, company, email, phone, country, product, quantity, message, attachment_name, attachment_file, created_at, date_label) ' +
          'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          record.id,
          record.name,
          record.company,
          record.email,
          record.phone,
          record.country,
          record.product,
          record.quantity,
          record.message,
          record.attachmentName,
          record.attachmentFile,
          toMysqlDateTime(record.createdAt),
          record.dateLabel
        ]
      );

      var siteForWebhook = await getStoredSite().catch(function () {
        return null;
      });
      notifyWebhook(siteForWebhook, record);
      return sendJson(res, 201, { ok: true, localOnly: false, persistent: true, inquiry: record });
    }

    if (pathname === '/api/inquiries' && method === 'GET') {
      if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
      var qLimit = parsedUrl.query && parsedUrl.query.limit ? Math.max(1, Math.min(200, Number(parsedUrl.query.limit) || 50)) : 0;
      var qOffset = parsedUrl.query && parsedUrl.query.offset ? Math.max(0, Number(parsedUrl.query.offset) || 0) : 0;
      var cntRes = await pool.query('SELECT COUNT(*) AS cnt FROM inquiries');
      var totalCount = Number(cntRes[0][0].cnt || 0);
      var rowsRes = qLimit > 0
        ? await pool.query('SELECT * FROM inquiries ORDER BY created_at DESC LIMIT ' + Number(qLimit) + ' OFFSET ' + Number(qOffset))
        : await pool.query('SELECT * FROM inquiries ORDER BY created_at DESC');
      var mapped = rowsRes[0].map(function (r) {
        return {
          id: r.id,
          name: r.name,
          company: r.company || '',
          email: r.email,
          phone: r.phone || '',
          country: r.country || '',
          product: r.product || '',
          quantity: r.quantity || '',
          message: r.message || '',
          attachmentName: r.attachment_name || '',
          attachmentFile: r.attachment_file || '',
          createdAt: fromMysqlDateTime(r.created_at),
          dateLabel: r.date_label
        };
      });
      return sendJson(res, 200, { ok: true, localOnly: false, persistent: true, total: totalCount, inquiries: mapped });
    }

    if (pathname === '/api/inquiries/delete' && method === 'POST') {
      if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
      var delBody = await readJsonBody(req, 16 * 1024);
      var targetId = String((delBody && delBody.id) || '');
      var existingRes = await pool.execute('SELECT attachment_file FROM inquiries WHERE id = ?', [targetId]);
      var existing = existingRes[0][0];
      if (existing && existing.attachment_file) {
        try {
          fs.unlinkSync(path.join(UPLOADS_DIR, path.basename(existing.attachment_file)));
        } catch (e) {}
      }
      await pool.execute('DELETE FROM inquiries WHERE id = ?', [targetId]);
      return sendJson(res, 200, { ok: true });
    }

    if (pathname.indexOf('/api/inquiries/') === 0 && method === 'DELETE') {
      if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
      var delId = decodeURIComponent(pathname.slice('/api/inquiries/'.length));
      var delExistingRes = await pool.execute('SELECT attachment_file FROM inquiries WHERE id = ?', [delId]);
      var delExisting = delExistingRes[0][0];
      if (delExisting && delExisting.attachment_file) {
        try {
          fs.unlinkSync(path.join(UPLOADS_DIR, path.basename(delExisting.attachment_file)));
        } catch (e) {}
      }
      await pool.execute('DELETE FROM inquiries WHERE id = ?', [delId]);
      return sendJson(res, 200, { ok: true });
    }

    if ((pathname === '/api/inquiries/clear' && method === 'POST') || (pathname === '/api/inquiries' && method === 'DELETE')) {
      if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
      var allFilesRes = await pool.query('SELECT attachment_file FROM inquiries WHERE attachment_file <> ""');
      allFilesRes[0].forEach(function (r) {
        try {
          fs.unlinkSync(path.join(UPLOADS_DIR, path.basename(r.attachment_file)));
        } catch (e) {}
      });
      await pool.execute('DELETE FROM inquiries');
      return sendJson(res, 200, { ok: true });
    }

    if (pathname.indexOf('/api/attachments/') === 0 && method === 'GET') {
      if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
      var fileName = path.basename(decodeURIComponent(pathname.slice('/api/attachments/'.length)));
      var filePath = path.join(UPLOADS_DIR, fileName);
      if (!filePath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Attachment not found');
        return;
      }
      var attExt = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[attExt] || 'application/octet-stream',
        'Content-Disposition': 'attachment; filename="' + fileName.replace(/"/g, '') + '"',
        'Content-Security-Policy': "default-src 'none'; sandbox",
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store'
      });
      fs.createReadStream(filePath).pipe(res);
      return;
    }

    return sendJson(res, 404, { error: 'API route not found' });
  } catch (err) {
    console.error('API Error:', err && err.message ? err.message : err);
    return sendJson(res, 500, { error: (err && err.message) || 'MySQL database error' });
  }
}

async function serveCategoryCleanUrl(req, res, slug) {
  fs.readFile(path.join(ROOT, 'customer', 'category.html'), 'utf8', async function (err, html) {
    if (err) {
      res.writeHead(500);
      res.end('Internal Server Error');
      return;
    }
    try {
      var site = await getStoredSite();
      var cat = findCategoryBySlug(site, slug);
      if (cat) {
        var companyName = (site && site.company && site.company.name) || 'NAFQ Industries';
        var title = cat.name + ' | ' + companyName;
        var desc = cat.desc || (site && site.seo && site.seo.description) || '';
        var rawHost = String(req.headers.host || '');
        var safeHost = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost) ? rawHost : 'localhost:' + PORT;
        var proto = req.headers['x-forwarded-proto'] === 'https' ? 'https://' : 'http://';
        var origin = process.env.PUBLIC_ORIGIN ? String(process.env.PUBLIC_ORIGIN).replace(/\/+$/, '') : proto + safeHost;
        var canonical = origin + '/customer/' + slugify(cat.name);
        html = html
          .replace(/<title id="metaTitle">[\s\S]*?<\/title>/, '<title id="metaTitle">' + escapeHtmlAttr(title) + '</title>')
          .replace(/(<meta name="description" id="metaDesc" content=")[^"]*(")/, '$1' + escapeHtmlAttr(desc) + '$2')
          .replace(/(<link rel="canonical" id="canonicalLink" href=")[^"]*(")/, '$1' + escapeHtmlAttr(canonical) + '$2')
          .replace('</body>', '<script>window.__NAFQ_INITIAL_CATEGORY_ID=' + JSON.stringify(cat.id) + ';</script>\n</body>');
      }
    } catch (e) {}
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache'
    });
    res.end(html);
  });
}

function handleStatic(req, res, parsedUrl) {
  var pathname = decodeURIComponent(parsedUrl.pathname || '/');

  // Block sensitive paths & deprecated /admin route
  if (
    pathname === '/admin' ||
    pathname.indexOf('/admin/') === 0 ||
    pathname === '/data' ||
    pathname.indexOf('/data/') === 0 ||
    pathname === '/uploads' ||
    pathname.indexOf('/uploads/') === 0 ||
    pathname === '/database' ||
    pathname.indexOf('/database/') === 0 ||
    pathname === '/node_modules' ||
    pathname.indexOf('/node_modules/') === 0 ||
    pathname === '/server.js' ||
    pathname === '/package.json' ||
    pathname === '/package-lock.json' ||
    pathname === '/.env' ||
    pathname.indexOf('/.env.') === 0 ||
    pathname === '/api/index.php' ||
    pathname === '/.htaccess' ||
    pathname === '/hostinger' ||
    pathname.indexOf('/hostinger/') === 0 ||
    pathname === '/scripts' ||
    pathname.indexOf('/scripts/') === 0
  ) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  // Support both /NAFQADMIN and /nafqadmin cleanly
  if (pathname === '/NAFQADMIN' || pathname === '/nafqadmin' || pathname === '/nafqadmin/') {
    res.writeHead(302, { Location: '/NAFQADMIN/' });
    res.end();
    return;
  }

  // Clean SEO Category URLs: /customer/leather-jackets etc.
  if (pathname.indexOf('/customer/') === 0 && pathname.indexOf('.', pathname.indexOf('/customer/')) === -1 && pathname !== '/customer/') {
    var maybeSlug = pathname.slice('/customer/'.length).replace(/\/+$/, '');
    if (maybeSlug && maybeSlug.indexOf('/') === -1) {
      if (pathname.endsWith('/')) {
        res.writeHead(301, { Location: '/customer/' + maybeSlug });
        res.end();
        return;
      }
      return serveCategoryCleanUrl(req, res, maybeSlug);
    }
  }

  var relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  if (relPath.endsWith('/')) relPath += 'index.html';

  var absPath = path.resolve(ROOT, relPath);
  if (absPath !== ROOT && !absPath.startsWith(ROOT + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(absPath, function (err, stat) {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    if (stat.isDirectory()) {
      res.writeHead(302, { Location: pathname.replace(/\/+$/, '') + '/' });
      res.end();
      return;
    }

    var ext = path.extname(absPath).toLowerCase();
    var isAdmin = pathname.indexOf('/NAFQADMIN/') === 0;
    var isImage = pathname.indexOf('/assets/images/') === 0;
    var headers = {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': isAdmin ? 'no-store' : isImage ? 'public, max-age=86400' : 'no-cache'
    };
    if (isAdmin) {
      headers['X-Robots-Tag'] = 'noindex, nofollow';
      headers['X-Frame-Options'] = 'SAMEORIGIN';
    }
    res.writeHead(200, headers);
    fs.createReadStream(absPath).pipe(res);
  });
}

var server = http.createServer(function (req, res) {
  var parsedUrl = url.parse(req.url || '/', true);
  if (parsedUrl.pathname && parsedUrl.pathname.indexOf('/api/') === 0) {
    return handleApi(req, res, parsedUrl);
  }
  return handleStatic(req, res, parsedUrl);
});

initDatabase()
  .then(function () {
    server.listen(PORT, HOST, function () {
      console.log('NAFQ Industries MVC server (MySQL) running:');
      console.log('  Customer Website : http://localhost:' + PORT + '/customer/');
      console.log('  Admin Panel      : http://localhost:' + PORT + '/NAFQADMIN/');
      console.log('  MySQL Target     : ' + MYSQL_USER + '@' + MYSQL_HOST + ':' + MYSQL_PORT + '/' + MYSQL_DATABASE);
    });
  })
  .catch(function (err) {
    console.error('Failed to connect to MySQL:', err && err.message ? err.message : err);
    console.error('Check MYSQL_HOST, MYSQL_PORT, MYSQL_DATABASE, MYSQL_USER, MYSQL_PASSWORD in .env or environment.');
    process.exit(1);
  });
