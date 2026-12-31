// Client-side checks (the server checks everything again) and the API call.
export const PHONE_RE = /^(\+251|0)[79]\d{8}$/;

export function cleanPhone(raw) {
  let p = String(raw || '').replace(/[\s\-().]/g, '');
  if (/^251[79]\d{8}$/.test(p)) p = '+' + p;
  return p;
}

export const cleanName = (v) => String(v || '').replace(/\s+/g, ' ').trim();

export function validate({ fullName, phone, teams }) {
  const errors = {};
  const name = cleanName(fullName);
  if (!name) errors.fullName = 'Please enter your full name.';
  else if (name.length < 3) errors.fullName = 'Your name should be at least 3 characters.';
  else if (name.length > 80) errors.fullName = 'Name is too long (80 characters max).';

  const p = cleanPhone(phone);
  if (!p) errors.phone = 'Please enter your phone number.';
  else if (!PHONE_RE.test(p)) errors.phone = 'Use an Ethiopian mobile number, e.g. 0912345678 or +251912345678.';

  if (!teams.length) errors.teams = 'Please choose at least one team.';
  return errors;
}

export const newSubmissionId = () =>
  (globalThis.crypto?.randomUUID && crypto.randomUUID()) ||
  'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);

/**
 * POSTs to /api/register. Resolves to { ok: true, data } or { ok: false, message, errors }.
 * Never throws.
 */
export async function submitRegistration(payload, { timeoutMs = 30000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.ok) return { ok: true, data };
    return {
      ok: false,
      status: res.status,
      message: data.message || 'Something went wrong. Please try again.',
      errors: res.status === 400 ? data.errors || {} : {},
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      message:
        err.name === 'AbortError'
          ? 'The server took too long to answer. Please try again; your preference will not be saved twice.'
          : 'We could not reach the server. Check your internet connection and try again.',
      errors: {},
    };
  } finally {
    clearTimeout(timer);
  }
}
