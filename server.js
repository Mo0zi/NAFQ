/**
 * NAFQ Industries — Full-Stack MVC Server (Zero External Dependencies)
 * Requires Node.js 22+ (built-in node:http, node:sqlite, node:crypto).
 *
 * Serves:
 *   - Public Customer Website: http://localhost:8000/customer/ (plus clean /customer/<slug> SEO routes)
 *   - Authenticated Admin Panel: http://localhost:8000/NAFQADMIN/
 *   - Persistent SQLite API: /api/site, /api/inquiries, /api/auth/*, /api/attachments/*
 */
'use strict';

var http = require('node:http');
var fs = require('node:fs');
var path = require('node:path');
var crypto = require('node:crypto');
var url = require('node:url');
var { DatabaseSync } = require('node:sqlite');

var ROOT = __dirname;
var PORT = Number(process.env.PORT || 8000);
var HOST = process.env.HOST || '0.0.0.0';

var DATA_DIR = path.join(ROOT, 'data');
var UPLOADS_DIR = path.join(ROOT, 'uploads', 'techpacks');
var MEDIA_DIR = path.join(ROOT, 'uploads', 'media');
var DB_PATH = path.join(DATA_DIR, 'nafq.sqlite');
var SECRET_PATH = path.join(DATA_DIR, '.session_secret');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(MEDIA_DIR, { recursive: true });

var SESSION_SECRET = (function loadOrCreateSecret() {
  if (process.env.NAFQ_SESSION_SECRET) return process.env.NAFQ_SESSION_SECRET;
  try {
    if (fs.existsSync(SECRET_PATH)) {
      return fs.readFileSync(SECRET_PATH, 'utf8').trim();
    }
  } catch (e) {}
  var secret = crypto.randomBytes(32).toString('hex');
  try {
    fs.writeFileSync(SECRET_PATH, secret, { mode: 0o600 });
  } catch (e) {}
  return secret;
})();

var db = new DatabaseSync(DB_PATH);
db.exec(
  'PRAGMA journal_mode = WAL;' +
    'CREATE TABLE IF NOT EXISTS site_config (' +
    '  id INTEGER PRIMARY KEY CHECK(id = 1),' +
    '  data TEXT NOT NULL,' +
    '  updated_at TEXT NOT NULL' +
    ');' +
    'CREATE TABLE IF NOT EXISTS inquiries (' +
    '  id TEXT PRIMARY KEY,' +
    '  name TEXT NOT NULL,' +
    '  company TEXT,' +
    '  email TEXT NOT NULL,' +
    '  phone TEXT,' +
    '  country TEXT,' +
    '  product TEXT,' +
    '  quantity TEXT,' +
    '  message TEXT,' +
    '  attachment_name TEXT,' +
    '  attachment_file TEXT,' +
    '  created_at TEXT NOT NULL,' +
    '  date_label TEXT NOT NULL' +
    ');' +
    'CREATE TABLE IF NOT EXISTS admin_auth (' +
    '  id INTEGER PRIMARY KEY CHECK(id = 1),' +
    '  username TEXT NOT NULL,' +
    '  password_hash TEXT NOT NULL,' +
    '  salt TEXT NOT NULL,' +
    '  must_change_password INTEGER NOT NULL DEFAULT 1,' +
    '  updated_at TEXT NOT NULL' +
    ');'
);

function hashPassword(password, salt) {
  return crypto.scryptSync(String(password), String(salt), 64).toString('hex');
}

(function ensureAdminAccount() {
  var existing = db.prepare('SELECT id FROM admin_auth WHERE id = 1').get();
  if (existing) return;
  var username = String(process.env.NAFQ_ADMIN_USER || 'admin').trim() || 'admin';
  var envPass = process.env.NAFQ_ADMIN_PASSWORD;
  var initialPassword = envPass ? String(envPass) : 'nafq-admin-2026';
  var salt = crypto.randomBytes(16).toString('hex');
  var hash = hashPassword(initialPassword, salt);
  var now = new Date().toISOString();
  db.prepare(
    'INSERT INTO admin_auth (id, username, password_hash, salt, must_change_password, updated_at) VALUES (1, ?, ?, ?, ?, ?)'
  ).run(username, hash, salt, envPass ? 0 : 1, now);
})();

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
var LOGIN_WINDOW_MS = 15 * 60 * 1000;
var loginFailuresByIp = Object.create(null);

