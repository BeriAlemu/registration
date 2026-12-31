const { TEAMS, MAX_TEAMS } = require('./teams');

// Ethiopian mobile numbers: 09XXXXXXXX, 07XXXXXXXX, +2519XXXXXXXX, +2517XXXXXXXX
const PHONE_RE = /^(\+251|0)[79]\d{8}$/;
const SUBMISSION_ID_RE = /^[A-Za-z0-9-]{8,64}$/;

function cleanPhone(raw) {
  let p = String(raw || '').replace(/[\s\-().]/g, '');
  if (/^251[79]\d{8}$/.test(p)) p = '+' + p; // "2519..." without the plus
  return p;
}

/** Store every number in one form so duplicates are easy to spot: +2519XXXXXXXX */
function normalizePhone(p) {
  return p.startsWith('0') ? '+251' + p.slice(1) : p;
}

function cleanName(raw) {
  return String(raw || '').replace(/\s+/g, ' ').trim();
}

/**
 * Validates an incoming team preference payload.
 * Returns { ok: true, value } or { ok: false, errors: { field: message } }.
 */
function validateRegistration(body) {
  const errors = {};
  const input = body && typeof body === 'object' ? body : {};

  const fullName = cleanName(input.fullName);
  if (fullName.length < 3) errors.fullName = 'Please enter your full name (at least 3 characters).';
  else if (fullName.length > 80) errors.fullName = 'Name is too long (80 characters max).';
  else if (!/\p{L}/u.test(fullName)) errors.fullName = 'Please enter a real name.';

  const phone = cleanPhone(input.phone);
  if (!phone) errors.phone = 'Please enter your phone number.';
  else if (!PHONE_RE.test(phone)) errors.phone = 'Use an Ethiopian mobile number, e.g. 0912345678 or +251912345678.';

  // `team` (a single id) is what pages loaded before two choices were allowed still send.
  const chosen = [...new Set((Array.isArray(input.teams) ? input.teams : [input.team]).filter(Boolean).map(String))];
  if (!chosen.length) errors.teams = 'Please choose at least one team.';
  else if (chosen.length > MAX_TEAMS) errors.teams = `Please choose no more than ${MAX_TEAMS} teams.`;
  else if (!chosen.every((id) => Object.prototype.hasOwnProperty.call(TEAMS, id))) errors.teams = 'Please choose from the listed teams.';
  // Always in list order, so the same two teams picked the other way round count as a duplicate.
  const teams = Object.keys(TEAMS).filter((id) => chosen.includes(id));

  const submissionId = String(input.submissionId || '');
  if (!SUBMISSION_ID_RE.test(submissionId)) errors.submissionId = 'Missing submission id. Please reload the page.';

  if (Object.keys(errors).length) return { ok: false, errors };

  return {
    ok: true,
    value: {
      fullName,
      phone: normalizePhone(phone),
      teams,
      teamName: teams.map((id) => TEAMS[id]).join(', '),
      submissionId,
    },
  };
}

module.exports = { validateRegistration, PHONE_RE, cleanPhone, normalizePhone };
