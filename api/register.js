/**
 * POST /api/register
 * Works as a Vercel serverless function and is mounted by server.js for local/Node hosting.
 */
const { handleRegistration } = require('../lib/register');

const MAX_BODY = 4 * 1024;
const RATE_LIMIT = { windowMs: 10 * 60 * 1000, max: 12 };
const hits = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < RATE_LIMIT.windowMs);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > RATE_LIMIT.max;
}

function readBody(req) {
  if (req.body !== undefined) {
    // Vercel has already parsed it.
    return Promise.resolve(typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body);
  }
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('Body too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        reject(Object.assign(new Error('Invalid JSON'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { ok: false, code: 'method', message: 'Use POST.' });
  }

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
  if (rateLimited(ip)) {
    return send(res, 429, { ok: false, code: 'rate_limited', message: 'Too many attempts. Please wait a few minutes and try again.' });
  }

  let body;
  try {
    body = await readBody(req);
  } catch (err) {
    return send(res, err.status || 400, { ok: false, code: 'bad_request', message: 'Invalid request.' });
  }

  // Honeypot: real visitors never fill the hidden "website" field. Pretend success, store nothing.
  if (body && body.website) {
    return send(res, 200, { ok: true, teamName: '', firstName: '', notified: false });
  }

  try {
    const { status, body: out } = await handleRegistration(body);
    return send(res, status, out);
  } catch (err) {
    console.error('[register] unexpected error:', err);
    return send(res, 500, { ok: false, code: 'server_error', message: 'Something went wrong on our side. Please try again.' });
  }
};
