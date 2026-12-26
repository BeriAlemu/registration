// npm run check:telegram
// 1. Confirms TELEGRAM_BOT_TOKEN works.
// 2. Lists chat ids of people/groups who recently messaged the bot (to find yours).
// 3. If TELEGRAM_CHAT_ID is set, sends a test notification there.
require('../lib/env').loadEnv();
const { notifyTelegram } = require('../lib/telegram');
const { formatLocal } = require('../lib/register');

const token = process.env.TELEGRAM_BOT_TOKEN;
const api = process.env.TELEGRAM_API_BASE || 'https://api.telegram.org';

(async () => {
  if (!token) return fail('TELEGRAM_BOT_TOKEN is empty. Add it to .env first (see README).');

  const me = await (await fetch(`${api}/bot${token}/getMe`)).json();
  if (!me.ok) return fail(`Token rejected by Telegram: ${me.description}`);
  console.log(`✓ Bot found: @${me.result.username}`);

  const updates = await (await fetch(`${api}/bot${token}/getUpdates`)).json();
  const chats = new Map();
  for (const u of updates.result || []) {
    const c = (u.message || u.channel_post || u.my_chat_member || {}).chat;
    if (c) chats.set(c.id, c.title || [c.first_name, c.last_name].filter(Boolean).join(' ') || c.username);
  }
  if (chats.size) {
    console.log('\nChats that messaged the bot recently (use the number as TELEGRAM_CHAT_ID):');
    for (const [id, name] of chats) console.log(`   ${id}   ${name}`);
  } else {
    console.log(`\n(No recent messages. Open t.me/${me.result.username}, press Start, send "hi", then run this again to see your chat id.)`);
  }

  const chatIds = String(process.env.TELEGRAM_CHAT_ID || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!chatIds.length) return console.log('\nTELEGRAM_CHAT_ID is empty, so no test message was sent.');

  const result = await notifyTelegram(
    { fullName: 'Test Person (ignore)', phone: '+251900000000', teamName: 'Prayer Team', registeredAtLocal: formatLocal(new Date()) },
    { token, chatIds, apiBase: api }
  );
  if (result.errors.length) return fail(`Test message failed: ${result.errors.join('; ')}`);
  console.log(`\n✓ Test notification sent to ${result.sent} chat(s). Check Telegram.`);
})().catch((e) => fail(e.message));

function fail(msg) {
  console.error(`✗ ${msg}`);
  process.exitCode = 1;
}
