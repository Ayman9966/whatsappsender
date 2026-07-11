const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const config = require('./config');

puppeteer.use(StealthPlugin());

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

      this.client = new Client({
        authStrategy: new LocalAuth({
          dataPath: config.sessionPath
        }),
        puppeteer: {
          headless: true,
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
          ],
          executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined
        },
        takeoverOnConflict: true,
        takeoverTimeoutMs: 0
      });

      this.client.on('qr', (qr) => {
        this.qrCode = qr;
        console.log('\n╔══════════════════════════════════════════════════════════════╗');
        console.log('║  SCAN THIS QR CODE WITH YOUR WHATSAPP                        ║');
        console.log('║  Open WhatsApp → Settings → Linked Devices → Link Device   ║');
        console.log('╚══════════════════════════════════════════════════════════════╝\n');
        qrcode.generate(qr, { small: true });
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

      this.client.on('message', async (msg) => {
        // Optional: handle incoming messages
        if (msg.body === '!ping') {
          await msg.reply('pong');
        }
      });

      this.client.initialize().catch(reject);

      // Timeout after 5 minutes if not ready
      setTimeout(() => {
        if (!this.isReady) {
          reject(new Error('WhatsApp initialization timed out. Please scan QR code.'));
        }
      }, 300000);
    });
  }

  formatPhoneNumber(phone) {
    // Remove any non-digit characters
    let cleaned = phone.toString().replace(/\D/g, '');

    // Remove leading zero if present and add country code
    if (cleaned.startsWith('0')) {
      cleaned = config.countryCode + cleaned.substring(1);
    }

    // Add country code if not present
    if (!cleaned.startsWith(config.countryCode)) {
      cleaned = config.countryCode + cleaned;
    }

    // WhatsApp needs the number in format: countrycodephonenumber@c.us
    return `${cleaned}@c.us`;
  }

  async sendMessage(phone, message) {
    if (!this.isReady) {
      throw new Error('WhatsApp client is not ready');
    }

    const chatId = this.formatPhoneNumber(phone);

    try {
      // Check if number is registered on WhatsApp
      const isRegistered = await this.client.isRegisteredUser(chatId);

      if (!isRegistered) {
        return { success: false, error: 'Phone number not registered on WhatsApp' };
      }

      // Send message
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
