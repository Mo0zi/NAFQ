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

var KV_URL = String(process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/+$/, '');
var KV_TOKEN = String(process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '');
var HAS_KV = Boolean(KV_URL && KV_TOKEN);
var SITE_KV_KEY = 'nafq:site_config';
var INQUIRIES_KV_KEY = 'nafq:inquiries';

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

  var runtimeLabel = HAS_KV ? 'vercel-kv' : 'vercel';

  if (pathname === '/api/health' && method === 'GET') {
    return sendJson(res, 200, { ok: true, runtime: runtimeLabel, persistent: HAS_KV, localOnly: !HAS_KV });
  }

  if (pathname === '/api/auth/me' && method === 'GET') {
    if (!session) {
      return sendJson(res, 200, {
        authenticated: false,
        runtime: runtimeLabel,
        persistent: HAS_KV,
        localOnly: !HAS_KV
      });
    }
    return sendJson(res, 200, {
      authenticated: true,
      username: session.u,
      mustChangePassword: !process.env.NAFQ_ADMIN_PASSWORD,
      runtime: runtimeLabel,
      persistent: HAS_KV,
      localOnly: !HAS_KV
    });
  }

  if (pathname === '/api/auth/login' && method === 'POST') {
    var clientIp = getClientIp(req);
    if (isLoginRateLimited(clientIp)) {
      return sendJson(res, 429, { error: 'Too many failed login attempts. Please wait 15 minutes and try again.' });
    }
    return readJsonBody(req, 16 * 1024)
      .then(function (body) {
        var userOk = safeEqual(String(body.username || '').trim(), ADMIN_USER);
        var passOk = safeEqual(String(body.password || ''), ADMIN_PASS);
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
            persistent: HAS_KV,
            localOnly: !HAS_KV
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
    return sendJson(res, 400, {
      error: 'On Vercel deployment, set NAFQ_ADMIN_PASSWORD in Vercel Project Environment Variables and redeploy.'
    });
  }

  if (pathname === '/api/site' && method === 'GET') {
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
    if (!HAS_KV) {
      return sendJson(res, 200, { ok: true, localOnly: true, persistent: false });
    }
    return readJsonBody(req, 8 * 1024 * 1024)
      .then(function (body) {
        var siteObj = body && body.data ? body.data : body;
        if (!siteObj || typeof siteObj !== 'object') {
          return sendJson(res, 400, { error: 'Invalid site payload' });
        }
        return kvSetJson(SITE_KV_KEY, siteObj).then(function () {
          return sendJson(res, 200, { ok: true, localOnly: false, persistent: true, updatedAt: new Date().toISOString() });
        });
      })
      .catch(function (err) {
        return sendJson(res, 500, { error: err.message || 'Failed to save to Vercel KV store' });
      });
  }

  if ((pathname === '/api/site' && method === 'DELETE') || (pathname === '/api/site/reset' && method === 'POST')) {
    if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
    if (!HAS_KV) {
      return sendJson(res, 200, { ok: true, localOnly: true, persistent: false });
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
        var savePromise = HAS_KV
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
                return sendJson(res, 201, { ok: true, localOnly: !HAS_KV, persistent: HAS_KV, inquiry: record });
              });
          }
          return sendJson(res, 201, { ok: true, localOnly: !HAS_KV, persistent: HAS_KV, inquiry: record });
        });
      })
      .catch(function (err) {
        return sendJson(res, 400, { error: err.message });
      });
  }

  if (pathname === '/api/inquiries' && method === 'GET') {
    if (!session) return sendJson(res, 401, { error: 'Admin authentication required' });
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
    if (!HAS_KV) {
      return sendJson(res, 200, { ok: true, localOnly: true, persistent: false });
    }
    if (pathname === '/api/inquiries/clear' || (pathname === '/api/inquiries' && method === 'DELETE')) {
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
