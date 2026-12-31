/**
 * Registration service: validate -> save -> notify.
 * Shared by the serverless function (api/register.js) and the local server (server.js).
 */
const { validateRegistration } = require('./validate');
const { saveToSheets } = require('./storage/sheets');
const { saveToLocalFile } = require('./storage/local');
const { notifyTelegram } = require('./telegram');

const TIMEZONE = process.env.TIMEZONE || 'Africa/Addis_Ababa';

function config(env = process.env) {
  const chatIds = String(env.TELEGRAM_CHAT_ID || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    sheetsUrl: env.GOOGLE_SHEETS_WEBHOOK_URL || '',
    sheetsSecret: env.GOOGLE_SHEETS_SECRET || '',
    telegramToken: env.TELEGRAM_BOT_TOKEN || '',
    telegramApiBase: env.TELEGRAM_API_BASE || 'https://api.telegram.org',
    chatIds,
    allowLocalStorage: env.ALLOW_LOCAL_STORAGE === 'true',
  };
}

function formatLocal(date) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: TIMEZONE,
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date) + ' (EAT)';
}

// Requests already in flight or finished, by submission id. Stops double clicks
// and network retries from creating two rows or two notifications.
const recent = new Map();
const RECENT_TTL_MS = 10 * 60 * 1000;

function remember(id, promise) {
  recent.set(id, { promise, at: Date.now() });
  for (const [k, v] of recent) if (Date.now() - v.at > RECENT_TTL_MS) recent.delete(k);
}

async function store(reg, cfg) {
  if (cfg.sheetsUrl) {
    if (!cfg.sheetsSecret) throw Object.assign(new Error('GOOGLE_SHEETS_SECRET is not set.'), { code: 'not_configured' });
    return { ...(await saveToSheets(reg, { url: cfg.sheetsUrl, secret: cfg.sheetsSecret })), storage: 'google-sheets' };
  }
  if (cfg.allowLocalStorage) {
    return { ...(await saveToLocalFile(reg)), storage: 'local-file' };
  }
  throw Object.assign(new Error('No storage configured: set GOOGLE_SHEETS_WEBHOOK_URL (or ALLOW_LOCAL_STORAGE=true for local development).'), {
    code: 'not_configured',
  });
}

/**
 * @returns {Promise<{status:number, body:object}>}
 */
async function handleRegistration(rawBody, { env = process.env, now = new Date(), log = console } = {}) {
  const checked = validateRegistration(rawBody);
  if (!checked.ok) {
    return { status: 400, body: { ok: false, code: 'invalid', message: 'Please fix the highlighted fields.', errors: checked.errors } };
  }
  const reg = {
    ...checked.value,
    registeredAt: now.toISOString(),
    registeredAtLocal: formatLocal(now),
  };

  const existing = recent.get(reg.submissionId);
  if (existing) return existing.promise;

  const work = (async () => {
    const cfg = config(env);

    // 1. Save. If this fails, the visitor is told so: nothing is reported as saved.
    let saved;
    try {
      saved = await store(reg, cfg);
    } catch (err) {
      log.error('[register] storage failed:', err.message);
      recent.delete(reg.submissionId); // allow a real retry
      if (err.code === 'not_configured') {
        return { status: 503, body: { ok: false, code: 'not_configured', message: 'The form is not open yet. Please try again later or contact a fellowship leader.' } };
      }
      return { status: 502, body: { ok: false, code: 'storage_failed', message: 'We could not save your preference. Please try again in a moment.' } };
    }

    if (saved.duplicate === 'phone-team') {
      return {
        status: 409,
        body: { ok: false, code: 'duplicate', message: `We already have this preference from this phone number: ${reg.teamName}. A leader will contact you soon.` },
      };
    }

    // 2. Notify, only for a newly saved row. A failure here is logged, never fatal.
    let notified = false;
    if (saved.duplicate !== 'submission') {
      if (cfg.telegramToken && cfg.chatIds.length) {
        const result = await notifyTelegram(reg, { token: cfg.telegramToken, chatIds: cfg.chatIds, apiBase: cfg.telegramApiBase });
        notified = result.sent > 0;
        if (result.errors.length) log.error('[register] telegram failed (registration is still saved):', result.errors.join('; '));
      } else {
        log.warn('[register] Telegram not configured: no notification sent.');
      }
    }

    log.info(`[register] saved ${reg.submissionId} to ${saved.storage}${saved.duplicate ? ' (repeat request)' : ''}`);
    return {
      status: 200,
      body: { ok: true, teamName: reg.teamName, firstName: reg.fullName.split(' ')[0], storage: saved.storage, notified },
    };
  })();

  remember(reg.submissionId, work);
  return work;
}

module.exports = { handleRegistration, config, formatLocal, _recent: recent };
