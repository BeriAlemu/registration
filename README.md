# 5 Kilo Fellowship: Team Preference

A one-page site where students explore the eight teams and send their preference for one or two of them.
Each preference is **saved to Google Sheets first**, then a **Telegram message** is sent to you.

Built with **React + Vite** for the page, and a small dependency-free Node backend for the API.

```
index.html, src/   the React app
  src/App.jsx              page layout and shared state (chosen teams)
  src/components/          Nav, Hero (HangingOrnaments), About, Teams, Register, ChristmasBand, Footer, Snowfall
  src/data/teams.jsx       team names, descriptions, meeting times, contacts, icons
  src/lib/registration.js  client-side validation + API call
  src/styles.css           all styles
public/assets/     logo files and the Christmas artwork
scripts/art/       draws the hero artwork and the "Merry Christmas" lettering
api/register.js    POST /api/register (serverless function on Vercel)
lib/               server: validation, Google Sheets, Telegram, registration logic
google-apps-script/Code.gs   paste into your Google Sheet (stores the rows)
server.js          production Node server (serves dist/ + the API)
scripts/           setup checks for Telegram and Sheets
test/              backend tests (npm test)
```

Node 18 or newer.

## Run it locally

```bash
npm install
cp .env.example .env        # then fill in the values below
npm run dev                 # React app + API at http://localhost:5173
npm test                    # backend tests
npm run build && npm start  # production build at http://localhost:3000
```

`npm run dev` runs the real `/api/register` handler inside Vite's dev server and prints whether storage and Telegram are switched on.
To try the form before Google Sheets is set up, put `ALLOW_LOCAL_STORAGE=true` in `.env`:
rows then go to `data/registrations.jsonl`. Never use that on the live site.
With no storage at all, the form refuses registrations and says so. It never pretends to save.

---

## 1. Google Sheets (where registrations are stored)

1. Create a new Google Sheet, for example **5 Kilo Team Registrations**. Keep it private.
2. In the sheet, open **Extensions → Apps Script**.
3. Delete the sample code, paste all of [google-apps-script/Code.gs](google-apps-script/Code.gs), and press **Save**.
4. Make a secret: a long random string, for example from `node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"`.
5. In Apps Script, open **Project Settings** (gear icon) → **Script properties** → **Add script property**:
   - Property: `SHARED_SECRET`
   - Value: your secret
6. Back in the editor, choose the `setup` function in the toolbar and press **Run**. Accept the permissions. A **Registrations** tab with the header row appears:
   `Full Name | Phone Number | Selected Team | Registration Date | Submission ID | Registered At (UTC)`
7. **Deploy → New deployment** → type **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
   Press **Deploy** and copy the **Web app URL** (it ends in `/exec`).