function getClientIp(req) {
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function isLoginRateLimited(ip) {
  var now = Date.now();
  var list = (loginFailuresByIp[ip] || []).filter(function (ts) {
    return now - ts < LOGIN_WINDOW_MS;
  });
  if (list.length) loginFailuresByIp[ip] = list;
  else delete loginFailuresByIp[ip];
  return list.length >= MAX_LOGIN_ATTEMPTS;
}

function recordLoginFailure(ip) {
  var now = Date.now();
  var list = (loginFailuresByIp[ip] || []).filter(function (ts) {
    return now - ts < LOGIN_WINDOW_MS;
  });
  list.push(now);
  loginFailuresByIp[ip] = list;
  if (Object.keys(loginFailuresByIp).length > 1000) {
    Object.keys(loginFailuresByIp).forEach(function (k) {
      var active = loginFailuresByIp[k].filter(function (ts) {
        return now - ts < LOGIN_WINDOW_MS;
      });
      if (!active.length) delete loginFailuresByIp[k];
    });
  }
}

function buildCookieAttrs(req, maxAge) {
  var isHttps = (req.headers['x-forwarded-proto'] === 'https') || Boolean(req.socket && req.socket.encrypted);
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

function getStoredSite() {
  var row = db.prepare('SELECT data FROM site_config WHERE id = 1').get();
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

function handleApi(req, res, parsedUrl) {
  var pathname = parsedUrl.pathname;
  var method = (req.method || 'GET').toUpperCase();
  var session = verifySession(req.headers.cookie);

  if (pathname === '/api/health' && method === 'GET') {
    return sendJson(res, 200, { ok: true, runtime: 'node', persistent: true, localOnly: false });
  }

  // --- Auth Endpoints ---
  if (pathname === '/api/auth/me' && method === 'GET') {
    if (!session) {
      return sendJson(res, 200, { authenticated: false, runtime: 'node', persistent: true, localOnly: false });
    }
    var authRow = db.prepare('SELECT username, must_change_password FROM admin_auth WHERE id = 1').get();
    return sendJson(res, 200, {
      authenticated: true,
      username: authRow ? authRow.username : session.u,
      mustChangePassword: authRow ? Boolean(authRow.must_change_password) : false,
      runtime: 'node',
      persistent: true,
      localOnly: false
    });
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    var clientIp = getClientIp(req);
    if (isLoginRateLimited(clientIp)) {
      return sendJson(res, 429, { error: 'Too many failed login attempts. Please wait 15 minutes and try again.' });
    }
    return readJsonBody(req, 16 * 1024)
      .then(function (body) {
        var username = String(body.username || '').trim();
        var password = String(body.password || '');
        var authRow = db.prepare('SELECT * FROM admin_auth WHERE id = 1').get();
        if (!authRow) return sendJson(res, 500, { error: 'Auth not configured' });

        var expectedHash = authRow.password_hash;
        var candidateHash = hashPassword(password, authRow.salt);
        var userMatch = username === authRow.username;
        var passMatch =
          candidateHash.length === expectedHash.length &&
          crypto.timingSafeEqual(Buffer.from(candidateHash), Buffer.from(expectedHash));

        if (!userMatch || !passMatch) {
          recordLoginFailure(clientIp);
          return sendJson(res, 401, { error: 'Invalid username or password' });
        }

        delete loginFailuresByIp[clientIp];
        var token = signSession(authRow.username);
        var cookie = COOKIE_NAME + '=' + token + buildCookieAttrs(req, 43200);
        return sendJson(
          res,
          200,
          {
            ok: true,
            username: authRow.username,
            mustChangePassword: Boolean(authRow.must_change_password),
            runtime: 'node',
            persistent: true,
            localOnly: false
          },
          { 'Set-Cookie': cookie }
        );
      })
      .catch(function (err) {
        return sendJson(res, 400, { error: err.message });
      });
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    var clearCookie = COOKIE_NAME + '=' + buildCookieAttrs(req, 0);
    return sendJson(res, 200, { ok: true }, { 'Set-Cookie': clearCookie });
  }

  if (pathname === '/api/auth/password' && method === 'POST') {
    if (!session) return sendJson(res, 401, { error: 'Authentication required' });
    return readJsonBody(req, 16 * 1024)
      .then(function (body) {
        var currentPassword = String(body.currentPassword || '');
        var newPassword = String(body.newPassword || '');
        var newUsername = String(body.newUsername || '').trim();
        if (newPassword.length < 8) {
          return sendJson(res, 400, { error: 'New password must be at least 8 characters' });
        }
        var authRow = db.prepare('SELECT * FROM admin_auth WHERE id = 1').get();
        var candidateHash = hashPassword(currentPassword, authRow.salt);
        if (!crypto.timingSafeEqual(Buffer.from(candidateHash), Buffer.from(authRow.password_hash))) {
          return sendJson(res, 401, { error: 'Current password is incorrect' });
        }
        var nextSalt = crypto.randomBytes(16).toString('hex');
        var nextHash = hashPassword(newPassword, nextSalt);
        var finalUser = newUsername || authRow.username;
        db.prepare(
          'UPDATE admin_auth SET username = ?, password_hash = ?, salt = ?, must_change_password = 0, updated_at = ? WHERE id = 1'
        ).run(finalUser, nextHash, nextSalt, new Date().toISOString());

        var token = signSession(finalUser);
        var cookie = COOKIE_NAME + '=' + token + buildCookieAttrs(req, 43200);
        return sendJson(res, 200, { ok: true, username: finalUser }, { 'Set-Cookie': cookie });
      })
      .catch(function (err) {
        return sendJson(res, 400, { error: err.message });
      });
  }

  // --- Site Config Endpoints ---
  if (pathname === '/api/site' && method === 'GET') {
    var stored = getStoredSite();
    return sendJson(res, 200, { ok: true, initialized: Boolean(stored), localOnly: false, persistent: true, data: stored });
  }

  if (pathname === '/api/site' && (method === 'PUT' || method === 'POST')) {
    if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
    return readJsonBody(req, 12 * 1024 * 1024)
      .then(function (body) {
        var siteObj = body && body.data ? body.data : body;
        if (!siteObj || typeof siteObj !== 'object') {
          return sendJson(res, 400, { error: 'Invalid site payload' });
        }
        var now = new Date().toISOString();
        db.prepare(
          'INSERT INTO site_config (id, data, updated_at) VALUES (1, ?, ?) ' +
            'ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at'
        ).run(JSON.stringify(siteObj), now);
        return sendJson(res, 200, { ok: true, localOnly: false, persistent: true, updatedAt: now });
      })
      .catch(function (err) {
        return sendJson(res, 400, { error: err.message });
      });
  }

  if ((pathname === '/api/site' && method === 'DELETE') || (pathname === '/api/site/reset' && method === 'POST')) {
    if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
    db.prepare('DELETE FROM site_config WHERE id = 1').run();
    return sendJson(res, 200, { ok: true });
  }

  if (pathname === '/api/media' && method === 'POST') {
    if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
    return readJsonBody(req, 8 * 1024 * 1024)
      .then(function (body) {
        var rawUrl = String((body && body.dataUrl) || '');
        var commaIdx = rawUrl.indexOf(',');
        if (rawUrl.indexOf('data:image/') !== 0 || commaIdx === -1) {
          return sendJson(res, 400, { error: 'Invalid image payload' });
        }
        var meta = rawUrl.slice(0, commaIdx).toLowerCase();
        var ext = meta.indexOf('image/webp') !== -1 ? '.webp' : meta.indexOf('image/png') !== -1 ? '.png' : '.jpg';
        var buf = Buffer.from(rawUrl.slice(commaIdx + 1), 'base64');
        if (buf.length > 5 * 1024 * 1024) {
          return sendJson(res, 400, { error: 'Image exceeds 5 MB limit' });
        }
        var fileName = 'img-' + Date.now() + '-' + crypto.randomBytes(4).toString('hex') + ext;
        fs.writeFileSync(path.join(MEDIA_DIR, fileName), buf);
        return sendJson(res, 201, { ok: true, localOnly: false, url: '/api/media/' + fileName });
      })
      .catch(function (err) {
        return sendJson(res, 400, { error: err.message });
      });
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
    return readJsonBody(req, 8 * 1024 * 1024)
      .then(function (body) {
        var name = String(body.name || '').trim();
        var email = String(body.email || '').trim();
        if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return sendJson(res, 400, { error: 'Valid name and business email are required' });
        }

        var attachmentName = '';
        var attachmentFile = '';
        if (body.attachment && body.attachment.dataUrl && body.attachment.name) {
          var origName = path.basename(String(body.attachment.name)).replace(/[^a-zA-Z0-9._-]/g, '_');
          var ext = path.extname(origName).toLowerCase();
          if (!ALLOWED_UPLOAD_EXT[ext]) {
            return sendJson(res, 400, { error: 'Unsupported attachment file type' });
          }
          var rawUrl = String(body.attachment.dataUrl);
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
          company: String(body.company || '').trim(),
          email: email,
          phone: String(body.phone || '').trim(),
          country: String(body.country || '').trim(),
          product: String(body.product || '').trim(),
          quantity: String(body.quantity || '').trim(),
          message: String(body.message || '').trim(),
          attachmentName: attachmentName,
          attachmentFile: attachmentFile,
          createdAt: createdAt,
          dateLabel: dateLabel
        };

        db.prepare(
          'INSERT INTO inquiries (id, name, company, email, phone, country, product, quantity, message, attachment_name, attachment_file, created_at, date_label) ' +
            'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).run(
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
          record.createdAt,
          record.dateLabel
        );

        notifyWebhook(getStoredSite(), record);
        return sendJson(res, 201, { ok: true, inquiry: record });
      })
      .catch(function (err) {
        return sendJson(res, 400, { error: err.message });
      });
  }

  if (pathname === '/api/inquiries' && method === 'GET') {
    if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
    var qLimit = parsedUrl.query && parsedUrl.query.limit ? Math.max(1, Math.min(200, Number(parsedUrl.query.limit) || 50)) : 0;
    var qOffset = parsedUrl.query && parsedUrl.query.offset ? Math.max(0, Number(parsedUrl.query.offset) || 0) : 0;
    var totalRow = db.prepare('SELECT COUNT(*) AS cnt FROM inquiries').get();
    var rows = qLimit > 0
      ? db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC LIMIT ? OFFSET ?').all(qLimit, qOffset)
      : db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC').all();
    var mapped = rows.map(function (r) {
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
        createdAt: r.created_at,
        dateLabel: r.date_label
      };
    });
    return sendJson(res, 200, { ok: true, total: totalRow ? totalRow.cnt : mapped.length, inquiries: mapped });
  }

  if (pathname === '/api/inquiries/delete' && method === 'POST') {
    if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
    return readJsonBody(req, 16 * 1024)
      .then(function (body) {
        var targetId = String((body && body.id) || '');
        var existing = db.prepare('SELECT attachment_file FROM inquiries WHERE id = ?').get(targetId);
        if (existing && existing.attachment_file) {
          try { fs.unlinkSync(path.join(UPLOADS_DIR, path.basename(existing.attachment_file))); } catch (e) {}
        }
        db.prepare('DELETE FROM inquiries WHERE id = ?').run(targetId);
        return sendJson(res, 200, { ok: true });
      })
      .catch(function (err) {
        return sendJson(res, 400, { error: err.message });
      });
  }

  if (pathname.indexOf('/api/inquiries/') === 0 && method === 'DELETE') {
    if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
    var targetId = decodeURIComponent(pathname.slice('/api/inquiries/'.length));
    var existing = db.prepare('SELECT attachment_file FROM inquiries WHERE id = ?').get(targetId);
    if (existing && existing.attachment_file) {
      try {
        fs.unlinkSync(path.join(UPLOADS_DIR, path.basename(existing.attachment_file)));
      } catch (e) {}
    }
    db.prepare('DELETE FROM inquiries WHERE id = ?').run(targetId);
    return sendJson(res, 200, { ok: true });
  }

  if ((pathname === '/api/inquiries/clear' && method === 'POST') || (pathname === '/api/inquiries' && method === 'DELETE')) {
    if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
    var allFiles = db.prepare('SELECT attachment_file FROM inquiries WHERE attachment_file != ""').all();
    allFiles.forEach(function (r) {
      try {
        fs.unlinkSync(path.join(UPLOADS_DIR, path.basename(r.attachment_file)));
      } catch (e) {}
    });
    db.prepare('DELETE FROM inquiries').run();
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
    var ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Content-Disposition': 'attachment; filename="' + fileName.replace(/"/g, '') + '"',
      'Content-Security-Policy': "default-src 'none'; sandbox",
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store'
    });
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  return sendJson(res, 404, { error: 'API route not found' });
}

function serveCategoryCleanUrl(req, res, slug) {
  var htmlPath = path.join(ROOT, 'customer', 'category.html');
  fs.readFile(htmlPath, 'utf8', function (err, html) {
    if (err) {
      res.writeHead(500);
      res.end('Internal Server Error');
      return;
    }
    var site = getStoredSite();
    var cat = findCategoryBySlug(site, slug);
    if (cat) {
      var companyName = (site.company && site.company.name) || 'NAFQ Industries';
      var title = cat.name + ' | ' + companyName;
      var desc = cat.desc || (site.seo && site.seo.description) || '';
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
    pathname === '/server.js' ||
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

server.listen(PORT, HOST, function () {
  console.log('NAFQ Industries MVC server running:');
  console.log('  Customer Website : http://localhost:' + PORT + '/customer/');
  console.log('  Admin Panel      : http://localhost:' + PORT + '/NAFQADMIN/');
});
