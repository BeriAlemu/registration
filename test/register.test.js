// End-to-end tests of POST /api/register against a mock Google Apps Script
// web app (including Google's 302 redirect) and a mock Telegram Bot API.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { validateRegistration } = require('../lib/validate');
const { formatMessage } = require('../lib/telegram');

// ---------- mocks ----------
const state = { rows: [], telegram: [], sheetsDown: false, telegramDown: false, secret: 'test-secret' };
let pending = new Map();

const mock = http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    const url = new URL(req.url, 'http://x');
    // Apps Script: POST /exec -> 302 -> GET /echo returns the output
    if (url.pathname === '/exec' && req.method === 'POST') {
      if (state.sheetsDown) { res.statusCode = 500; return res.end('<html>error</html>'); }
      const d = JSON.parse(body);
      let out;
      if (d.secret !== state.secret) out = { ok: false, error: 'unauthorized' };
      else {
        const sub = state.rows.findIndex((r) => r[4] === d.submissionId);
        const pt = state.rows.findIndex((r) => r[1] === d.phone && r[2] === d.teamName);
        if (sub >= 0) out = { ok: true, duplicate: 'submission', row: sub + 2 };
        else if (pt >= 0) out = { ok: true, duplicate: 'phone-team', row: pt + 2 };
        else {
          state.rows.push([d.fullName, d.phone, d.teamName, d.registeredAtLocal, d.submissionId]);
          out = { ok: true, row: state.rows.length + 1 };
        }
      }
      const key = String(Math.random());
      pending.set(key, out);
      res.writeHead(302, { Location: `/echo?k=${key}` });
      return res.end();
    }
    if (url.pathname === '/echo') {
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify(pending.get(url.searchParams.get('k'))));
    }
    // Telegram
    const tg = url.pathname.match(/^\/bot([^/]+)\/sendMessage$/);
    if (tg) {
      res.setHeader('Content-Type', 'application/json');
      if (state.telegramDown) { res.statusCode = 502; return res.end(JSON.stringify({ ok: false, description: 'Bad Gateway' })); }
      if (tg[1] !== 'TOKEN') { res.statusCode = 401; return res.end(JSON.stringify({ ok: false, description: 'Unauthorized' })); }
      state.telegram.push(JSON.parse(body));
      return res.end(JSON.stringify({ ok: true, result: {} }));
    }
    res.statusCode = 404;
    res.end();
  });
});

let app, base;
test.before(async () => {
  await new Promise((r) => mock.listen(0, r));
  const mockUrl = `http://127.0.0.1:${mock.address().port}`;
  Object.assign(process.env, {
    GOOGLE_SHEETS_WEBHOOK_URL: `${mockUrl}/exec`,
    GOOGLE_SHEETS_SECRET: state.secret,
    TELEGRAM_BOT_TOKEN: 'TOKEN',
    TELEGRAM_CHAT_ID: '111',
    TELEGRAM_API_BASE: mockUrl,
    ALLOW_LOCAL_STORAGE: 'false',
  });
  const handler = require('../api/register');
  app = http.createServer(handler);
  await new Promise((r) => app.listen(0, r));
  base = `http://127.0.0.1:${app.address().port}/api/register`;
});
test.after(() => { mock.close(); app.close(); });
test.beforeEach(() => {
  state.rows = []; state.telegram = []; state.sheetsDown = false; state.telegramDown = false;
  process.env.TELEGRAM_CHAT_ID = '111';
  process.env.GOOGLE_SHEETS_WEBHOOK_URL = process.env.GOOGLE_SHEETS_WEBHOOK_URL || '';
});

let n = 0;
const post = async (body, headers = {}) => {
  const res = await fetch(base, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `10.0.0.${++n}`, ...headers },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
};
const reg = (over = {}) => ({ fullName: 'Hanna Tesfaye', phone: '0912345678', teams: ['prayer'], submissionId: `sub-${Math.random().toString(36).slice(2, 12)}`, ...over });

// ---------- validation ----------
test('phone validation accepts Ethiopian mobile formats and normalises them', () => {
  for (const p of ['0912345678', '0712345678', '+251912345678', '+251712345678', '251912345678', '091 234 5678', '091-234-5678']) {
    const r = validateRegistration(reg({ phone: p }));
    assert.equal(r.ok, true, p);
    assert.match(r.value.phone, /^\+251[79]\d{8}$/);
  }
  for (const p of ['', '0812345678', '091234567', '09123456789', '+251812345678', 'abc', '+1 555 123 4567']) {
    assert.equal(validateRegistration(reg({ phone: p })).ok, false, p);
  }
});

test('name and team are required and checked', () => {
  assert.deepEqual(Object.keys(validateRegistration({}).errors).sort(), ['fullName', 'phone', 'submissionId', 'teams']);
  assert.ok(validateRegistration(reg({ fullName: 'Al' })).errors.fullName);
  assert.ok(validateRegistration(reg({ fullName: '1234' })).errors.fullName);
  assert.ok(validateRegistration(reg({ teams: ['football'] })).errors.teams);
  assert.equal(validateRegistration(reg({ teams: ['choir'] })).value.teamName, 'Choir Team');
});

test('one or two different teams may be chosen, not three', () => {
  assert.equal(validateRegistration(reg({ teams: ['prayer', 'choir'] })).value.teamName, 'Choir Team, Prayer Team');
  assert.deepEqual(validateRegistration(reg({ teams: ['prayer', 'prayer'] })).value.teams, ['prayer']);
  assert.ok(validateRegistration(reg({ teams: ['prayer', 'choir', 'ds'] })).errors.teams);
  assert.ok(validateRegistration(reg({ teams: ['prayer', 'football'] })).errors.teams);
  assert.ok(validateRegistration(reg({ teams: [] })).errors.teams);
});

