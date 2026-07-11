const express = require('express');

class Dashboard {
  constructor(autoSender) {
    this.app = express();
    this.sender = autoSender;
    this.setupRoutes();
  }

  setupRoutes() {
    this.app.get('/', (req, res) => {
      const stats = this.sender.getStats();
      const status = this.sender.whatsapp.getStatus();
      const qrCode = this.sender.whatsapp.qrCode;

      res.send(`
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>WhatsApp Auto Sender</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', sans-serif; background: #0f0f23; color: #fff; padding: 40px; }
    .container { max-width: 800px; margin: 0 auto; }
    h1 { font-size: 2rem; margin-bottom: 10px; background: linear-gradient(90deg, #25d366, #128c7e); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .subtitle { color: #888; margin-bottom: 30px; }
    .card { background: #1a1a2e; border-radius: 16px; padding: 24px; margin-bottom: 20px; border: 1px solid #2a2a4e; }
    .card h2 { font-size: 1.1rem; color: #aaa; margin-bottom: 16px; text-transform: uppercase; letter-spacing: 1px; }
    .stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px; }
    .stat-box { background: #16213e; padding: 20px; border-radius: 12px; text-align: center; }
    .stat-value { font-size: 2rem; font-weight: bold; color: #25d366; }
    .stat-label { font-size: 0.85rem; color: #888; margin-top: 4px; }
    .status-badge { display: inline-block; padding: 6px 16px; border-radius: 20px; font-size: 0.85rem; font-weight: 600; }
    .status-online { background: #25d36633; color: #25d366; }
    .status-offline { background: #ff444433; color: #ff4444; }
    .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #2a2a4e; }
    .info-row:last-child { border-bottom: none; }
    .info-label { color: #888; }
    .info-value { color: #fff; font-weight: 500; }
    .qr-box { background: #fff; padding: 20px; border-radius: 12px; text-align: center; margin-top: 16px; }
    .qr-box h3 { color: #000; margin-bottom: 10px; }
    .qr-string { background: #f0f0f0; padding: 10px; border-radius: 8px; font-family: monospace; font-size: 0.7rem; color: #333; word-break: break-all; max-height: 100px; overflow-y: auto; }
    .instructions { color: #25d366; margin-top: 10px; font-size: 0.9rem; }
  </style>
  <meta http-equiv="refresh" content="10">
</head>
<body>
  <div class="container">
    <h1>📱 WhatsApp Auto Sender</h1>
    <p class="subtitle">Real-time dashboard for message automation</p>

    ${qrCode ? `
    <div class="card" style="border: 2px solid #25d366;">
      <h2>⚠️ SCAN QR CODE NOW</h2>
      <div class="qr-box">
        <h3>QR Code String (copy to any QR scanner):</h3>
        <div class="qr-string">${qrCode}</div>
        <p class="instructions">Open WhatsApp → Settings → Linked Devices → Link a Device</p>
      </div>
    </div>
    ` : ''}

    <div class="card">
      <h2>Connection Status</h2>
      <div class="info-row">
        <span class="info-label">WhatsApp Ready</span>
        <span class="status-badge ${status.isReady ? 'status-online' : 'status-offline'}">${status.isReady ? '✅ Online' : '❌ Offline'}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Authenticated</span>
        <span class="status-badge ${status.isAuthenticated ? 'status-online' : 'status-offline'}">${status.isAuthenticated ? '✅ Yes' : '❌ No'}</span>
      </div>
      <div class="info-row">
        <span class="info-label">Sender Running</span>
        <span class="status-badge ${stats.isRunning ? 'status-online' : 'status-offline'}">${stats.isRunning ? '🟢 Running' : '🔴 Stopped'}</span>
      </div>
    </div>

    <div class="card">
      <h2>Statistics</h2>
      <div class="stat-grid">
        <div class="stat-box">
          <div class="stat-value">${stats.totalSent}</div>
          <div class="stat-label">Messages Sent</div>
        </div>
        <div class="stat-box">
          <div class="stat-value" style="color: #ff4444;">${stats.totalFailed}</div>
          <div class="stat-label">Failed</div>
        </div>
        <div class="stat-box">
          <div class="stat-value">${stats.currentBatch}</div>
          <div class="stat-label">Current Batch</div>
        </div>
      </div>
    </div>

    <div class="card">
      <h2>Last Run</h2>
      <div class="info-row">
        <span class="info-label">Timestamp</span>
        <span class="info-value">${stats.lastRun ? stats.lastRun.toLocaleString() : 'Never'}</span>
      </div>
    </div>
  </div>
</body>
</html>
      `);
    });

    this.app.get('/api/stats', (req, res) => {
      res.json(this.sender.getStats());
    });
  }

  start(port) {
    this.app.listen(port, () => {
      console.log(`[Dashboard] 🌐 Status dashboard running at http://localhost:${port}`);
    });
  }
}

module.exports = Dashboard;
