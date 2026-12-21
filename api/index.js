/**
 * Vercel Serverless API Adapter for NAFQ Industries (/api/*)
 * Handles /NAFQADMIN session-cookie authentication + stateless inquiry webhook forwarding.
 */
'use strict';

var crypto = require('node:crypto');
var url = require('node:url');

var COOKIE_NAME = 'nafq_admin_session';
var SESSION_TTL_MS = 12 * 60 * 60 * 1000;
var loginFailuresByIp = Object.create(null);

function getClientIp(req) {
  var fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) return fwd.split(',')[0].trim();
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function isLoginRateLimited(ip) {
  var now = Date.now();
  var list = (loginFailuresByIp[ip] || []).filter(function (ts) {
    return now - ts < 15 * 60 * 1000;
  });
  loginFailuresByIp[ip] = list;
  return list.length >= 5;
}

function recordLoginFailure(ip) {
  var now = Date.now();
  var list = (loginFailuresByIp[ip] || []).filter(function (ts) {
    return now - ts < 15 * 60 * 1000;
  });
  list.push(now);
  loginFailuresByIp[ip] = list;
}

var ADMIN_USER = String(process.env.NAFQ_ADMIN_USER || 'admin').trim() || 'admin';
var ADMIN_PASS = process.env.NAFQ_ADMIN_PASSWORD ? String(process.env.NAFQ_ADMIN_PASSWORD) : 'nafq-admin-2026';
var SESSION_SECRET =
  process.env.NAFQ_SESSION_SECRET ||
  crypto.createHash('sha256').update('nafq-vercel-' + ADMIN_USER + ':' + ADMIN_PASS).digest('hex');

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
  var payload = base64UrlEncode(JSON.stringify({ u: username, exp: Date.now() + SESSION_TTL_MS }));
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
  var expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    var data = JSON.parse(base64UrlDecode(payload));
    if (!data || !data.u || !data.exp || Date.now() > data.exp) return null;
    return data;
  } catch (e) {
    return null;
  }
}

function isHttps(req) {
  return req.headers['x-forwarded-proto'] === 'https';
}

function cookieAttrs(req, maxAge) {
  return '; HttpOnly; Path=/; SameSite=Lax; Max-Age=' + maxAge + (isHttps(req) ? '; Secure' : '');
}

