// npm run check:sheets          -> checks the Apps Script web app answers
// npm run check:sheets -- --write -> also appends one clearly marked TEST row
require('../lib/env').loadEnv();
const { saveToSheets } = require('../lib/storage/sheets');
const { formatLocal } = require('../lib/register');

const url = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
const secret = process.env.GOOGLE_SHEETS_SECRET;

(async () => {
  if (!url) return fail('GOOGLE_SHEETS_WEBHOOK_URL is empty. Add it to .env first (see README).');
  if (!secret) return fail('GOOGLE_SHEETS_SECRET is empty.');

  const ping = await fetch(url, { redirect: 'follow' });
  const text = await ping.text();
  if (!text.includes('5kilo-registrations')) {
    return fail(`The URL did not answer like the registration script (HTTP ${ping.status}). Is it the /exec URL, deployed with "Who has access: Anyone"?`);
  }
  console.log('✓ Apps Script web app is reachable.');

  if (!process.argv.includes('--write')) return console.log('Run with -- --write to append a TEST row and confirm the secret.');

  const now = new Date();
  const result = await saveToSheets(
    {
      fullName: 'TEST ROW (delete me)',
      phone: '+251900000000',
      teams: ['prayer'],
      teamName: 'Prayer Team',
      submissionId: 'test-' + now.getTime(),
      registeredAt: now.toISOString(),
      registeredAtLocal: formatLocal(now),
    },
    { url, secret }
  );
  console.log(result.duplicate ? `✓ Secret accepted (a TEST row already exists at row ${result.row}).` : `✓ TEST row written at row ${result.row}. You can delete it from the sheet.`);
})().catch((e) => fail(e.message));

function fail(msg) {
  console.error(`✗ ${msg}`);
  process.exitCode = 1;
}
