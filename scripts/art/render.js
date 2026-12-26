// node scripts/art/render.js [wide|tall|merry]
// Redraws the artwork in public/assets from scene.html, using an installed Chrome (set CHROME to its path if needed).
const { spawn } = require('child_process');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');

const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const assets = path.join(__dirname, '..', '..', 'public', 'assets');
const inlined = path.join(__dirname, '..', '..', 'src', 'assets'); // the tiny stand-ins, built into the CSS
const todo = process.argv[2] ? [process.argv[2]] : ['wide', 'tall', 'merry'];
const running = {};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'GET') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.end(fs.readFileSync(path.join(__dirname, 'scene.html')));
  }
  const art = url.searchParams.get('art');
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    res.end();
    const data = Buffer.concat(chunks);
    if (url.pathname === '/file') {
      const name = path.basename(url.searchParams.get('name'));
      fs.writeFileSync(path.join(name.includes('-tiny') ? inlined : assets, name), data);
      return console.log(`${name}  ${(data.length / 1024).toFixed(1)} KB`);
    }
    if (url.pathname !== '/done') {
      console.error(`${art}: ${data}`);
      process.exitCode = 1;
    }
    running[art]?.kill();
    delete running[art];
    if (!Object.keys(running).length) finish();
  });
});

const giveUp = setTimeout(() => {
  console.error('Timed out:', Object.keys(running).join(', '));
  process.exitCode = 1;
  Object.values(running).forEach((p) => p.kill());
  finish();
}, 55000);

function finish() {
  clearTimeout(giveUp);
  server.close();
  server.closeAllConnections();
}

server.listen(0, '127.0.0.1', () => {
  for (const art of todo) {
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'art-'));
    running[art] = spawn(
      chrome,
      ['--headless=new', '--no-first-run', `--user-data-dir=${profile}`, '--remote-debugging-port=0', `http://127.0.0.1:${server.address().port}/?art=${art}`],
      { stdio: 'ignore' }
    );
  }
});