8. Put the values in `.env` (or your host's environment variables):
   ```
   GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/XXXX/exec
   GOOGLE_SHEETS_SECRET=the-same-secret-as-step-5
   ```
9. Check it: `npm run check:sheets -- --write` writes one TEST row. Delete it afterwards.

"Anyone" only means the URL can be called. Without the secret the script writes nothing, and the sheet itself stays private.
If you edit `Code.gs` later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.

## 2. Telegram notifications

**Create the bot**
1. In Telegram, open **@BotFather** and send `/newbot`.
2. Choose a name (e.g. *5 Kilo Registrations*) and a username ending in `bot` (e.g. `fivekilo_reg_bot`).
3. BotFather replies with a token like `123456789:AAF...`. That is `TELEGRAM_BOT_TOKEN`. Keep it secret.

**Find your chat id**
1. Open your new bot (link from BotFather), press **Start**, and send it any message.
2. Put the token in `.env` and run `npm run check:telegram`. It lists the chats that messaged the bot, e.g. `123456789   Your Name`.
   (Or open `https://api.telegram.org/bot<TOKEN>/getUpdates` in a browser and find `"chat":{"id":...}`.)
3. That number is `TELEGRAM_CHAT_ID`.
   - To notify a **leaders' group**, add the bot to the group, send a message there, and run the check again. Group ids are negative, like `-1001234567890`.
   - Several recipients: separate ids with commas: `TELEGRAM_CHAT_ID=123456789,-1001234567890`.
4. Run `npm run check:telegram` again: it sends a test notification.

The message looks like this:

```
NEW TEAM PREFERENCE

Full Name: Hanna Tesfaye
Phone Number: +251912345678
Preferred Team(s): Choir Team, Prayer Team
Date: Sat, 26 Dec 2026, 10:42 am (EAT)
```

## 3. Environment variables

| Name | Required | What it is |
|---|---|---|
| `GOOGLE_SHEETS_WEBHOOK_URL` | yes | Apps Script web app URL ending in `/exec` |
| `GOOGLE_SHEETS_SECRET` | yes | Same value as the script property `SHARED_SECRET` |
| `TELEGRAM_BOT_TOKEN` | for alerts | Token from @BotFather |
| `TELEGRAM_CHAT_ID` | for alerts | Your chat id; several separated by commas |
| `ALLOW_LOCAL_STORAGE` | no | `true` = save to a local file when Sheets is not set (development only) |
| `PORT` | no | Port for `server.js` (default 3000) |

These are read only on the server. Nothing secret is ever sent to the browser.

## 4. Put it online

**Vercel (free, easiest):**
1. Push this folder to a GitHub repository (`.env` is git-ignored).
2. On vercel.com: **Add New → Project**, import the repo. `vercel.json` already sets the Vite build (`npm run build` → `dist/`), and Vercel turns `api/register.js` into `/api/register`.
3. **Settings → Environment Variables**: add the four variables above, then **Redeploy**.
4. Open the site, register once with your own number, and check that a row and a Telegram message arrive.

**Any Node host** (Render, Railway, a VPS): build command `npm install && npm run build`, start command `npm start`, and set the same environment variables.

## How a submission is handled

1. The browser checks name, phone (`09…`, `07…`, `+2519…`, `+2517…`) and team (one or two), then sends them with a random submission id.
2. The server checks everything again.
3. The row is saved to Google Sheets. If that fails, the visitor sees an error and can retry. Nothing is reported as saved.
4. Only after the save succeeds is the Telegram message sent. If Telegram fails, the registration is still kept and the failure is logged.

Duplicates are stopped in three places: the button is locked while sending; a repeat of the same submission id (double click, network retry) is answered without a second row or message; and the same phone number with the same choice of teams is refused with a friendly message. Sending a different choice adds a new row.
Two chosen teams are saved together in the Selected Team column, e.g. `Choir Team, Prayer Team`.
There is also a hidden honeypot field against spam bots and a light per-IP rate limit.

## Editing content

- Team names, descriptions, meeting times, contacts and icons: [src/data/teams.jsx](src/data/teams.jsx). If you add or rename a team, update [lib/teams.js](lib/teams.js) too (the server's list).
- Hanging team baubles in the hero (positions, colours): [src/components/HangingOrnaments.jsx](src/components/HangingOrnaments.jsx).
- Christmas look: the snow is [src/components/Snowfall.jsx](src/components/Snowfall.jsx) and the "Merry Christmas" band is [src/components/ChristmasBand.jsx](src/components/ChristmasBand.jsx). After the season, remove `<Snowfall />` and `<ChristmasBand />` from [src/App.jsx](src/App.jsx) and change the "Merry Christmas" texts in Hero.jsx.
- Artwork: the gate, mountains and lettering are drawn by [scripts/art/scene.html](scripts/art/scene.html). After changing it, run `node scripts/art/render.js` (needs Chrome).
- Logo: `public/assets/logo-dark.png` / `logo-light.png` were made from the small poster logo. Replace them with a larger original when you have one.

## Still to confirm with the leaders

- Contact links for the footer (Telegram, Instagram, phone): there is a placeholder comment in `index.html`
