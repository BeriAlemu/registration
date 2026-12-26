/**
 * Sends the "NEW CLUB REGISTRATION" message through the Telegram Bot API.
 * TELEGRAM_CHAT_ID may hold several ids separated by commas (you, a leaders' group...).
 */
const escapeHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function formatMessage(reg) {
  return [
    '<b>NEW CLUB REGISTRATION</b>',
    '',
    `<b>Full Name:</b> ${escapeHtml(reg.fullName)}`,
    `<b>Phone Number:</b> ${escapeHtml(reg.phone)}`,
    `<b>Selected Team:</b> ${escapeHtml(reg.teamName)}`,
    `<b>Registration Date:</b> ${escapeHtml(reg.registeredAtLocal)}`,
  ].join('\n');
}

async function sendOnce(apiBase, token, chatId, text) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(`${apiBase}/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true }),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.description || `HTTP ${res.status}`);
  } finally {
    clearTimeout(timer);
  }
}

/** Never throws: returns { sent, errors } so a failed notification cannot lose a registration. */
async function notifyTelegram(reg, { token, chatIds, apiBase = 'https://api.telegram.org' }) {
  const text = formatMessage(reg);
  const errors = [];
  let sent = 0;
  for (const chatId of chatIds) {
    let lastErr;
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        await sendOnce(apiBase, token, chatId, text);
        lastErr = null;
        break;
      } catch (err) {
        lastErr = err;
        if (attempt === 1) await new Promise((r) => setTimeout(r, 800));
      }
    }
    if (lastErr) errors.push(`chat ${chatId}: ${lastErr.message}`);
    else sent++;
  }
  return { sent, errors };
}

module.exports = { notifyTelegram, formatMessage };
