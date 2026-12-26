/**
 * Production Node server: serves the built React app (dist/) and POST /api/register.
 * Use it on any Node host (Render, Railway, a VPS): `npm run build` then `npm start`.
 * For development use `npm run dev` (Vite). On Vercel this file is not used.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

require('./lib/env').loadEnv();

const register = require('./api/register');

const PORT = Number(process.env.PORT) || 3000;
const ROOT = path.join(__dirname, 'dist');
if (!fs.existsSync(path.join(ROOT, 'index.html'))) {
  console.error('No build found in dist/. Run `npm run build` first (or `npm run dev` for development).');
  process.exit(1);
}
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/register') return register(req, res);

  let file = path.normalize(path.join(ROOT, decodeURIComponent(url.pathname)));
  if (!file.startsWith(ROOT)) {
    res.statusCode = 403;
    return res.end('Forbidden');
  }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  fs.readFile(file, (err, data) => {
    if (err) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain');
      return res.end('Not found');
    }
    res.setHeader('Content-Type', TYPES[path.extname(file)] || 'application/octet-stream');
    res.end(data);
  });
});

server.listen(PORT, () => {
  const { config } = require('./lib/register');
  const cfg = config();
  console.log(`5 Kilo Fellowship site: http://localhost:${PORT}`);
  console.log(`  storage : ${cfg.sheetsUrl ? 'Google Sheets' : cfg.allowLocalStorage ? 'local file (dev only)' : 'NOT CONFIGURED - registrations will be refused'}`);
  console.log(`  telegram: ${cfg.telegramToken && cfg.chatIds.length ? `on (${cfg.chatIds.length} chat${cfg.chatIds.length > 1 ? 's' : ''})` : 'off'}`);
});
