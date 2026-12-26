/**
 * Google Sheets storage through a Google Apps Script web app
 * (see google-apps-script/Code.gs). The script appends one row per
 * registration and refuses duplicates, so this stays safe on retries.
 */
async function saveToSheets(reg, { url, secret, timeoutMs = 15000 }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // Apps Script reads the raw body
      body: JSON.stringify({ secret, ...reg }),
      redirect: 'follow',
      signal: controller.signal,
    });
  } catch (err) {
    throw new Error(`Google Sheets request failed: ${err.name === 'AbortError' ? 'timed out' : err.message}`);
  } finally {
    clearTimeout(timer);
  }

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Google Sheets returned a non-JSON reply (HTTP ${res.status}). Check the web app URL and that it is deployed with access "Anyone".`);
  }
  if (!res.ok || !data.ok) {
    throw new Error(`Google Sheets rejected the row: ${data.error || 'HTTP ' + res.status}`);
  }
  // data.duplicate: 'submission' (same request retried) | 'phone-team' | undefined
  return { duplicate: data.duplicate || null, row: data.row || null };
}

module.exports = { saveToSheets };
