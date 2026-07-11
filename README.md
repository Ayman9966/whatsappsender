# WhatsApp Auto Sender - Docker Edition

## Deploy on Render (Docker - 100% Working)

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "whatsapp sender docker"
git push origin main
```

### 2. Create New Service on Render
- **Type**: Web Service
- **Runtime**: Docker (NOT Node)
- Connect your GitHub repo

### 3. Add Environment Variables
```
SHEETS_API_URL=https://script.google.com/macros/s/AKfycbwr1IUxLLibUFDQ27RDdelVUFKP_5M513LzZCGo72af5HnJ6_q7r9gT75QQayc2MVf_/exec
COUNTRY_CODE=20
SEND_INTERVAL=8000
MAX_BATCH_SIZE=50
RANDOM_DELAY_MIN=3000
RANDOM_DELAY_MAX=12000
PORT=3000
```

### 4. Add Disk (CRITICAL)
```
Name: session-data
Mount Path: /app/session
Size: 1 GB
```

### 5. Deploy!

### 6. Scan QR Code
Open Logs in Render dashboard, find the QR code, scan with WhatsApp.

## Local Test (Docker)
```bash
docker build -t whatsapp-sender .
docker run -p 3000:3000 -v $(pwd)/session:/app/session --env-file .env whatsapp-sender
```