function sendJson(res, status, payload, extraHeaders) {
  var headers = Object.assign(
    { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    extraHeaders || {}
  );
  res.writeHead(status, headers);
  res.end(JSON.stringify(payload));
}

function readJsonBody(req, maxBytes) {
  return new Promise(function (resolve, reject) {
    if (req.body && typeof req.body === 'object') {
      resolve(req.body);
      return;
    }
    var limit = maxBytes || 8 * 1024 * 1024;
    var chunks = [];
    var size = 0;
    req.on('data', function (chunk) {
      size += chunk.length;
      if (size > limit) {
        reject(new Error('Payload too large'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', function () {
      try {
        var raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

var HAS_MYSQL = Boolean(process.env.MYSQL_URL || (process.env.MYSQL_HOST && process.env.MYSQL_DATABASE && process.env.MYSQL_USER));
var KV_URL = String(process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/+$/, '');
var KV_TOKEN = String(process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '');
var HAS_KV = !HAS_MYSQL && Boolean(KV_URL && KV_TOKEN);
var IS_PERSISTENT = HAS_MYSQL || HAS_KV;
var SITE_KV_KEY = 'nafq:site_config';
var INQUIRIES_KV_KEY = 'nafq:inquiries';

var mysqlPoolPromise = null;

function getMysqlPool() {
  if (!HAS_MYSQL) return Promise.resolve(null);
  if (mysqlPoolPromise) return mysqlPoolPromise;
  var mysql = require('mysql2/promise');
  var pool = process.env.MYSQL_URL
    ? mysql.createPool(process.env.MYSQL_URL)
    : mysql.createPool({
        host: process.env.MYSQL_HOST,
        port: Number(process.env.MYSQL_PORT || 3306),
        database: process.env.MYSQL_DATABASE,
        user: process.env.MYSQL_USER,
        password: process.env.MYSQL_PASSWORD || '',
        waitForConnections: true,
        connectionLimit: 4,
        charset: 'utf8mb4',
        dateStrings: true,
        ssl: String(process.env.MYSQL_SSL || '').toLowerCase() === 'true' ? { rejectUnauthorized: false } : undefined
      });
  mysqlPoolPromise = Promise.all([
    pool.query(
      'CREATE TABLE IF NOT EXISTS `site_config` (`id` TINYINT UNSIGNED NOT NULL PRIMARY KEY, `data` LONGTEXT NOT NULL, `updated_at` DATETIME(3) NOT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    ),
    pool.query(
      'CREATE TABLE IF NOT EXISTS `inquiries` (`id` VARCHAR(64) NOT NULL PRIMARY KEY, `name` VARCHAR(191) NOT NULL, `company` VARCHAR(191) NOT NULL DEFAULT "", `email` VARCHAR(191) NOT NULL, `phone` VARCHAR(64) NOT NULL DEFAULT "", `country` VARCHAR(120) NOT NULL DEFAULT "", `product` VARCHAR(255) NOT NULL DEFAULT "", `quantity` VARCHAR(120) NOT NULL DEFAULT "", `message` TEXT NULL, `attachment_name` VARCHAR(255) NOT NULL DEFAULT "", `attachment_file` VARCHAR(255) NOT NULL DEFAULT "", `created_at` DATETIME(3) NOT NULL, `date_label` VARCHAR(64) NOT NULL DEFAULT "", KEY `idx_inquiries_created_at` (`created_at`)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    ),
    pool.query(
      'CREATE TABLE IF NOT EXISTS `admin_auth` (`id` TINYINT UNSIGNED NOT NULL PRIMARY KEY, `username` VARCHAR(100) NOT NULL, `password_hash` VARCHAR(255) NOT NULL, `salt` VARCHAR(64) NULL DEFAULT NULL, `must_change_password` TINYINT(1) NOT NULL DEFAULT 1, `updated_at` DATETIME(3) NOT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    )
  ]).then(function () {
    return pool;
  });
  return mysqlPoolPromise;
}

function toMysqlDt(iso) {
  var d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) d = new Date();
  return d.toISOString().slice(0, 23).replace('T', ' ');
}

function fromMysqlDt(dt) {
  if (!dt) return new Date().toISOString();
  var str = String(dt);
  return str.indexOf('T') !== -1 ? str : str.replace(' ', 'T') + 'Z';
}

function hashPasswordPortable(password) {
  var salt = crypto.randomBytes(16).toString('hex');
  var derived = crypto.pbkdf2Sync(String(password), salt, 120000, 64, 'sha512').toString('hex');
  return 'pbkdf2_sha512$120000$' + salt + '$' + derived;
}

function verifyPasswordPortable(password, storedHash, legacySalt) {
  var h = String(storedHash || '');
  if (h.indexOf('pbkdf2_sha512$') === 0) {
    var parts = h.split('$');
    if (parts.length !== 4) return false;
    var cand = crypto.pbkdf2Sync(String(password), parts[2], Number(parts[1]) || 120000, 64, 'sha512').toString('hex');
    return safeEqual(cand, parts[3]);
  }
  if (legacySalt) {
    var scryptHex = crypto.scryptSync(String(password), String(legacySalt), 64).toString('hex');
    return safeEqual(scryptHex, h);
  }
  return false;
}

function kvCommand(commandArgs) {
  if (!HAS_KV) return Promise.resolve(null);
  return fetch(KV_URL, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + KV_TOKEN,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(commandArgs)
  }).then(function (res) {
    if (!res.ok) {
      throw new Error('KV store returned HTTP ' + res.status);
    }
    return res.json().then(function (json) {
      return json ? json.result : null;
    });
  });
}

function kvGetJson(key, fallback) {
  return kvCommand(['GET', key]).then(function (raw) {
    if (!raw || typeof raw !== 'string') return fallback;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  });
}

function kvSetJson(key, value) {
  return kvCommand(['SET', key, JSON.stringify(value)]);
}

function kvDel(key) {
  return kvCommand(['DEL', key]);
}

function safeEqual(a, b) {
  var ba = Buffer.from(String(a || ''), 'utf8');
  var bb = Buffer.from(String(b || ''), 'utf8');
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

module.exports = function handler(req, res) {
  var parsedUrl = url.parse(req.url || '/', true);
  var pathname = parsedUrl.pathname || '/';
  var method = (req.method || 'GET').toUpperCase();
  var session = verifySession(req.headers.cookie);

  if (pathname === '/api/not-found') {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  var runtimeLabel = HAS_MYSQL ? 'vercel-mysql' : HAS_KV ? 'vercel-kv' : 'vercel';

  if (pathname === '/api/health' && method === 'GET') {
    if (HAS_MYSQL) {
      return getMysqlPool()
        .then(function (p) {
          return p.query('SELECT 1');
        })
        .then(function () {
          return sendJson(res, 200, { ok: true, runtime: runtimeLabel, database: 'mysql', persistent: true, localOnly: false });
        })
        .catch(function (err) {
          return sendJson(res, 500, { ok: false, runtime: runtimeLabel, database: 'mysql', persistent: false, error: err.message });
        });
    }
    return sendJson(res, 200, { ok: true, runtime: runtimeLabel, persistent: IS_PERSISTENT, localOnly: !IS_PERSISTENT });
  }

  if (pathname === '/api/auth/me' && method === 'GET') {
    if (!session) {
      return sendJson(res, 200, {
        authenticated: false,
        runtime: runtimeLabel,
        persistent: IS_PERSISTENT,
        localOnly: !IS_PERSISTENT
      });
    }
    if (HAS_MYSQL) {
      return getMysqlPool()
        .then(function (p) {
          return p.query('SELECT `username`, `must_change_password` FROM `admin_auth` WHERE `id` = 1');
        })
        .then(function (r) {
          var row = r[0][0];
          return sendJson(res, 200, {
            authenticated: true,
            username: row ? row.username : session.u,
            mustChangePassword: row ? Boolean(row.must_change_password) : false,
            runtime: runtimeLabel,
            database: 'mysql',
            persistent: true,
            localOnly: false
          });
        })
        .catch(function (err) {
          return sendJson(res, 500, { error: err.message });
        });
    }
    return sendJson(res, 200, {
      authenticated: true,
      username: session.u,
      mustChangePassword: !process.env.NAFQ_ADMIN_PASSWORD,
      runtime: runtimeLabel,
      persistent: IS_PERSISTENT,
      localOnly: !IS_PERSISTENT
    });
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    var clientIp = getClientIp(req);
    if (isLoginRateLimited(clientIp)) {
      return sendJson(res, 429, { error: 'Too many failed login attempts. Please wait 15 minutes and try again.' });
    }
    return readJsonBody(req, 16 * 1024)
      .then(function (body) {
        var reqUser = String(body.username || '').trim();
        var reqPass = String(body.password || '');
        if (HAS_MYSQL) {
          return getMysqlPool().then(function (p) {
            return p.query('SELECT * FROM `admin_auth` WHERE `id` = 1').then(function (r) {
              var row = r[0][0];
              if (!row) {
                var seedHash = hashPasswordPortable(ADMIN_PASS);
                var must = process.env.NAFQ_ADMIN_PASSWORD ? 0 : 1;
                return p
                  .execute('INSERT INTO `admin_auth` (`id`, `username`, `password_hash`, `salt`, `must_change_password`, `updated_at`) VALUES (1, ?, ?, NULL, ?, ?)', [
                    ADMIN_USER,
                    seedHash,
                    must,
                    toMysqlDt()
                  ])
                  .then(function () {
                    return { username: ADMIN_USER, password_hash: seedHash, salt: null, must_change_password: must };
                  });
              }
              return row;
            });
          }).then(function (row) {
            var ok = safeEqual(reqUser, row.username) && verifyPasswordPortable(reqPass, row.password_hash, row.salt);
            if (!ok) {
              recordLoginFailure(clientIp);
              return sendJson(res, 401, { error: 'Invalid username or password' });
            }
            delete loginFailuresByIp[clientIp];
            var token = signSession(row.username);
            return sendJson(
              res,
              200,
              {
                ok: true,
                username: row.username,
                mustChangePassword: Boolean(row.must_change_password),
                runtime: runtimeLabel,
                database: 'mysql',
                persistent: true,
                localOnly: false
              },
              { 'Set-Cookie': COOKIE_NAME + '=' + token + cookieAttrs(req, 43200) }
            );
          });
        }
        var userOk = safeEqual(reqUser, ADMIN_USER);
        var passOk = safeEqual(reqPass, ADMIN_PASS);
        if (!userOk || !passOk) {
          recordLoginFailure(clientIp);
          return sendJson(res, 401, { error: 'Invalid username or password' });
        }
        delete loginFailuresByIp[clientIp];
        var token = signSession(ADMIN_USER);
        return sendJson(
          res,
          200,
          {
            ok: true,
            username: ADMIN_USER,
            mustChangePassword: !process.env.NAFQ_ADMIN_PASSWORD,
            runtime: runtimeLabel,
            persistent: IS_PERSISTENT,
            localOnly: !IS_PERSISTENT
          },
          { 'Set-Cookie': COOKIE_NAME + '=' + token + cookieAttrs(req, 43200) }
        );
      })
      .catch(function (err) {
        return sendJson(res, 400, { error: err.message });
      });
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    return sendJson(
      res,
      200,
      { ok: true },
      { 'Set-Cookie': COOKIE_NAME + '=' + cookieAttrs(req, 0) }
    );
  }

  if (pathname === '/api/auth/password' && method === 'POST') {
    if (!session) return sendJson(res, 401, { error: 'Authentication required' });
    if (!HAS_MYSQL) {
      return sendJson(res, 400, {
        error: 'On Vercel without MySQL, set NAFQ_ADMIN_PASSWORD in Vercel Project Environment Variables and redeploy.'
      });
    }
    return readJsonBody(req, 16 * 1024)
      .then(function (body) {
        var curPass = String(body.currentPassword || '');
        var nextPass = String(body.newPassword || '');
        var nextUser = String(body.newUsername || '').trim();
        if (nextPass.length < 8) {
          return sendJson(res, 400, { error: 'New password must be at least 8 characters' });
        }
        return getMysqlPool().then(function (p) {
          return p.query('SELECT * FROM `admin_auth` WHERE `id` = 1').then(function (r) {
            var row = r[0][0];
            if (!row || !verifyPasswordPortable(curPass, row.password_hash, row.salt)) {
              return sendJson(res, 401, { error: 'Current password is incorrect' });
            }
            var finalUser = nextUser || row.username;
            var nextHash = hashPasswordPortable(nextPass);
            return p
              .execute('UPDATE `admin_auth` SET `username` = ?, `password_hash` = ?, `salt` = NULL, `must_change_password` = 0, `updated_at` = ? WHERE `id` = 1', [
                finalUser,
                nextHash,
                toMysqlDt()
              ])
              .then(function () {
                var token = signSession(finalUser);
                return sendJson(res, 200, { ok: true, username: finalUser }, { 'Set-Cookie': COOKIE_NAME + '=' + token + cookieAttrs(req, 43200) });
              });
          });
        });
      })
      .catch(function (err) {
        return sendJson(res, 500, { error: err.message });
      });
  }

  if (pathname === '/api/site' && method === 'GET') {
    if (HAS_MYSQL) {
      return getMysqlPool()
        .then(function (p) {
          return p.query('SELECT `data` FROM `site_config` WHERE `id` = 1');
        })
        .then(function (r) {
          var row = r[0][0];
          var parsed = null;
          if (row && row.data) {
            try {
              parsed = JSON.parse(row.data);
            } catch (e) {}
          }
          var valid = parsed && typeof parsed === 'object';
          return sendJson(res, 200, { ok: true, initialized: Boolean(valid), localOnly: false, persistent: true, database: 'mysql', data: valid ? parsed : null });
        })
        .catch(function (err) {
          return sendJson(res, 500, { error: err.message });
        });
    }
    if (!HAS_KV) {
      return sendJson(res, 200, { ok: true, initialized: false, localOnly: true, persistent: false, data: null });
    }
    return kvGetJson(SITE_KV_KEY, null)
      .then(function (site) {
        var valid = site && typeof site === 'object';
        return sendJson(res, 200, {
          ok: true,
          initialized: Boolean(valid),
          localOnly: false,
          persistent: true,
          data: valid ? site : null
        });
      })
      .catch(function (err) {
        return sendJson(res, 500, { error: err.message || 'Failed to read from Vercel KV store' });
      });
  }

  if (pathname === '/api/site' && (method === 'PUT' || method === 'POST')) {
    if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
    if (!IS_PERSISTENT) {
      return sendJson(res, 200, { ok: true, localOnly: true, persistent: false });
    }
    return readJsonBody(req, 8 * 1024 * 1024)
      .then(function (body) {
        var siteObj = body && body.data ? body.data : body;
        if (!siteObj || typeof siteObj !== 'object') {
          return sendJson(res, 400, { error: 'Invalid site payload' });
        }
        var nowIso = new Date().toISOString();
        if (HAS_MYSQL) {
          return getMysqlPool().then(function (p) {
            return p
              .execute('INSERT INTO `site_config` (`id`, `data`, `updated_at`) VALUES (1, ?, ?) ON DUPLICATE KEY UPDATE `data` = VALUES(`data`), `updated_at` = VALUES(`updated_at`)', [
                JSON.stringify(siteObj),
                toMysqlDt(nowIso)
              ])
              .then(function () {
                return sendJson(res, 200, { ok: true, localOnly: false, persistent: true, database: 'mysql', updatedAt: nowIso });
              });
          });
        }
        return kvSetJson(SITE_KV_KEY, siteObj).then(function () {
          return sendJson(res, 200, { ok: true, localOnly: false, persistent: true, updatedAt: nowIso });
        });
      })
      .catch(function (err) {
        return sendJson(res, 500, { error: err.message || 'Failed to save site data' });
      });
  }

  if ((pathname === '/api/site' && method === 'DELETE') || (pathname === '/api/site/reset' && method === 'POST')) {
    if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
    if (!IS_PERSISTENT) {
      return sendJson(res, 200, { ok: true, localOnly: true, persistent: false });
    }
    if (HAS_MYSQL) {
      return getMysqlPool()
        .then(function (p) {
          return p.execute('DELETE FROM `site_config` WHERE `id` = 1');
        })
        .then(function () {
          return sendJson(res, 200, { ok: true, localOnly: false, persistent: true });
        })
        .catch(function (err) {
          return sendJson(res, 500, { error: err.message });
        });
    }
    return kvDel(SITE_KV_KEY)
      .then(function () {
        return sendJson(res, 200, { ok: true, localOnly: false, persistent: true });
      })
      .catch(function (err) {
        return sendJson(res, 500, { error: err.message });
      });
  }

  if (pathname === '/api/media' && method === 'POST') {
    if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
    return sendJson(res, 200, { ok: true, localOnly: true });
  }

  if (pathname === '/api/inquiries' && method === 'POST') {
    return readJsonBody(req, 8 * 1024 * 1024)
      .then(function (body) {
        var name = String(body.name || '').trim();
        var email = String(body.email || '').trim();
        if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return sendJson(res, 400, { error: 'Valid name and business email are required' });
        }
        var record = {
          id: 'inq-' + Date.now() + '-' + crypto.randomBytes(3).toString('hex'),
          name: name,
          company: String(body.company || '').trim(),
          email: email,
          phone: String(body.phone || '').trim(),
          country: String(body.country || '').trim(),
          product: String(body.product || '').trim(),
          quantity: String(body.quantity || '').trim(),
          message: String(body.message || '').trim(),
          attachmentName: body.attachment && body.attachment.name ? String(body.attachment.name) : '',
          attachmentFile: '',
          createdAt: new Date().toISOString(),
          dateLabel: new Date().toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })
        };
        var savePromise = HAS_MYSQL
          ? getMysqlPool().then(function (p) {
              return p.execute(
                'INSERT INTO `inquiries` (`id`, `name`, `company`, `email`, `phone`, `country`, `product`, `quantity`, `message`, `attachment_name`, `attachment_file`, `created_at`, `date_label`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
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
                  toMysqlDt(record.createdAt),
                  record.dateLabel
                ]
              );
            })
          : HAS_KV
            ? kvGetJson(INQUIRIES_KV_KEY, []).then(function (list) {
                var next = Array.isArray(list) ? list : [];
                next.unshift(record);
                return kvSetJson(INQUIRIES_KV_KEY, next);
              })
            : Promise.resolve();

        return savePromise.then(function () {
          var webhook = process.env.NAFQ_INQUIRY_WEBHOOK || '';
          if (webhook && /^https?:\/\//i.test(webhook)) {
            return fetch(webhook, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ event: 'nafq_b2b_inquiry', inquiry: record })
            })
              .catch(function () {})
              .then(function () {
                return sendJson(res, 201, { ok: true, localOnly: !IS_PERSISTENT, persistent: IS_PERSISTENT, inquiry: record });
              });
          }
          return sendJson(res, 201, { ok: true, localOnly: !IS_PERSISTENT, persistent: IS_PERSISTENT, inquiry: record });
        });
      })
      .catch(function (err) {
        return sendJson(res, 400, { error: err.message });
      });
  }

  if (pathname === '/api/inquiries' && method === 'GET') {
    if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
    if (HAS_MYSQL) {
      return getMysqlPool()
        .then(function (p) {
          return p.query('SELECT * FROM `inquiries` ORDER BY `created_at` DESC');
        })
        .then(function (r) {
          var mapped = r[0].map(function (row) {
            return {
              id: row.id,
              name: row.name,
              company: row.company || '',
              email: row.email,
              phone: row.phone || '',
              country: row.country || '',
              product: row.product || '',
              quantity: row.quantity || '',
              message: row.message || '',
              attachmentName: row.attachment_name || '',
              attachmentFile: row.attachment_file || '',
              createdAt: fromMysqlDt(row.created_at),
              dateLabel: row.date_label || ''
            };
          });
          return sendJson(res, 200, { ok: true, localOnly: false, persistent: true, total: mapped.length, inquiries: mapped });
        })
        .catch(function (err) {
          return sendJson(res, 500, { error: err.message });
        });
    }
    if (!HAS_KV) {
      return sendJson(res, 200, { ok: true, localOnly: true, persistent: false, inquiries: [] });
    }
    return kvGetJson(INQUIRIES_KV_KEY, [])
      .then(function (list) {
        var items = Array.isArray(list) ? list : [];
        return sendJson(res, 200, { ok: true, localOnly: false, persistent: true, total: items.length, inquiries: items });
      })
      .catch(function (err) {
        return sendJson(res, 500, { error: err.message });
      });
  }

  if (
    (pathname === '/api/inquiries/delete' && method === 'POST') ||
    (pathname === '/api/inquiries/clear' && method === 'POST') ||
    (pathname.indexOf('/api/inquiries') === 0 && method === 'DELETE')
  ) {
    if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
    if (!IS_PERSISTENT) {
      return sendJson(res, 200, { ok: true, localOnly: true, persistent: false });
    }
    if (pathname === '/api/inquiries/clear' || (pathname === '/api/inquiries' && method === 'DELETE')) {
      if (HAS_MYSQL) {
        return getMysqlPool()
          .then(function (p) {
            return p.execute('DELETE FROM `inquiries`');
          })
          .then(function () {
            return sendJson(res, 200, { ok: true, localOnly: false });
          });
      }
      return kvSetJson(INQUIRIES_KV_KEY, []).then(function () {
        return sendJson(res, 200, { ok: true, localOnly: false });
      });
    }
    var targetPromise =
      method === 'POST'
        ? readJsonBody(req, 16 * 1024).then(function (b) {
            return String((b && b.id) || '').trim();
          })
        : Promise.resolve(decodeURIComponent(pathname.slice('/api/inquiries/'.length)));

    return targetPromise
      .then(function (targetId) {
        if (HAS_MYSQL) {
          return getMysqlPool()
            .then(function (p) {
              return p.execute('DELETE FROM `inquiries` WHERE `id` = ?', [targetId]);
            })
            .then(function () {
              return sendJson(res, 200, { ok: true, localOnly: false });
            });
        }
        return kvGetJson(INQUIRIES_KV_KEY, []).then(function (list) {
          var next = (Array.isArray(list) ? list : []).filter(function (item) {
            return String((item && item.id) || '') !== targetId;
          });
          return kvSetJson(INQUIRIES_KV_KEY, next).then(function () {
            return sendJson(res, 200, { ok: true, localOnly: false });
          });
        });
      })
      .catch(function (err) {
        return sendJson(res, 400, { error: err.message });
      });
  }

  return sendJson(res, 404, { error: 'API route not found' });
};
