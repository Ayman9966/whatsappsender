# 🤖 WhatsApp Auto Sender

Automated WhatsApp message sender that pulls pending messages from Google Sheets and sends them via WhatsApp Web.

## Features

- 📋 **Google Sheets Integration** — Fetches pending messages from your spreadsheet
- 🔄 **Auto-refresh** — Checks for new messages on a configurable interval
- 📝 **Template Processing** — Supports `{name}`, `{phone}`, and any custom field substitution
- 📊 **Status Dashboard** — Web dashboard to monitor sending progress
- 🛡️ **Anti-ban Features** — Random delays between messages, number validation
- ✅ **Status Tracking** — Updates sheet with `sent`/`failed` status and timestamps

## Project Structure

```
whatsapp-sender/
├── src/
│   ├── index.js        # Main entry point
│   ├── config.js       # Configuration loader
│   ├── sheets.js       # Google Sheets API client
│   ├── whatsapp.js     # WhatsApp Web client
│   ├── sender.js       # Auto-sender logic
│   └── dashboard.js    # Web dashboard
├── .env                # Environment variables
├── .env.example        # Example env file
├── package.json
├── render.yaml         # Render.com deployment config
├── Dockerfile          # Docker deployment
└── README.md
```

## Setup

### 1. Google Sheets App Script

Your App Script is already set up. Make sure the sheet has these columns:
- `name` — Recipient name
- `phone` — Phone number (with or without country code)
- `message_template` — Message template with `{name}` placeholders
- `status` — `pending` / `sent` / `failed`
- `note` — Error messages or metadata
- `last_updated` — Auto-populated timestamp

### 2. Local Development

```bash
# Install dependencies
npm install

# Copy env file and edit it
cp .env.example .env
# Edit .env with your Google Sheets API URL

# Run the sender
npm start
```

On first run, a QR code will appear in the terminal. Scan it with WhatsApp:
**Settings → Linked Devices → Link a Device**

### 3. Deploy on Render.com

#### Option A: Using render.yaml (Recommended)

1. Push code to GitHub
2. In Render dashboard, click **"New +" → "Blueprint"**
3. Connect your repo — Render will read `render.yaml`
4. Add environment variables in Render dashboard:
   - `SHEETS_API_URL` — your Google Apps Script URL
   - `COUNTRY_CODE` — your country code (e.g., `20` for Egypt)

#### Option B: Manual Web Service

1. Create new **Web Service** on Render
2. Connect your GitHub repo
3. Set:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Add a **Disk**:
   - Name: `session`
   - Mount Path: `/app/session`
   - Size: 1 GB
5. Add environment variables

#### Option C: Docker

```bash
docker build -t whatsapp-sender .
docker run -p 3000:3000 -v $(pwd)/session:/app/session --env-file .env whatsapp-sender
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `SHEETS_API_URL` | Your Google Apps Script web app URL | *(required)* |
| `SEND_INTERVAL` | Milliseconds between batch checks | `8000` |
| `MAX_BATCH_SIZE` | Max messages per batch | `50` |
| `RANDOM_DELAY_MIN` | Min random delay between messages (ms) | `3000` |
| `RANDOM_DELAY_MAX` | Max random delay between messages (ms) | `12000` |
| `COUNTRY_CODE` | Country code for phone numbers | `20` |
| `SESSION_PATH` | Where to store WhatsApp session | `./session` |
| `PORT` | Dashboard port | `3000` |

## How It Works

1. **Fetch** — Every `SEND_INTERVAL` ms, the app fetches rows with `status = "pending"` from your Google Sheet
2. **Process** — Replaces `{name}` and other placeholders in the message template
3. **Validate** — Checks if the phone number is registered on WhatsApp
4. **Send** — Sends the message with a random delay between each
5. **Update** — Updates the sheet: `status` → `sent` or `failed`, adds `note` and `last_updated`

## Dashboard

Visit `http://localhost:3000` (or your Render URL) to see:
- WhatsApp connection status
- Messages sent/failed count
- Last run timestamp
- Auto-refreshes every 10 seconds

## ⚠️ Important Warnings

1. **This uses unofficial WhatsApp Web automation** — there is a risk of account bans. Use a secondary number, not your main one.
2. **Rate limits** — Don't send too fast. The default delays are conservative.
3. **Cloud IPs** — Running on Render/cloud servers may trigger WhatsApp security. Consider using a residential proxy or running locally.
4. **Session persistence** — On Render, attach a disk at `/app/session` so you don't lose the QR scan on restarts.

## Troubleshooting

| Issue | Solution |
|-------|----------|
| QR code keeps appearing | Check disk is mounted at `/app/session` |
| "Number not registered" | Make sure `COUNTRY_CODE` is correct in `.env` |
| Messages not sending | Check WhatsApp Web is connected and not blocked |
| App Script errors | Verify the sheet name is exactly `Sheet1` |
| Puppeteer errors | Make sure `--no-sandbox` args are set |

## License

MIT — Use at your own risk.
