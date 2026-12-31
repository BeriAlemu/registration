/**
 * Local file storage for development only (data/registrations.jsonl).
 * Used when Google Sheets is not configured and the app runs through server.js.
 * Serverless hosts have read-only disks, so it is disabled in production.
 */
const fs = require('fs');
const path = require('path');

const FILE = process.env.LOCAL_STORAGE_FILE || path.join(__dirname, '..', '..', 'data', 'registrations.jsonl');

// Serialise writes so two requests cannot interleave.
let queue = Promise.resolve();

function readAll() {
  if (!fs.existsSync(FILE)) return [];
  return fs
    .readFileSync(FILE, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}

function saveToLocalFile(reg) {
  const job = queue.then(() => {
    const rows = readAll();
    if (rows.some((r) => r.submissionId === reg.submissionId)) return { duplicate: 'submission' };
    if (rows.some((r) => r.phone === reg.phone && r.teamName === reg.teamName)) return { duplicate: 'phone-team' };
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.appendFileSync(FILE, JSON.stringify(reg) + '\n'); // append only: never overwrites
    return { duplicate: null, row: rows.length + 1 };
  });
  queue = job.catch(() => {});
  return job;
}

module.exports = { saveToLocalFile, LOCAL_FILE: FILE };
