const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const config = require('./config');

class WhatsAppSender {
  constructor() {
    this.client = null;
    this.isReady = false;
    this.isAuthenticated = false;
    this.qrCode = null;
  }

  async initialize() {
    return new Promise((resolve, reject) => {
      console.log('[WhatsApp] Initializing client...');
      console.log('[WhatsApp] Using Chromium at:', config.puppeteerExecutablePath);

      this.client = new Client({
        authStrategy: new LocalAuth({
          dataPath: config.sessionPath
        }),
        puppeteer: {
          headless: true,
          executablePath: config.puppeteerExecutablePath,
          args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--single-process',
            '--disable-gpu',
            '--disable-extensions',
            '--disable-default-apps',
            '--disable-sync',
            '--disable-translate',
            '--memory-pressure-off',
            '--max-old-space-size=4096'
          ]
        },
        takeoverOnConflict: true,
        takeoverTimeoutMs: 0
      });

      this.client.on('qr', (qr) => {
        this.qrCode = qr;

        // Print QR in multiple formats for Render logs
        console.log('\n');
        console.log('╔══════════════════════════════════════════════════════════════╗');
        console.log('║                    📱 SCAN QR CODE NOW                       ║');
        console.log('║                                                              ║');
        console.log('║  1. Open WhatsApp on your phone                              ║');
        console.log('║  2. Go to: Settings → Linked Devices → Link a Device         ║');
        console.log('║  3. Scan the QR code below                                   ║');
        console.log('╚══════════════════════════════════════════════════════════════╝');
        console.log('\n');

        // Print QR as text in terminal
        qrcode.generate(qr, { small: true });

        console.log('\n');
        console.log('═══════════════════════════════════════════════════════════════');
        console.log('QR CODE STRING (copy this if terminal QR doesnt work):');
        console.log(qr);
        console.log('═══════════════════════════════════════════════════════════════');
        console.log('\n');
      });

      this.client.on('authenticated', () => {
        console.log('[WhatsApp] ✅ Authenticated successfully');
        this.isAuthenticated = true;
      });

      this.client.on('auth_failure', (msg) => {
        console.error('[WhatsApp] ❌ Auth failure:', msg);
        this.isAuthenticated = false;
      });

      this.client.on('ready', () => {
        console.log('[WhatsApp] ✅ Client is ready!');
        this.isReady = true;
        this.qrCode = null;
        resolve();
      });

      this.client.on('disconnected', (reason) => {
        console.log('[WhatsApp] ⚠️ Disconnected:', reason);
        this.isReady = false;
        this.isAuthenticated = false;
      });

      this.client.initialize().catch((err) => {
        console.error('[WhatsApp] Initialization error:', err.message);
        reject(err);
      });

      // Timeout after 5 minutes
      setTimeout(() => {
        if (!this.isReady) {
          console.error('[WhatsApp] ⏰ Timeout: QR code was not scanned within 5 minutes');
          reject(new Error('WhatsApp initialization timed out. Please scan QR code within 5 minutes.'));
        }
      }, 300000);
    });
  }

  formatPhoneNumber(phone) {
    let cleaned = phone.toString().replace(/\D/g, '');

    if (cleaned.startsWith('0')) {
      cleaned = config.countryCode + cleaned.substring(1);
    }

    if (!cleaned.startsWith(config.countryCode)) {
      cleaned = config.countryCode + cleaned;
    }

    return `${cleaned}@c.us`;
  }

  async sendMessage(phone, message) {
    if (!this.isReady) {
      throw new Error('WhatsApp client is not ready');
    }

    const chatId = this.formatPhoneNumber(phone);

    try {
      const isRegistered = await this.client.isRegisteredUser(chatId);

      if (!isRegistered) {
        return { success: false, error: 'Phone number not registered on WhatsApp' };
      }

      const response = await this.client.sendMessage(chatId, message);

      return { 
        success: true, 
        messageId: response.id._serialized,
        timestamp: response.timestamp
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getStatus() {
    return {
      isReady: this.isReady,
      isAuthenticated: this.isAuthenticated,
      hasQrCode: !!this.qrCode
    };
  }

  async destroy() {
    if (this.client) {
      await this.client.destroy();
      this.isReady = false;
      this.isAuthenticated = false;
    }
  }
}

module.exports = WhatsAppSender;