test('a page loaded before two choices were allowed can still submit', () => {
  assert.deepEqual(validateRegistration(reg({ teams: undefined, team: 'choir' })).value.teams, ['choir']);
});

test('the page and the server list the same teams', () => {
  const page = require('node:fs').readFileSync(require('node:path').join(__dirname, '../src/data/teams.jsx'), 'utf8');
  const listed = [...page.matchAll(/id: '([^']+)',\s+name: '([^']+)'/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(listed, Object.entries(require('../lib/teams').TEAMS));
});

test('telegram message has the requested format', () => {
  const text = formatMessage({ fullName: 'A <b>', phone: '+251912345678', teamName: 'Prayer Team', registeredAtLocal: 'Sat, 26 Dec 2026, 10:00 am (EAT)' });
  assert.equal(text, '<b>NEW TEAM PREFERENCE</b>\n\n<b>Full Name:</b> A &lt;b&gt;\n<b>Phone Number:</b> +251912345678\n<b>Preferred Team(s):</b> Prayer Team\n<b>Date:</b> Sat, 26 Dec 2026, 10:00 am (EAT)');
});

// ---------- full flow ----------
test('valid registration is saved as a new row, then Telegram is notified', async () => {
  const { status, data } = await post(reg());
  assert.equal(status, 200);
  assert.equal(data.ok, true);
  assert.equal(data.notified, true);
  assert.equal(state.rows.length, 1);
  assert.deepEqual(state.rows[0].slice(0, 3), ['Hanna Tesfaye', '+251912345678', 'Prayer Team']);
  assert.equal(state.telegram.length, 1);
  assert.equal(state.telegram[0].chat_id, '111');
  assert.match(state.telegram[0].text, /NEW TEAM PREFERENCE[\s\S]*Full Name:<\/b> Hanna Tesfaye[\s\S]*Preferred Team\(s\):<\/b> Prayer Team[\s\S]*Date:<\/b> .+EAT/);
});

test('rows are appended, never overwritten', async () => {
  await post(reg({ fullName: 'Abel Girma', phone: '0911111111', teams: ['choir'] }));
  await post(reg({ fullName: 'Liya Bekele', phone: '0722222222', teams: ['ds'] }));
  await post(reg({ fullName: 'Liya Bekele', phone: '0722222222', teams: ['action', 'holistic'] }));
  assert.equal(state.rows.length, 3);
  assert.deepEqual(state.rows.map((r) => r[2]), ['Choir Team', 'Digital Strategy Team', 'Action Team, Holistic Team']);
});

test('the same submission sent twice (double click / retry) creates one row and one message', async () => {
  const body = reg();
  const [a, b] = await Promise.all([post(body), post(body)]);
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  const c = await post(body);
  assert.equal(c.status, 200);
  assert.equal(state.rows.length, 1);
  assert.equal(state.telegram.length, 1);
});

test('same phone with the same teams, in any order, is refused with 409 and no notification', async () => {
  await post(reg({ phone: '0933333333', teams: ['prayer', 'choir'] }));
  const { status, data } = await post(reg({ phone: '+251933333333', fullName: 'Someone Else', teams: ['choir', 'prayer'] }));
  assert.equal(status, 409);
  assert.equal(data.code, 'duplicate');
  assert.equal(state.rows.length, 1);
  assert.equal(state.telegram.length, 1);
});

test('invalid data is rejected by the backend with field errors', async () => {
  const { status, data } = await post(reg({ phone: '12345', teams: [] }));
  assert.equal(status, 400);
  assert.ok(data.errors.phone);
  assert.ok(data.errors.teams);
  assert.equal(state.rows.length, 0);
});

test('if Telegram fails, the registration is still saved and reported as saved', async () => {
  state.telegramDown = true;
  const { status, data } = await post(reg({ phone: '0944444444' }));
  assert.equal(status, 200);
  assert.equal(data.ok, true);
  assert.equal(data.notified, false);
  assert.equal(state.rows.length, 1);
});

test('if Google Sheets fails, the visitor gets an error and no Telegram message is sent', async () => {
  state.sheetsDown = true;
  const body = reg({ phone: '0955555555' });
  const { status, data } = await post(body);
  assert.equal(status, 502);
  assert.equal(data.ok, false);
  assert.equal(state.telegram.length, 0);
  // the same submission can be retried once Sheets is back
  state.sheetsDown = false;
  const retry = await post(body);
  assert.equal(retry.status, 200);
  assert.equal(state.rows.length, 1);
});

test('without any storage configured, registrations are refused (never faked)', async () => {
  const saved = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  process.env.GOOGLE_SHEETS_WEBHOOK_URL = '';
  try {
    const { status, data } = await post(reg({ phone: '0966666666' }));
    assert.equal(status, 503);
    assert.equal(data.ok, false);
    assert.equal(state.telegram.length, 0);
  } finally {
    process.env.GOOGLE_SHEETS_WEBHOOK_URL = saved;
  }
});

test('honeypot submissions are dropped silently', async () => {
  const { status } = await post(reg({ website: 'http://spam.example' }));
  assert.equal(status, 200);
  assert.equal(state.rows.length, 0);
  assert.equal(state.telegram.length, 0);
});

test('only POST is allowed', async () => {
  const res = await fetch(base);
  assert.equal(res.status, 405);
});
