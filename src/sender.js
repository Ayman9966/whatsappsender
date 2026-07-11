const SheetsClient = require('./sheets');
const WhatsAppSender = require('./whatsapp');
const config = require('./config');

class AutoSender {
  constructor() {
    this.sheets = new SheetsClient();
    this.whatsapp = new WhatsAppSender();
    this.isRunning = false;
    this.stats = {
      totalSent: 0,
      totalFailed: 0,
      lastRun: null,
      currentBatch: 0
    };
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  getRandomDelay() {
    const min = config.randomDelayMin;
    const max = config.randomDelayMax;
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  processTemplate(template, data) {
    let message = template;

    // Replace {name} with the name field
    if (data.name) {
      message = message.replace(/\{name\}/gi, data.name);
    }

    // Replace any other {field} patterns
    Object.keys(data).forEach(key => {
      const regex = new RegExp(`\{${key}\}`, 'gi');
      message = message.replace(regex, data[key]);
    });

    return message;
  }

  async sendBatch() {
    if (!this.whatsapp.isReady) {
      console.log('[Sender] WhatsApp not ready, skipping batch...');
      return;
    }

    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('📋 STARTING NEW BATCH');
    console.log('═══════════════════════════════════════════════════════════');

    const pendingMessages = await this.sheets.getPendingMessages();

    if (pendingMessages.length === 0) {
      console.log('[Sender] No pending messages. Waiting for next cycle...');
      return;
    }

    // Limit batch size
    const batch = pendingMessages.slice(0, config.maxBatchSize);
    this.stats.currentBatch = batch.length;

    console.log(`[Sender] Processing ${batch.length} message(s)...\n`);

    for (let i = 0; i < batch.length; i++) {
      const row = batch[i];
      const rowNum = row.__rowNum__;

      console.log(`\n─── Message ${i + 1}/${batch.length} ───`);
      console.log(`   Name: ${row.name}`);
      console.log(`   Phone: ${row.phone}`);

      // Process template
      const message = this.processTemplate(row.message_template || row.message || '', row);
      console.log(`   Message: ${message.substring(0, 60)}${message.length > 60 ? '...' : ''}`);

      try {
        // Send via WhatsApp
        const result = await this.whatsapp.sendMessage(row.phone, message);

        if (result.success) {
          console.log(`   ✅ SENT (ID: ${result.messageId})`);
          await this.sheets.updateRow(rowNum, 'sent', `Sent at ${new Date().toISOString()} | MsgID: ${result.messageId}`);
          this.stats.totalSent++;
        } else {
          console.log(`   ❌ FAILED: ${result.error}`);
          await this.sheets.updateRow(rowNum, 'failed', result.error);
          this.stats.totalFailed++;
        }
      } catch (error) {
        console.log(`   ❌ ERROR: ${error.message}`);
        await this.sheets.updateRow(rowNum, 'failed', error.message);
        this.stats.totalFailed++;
      }

      // Delay between messages (except last one)
      if (i < batch.length - 1) {
        const delay = this.getRandomDelay();
        console.log(`   ⏳ Waiting ${delay}ms before next message...`);
        await this.sleep(delay);
      }
    }

    this.stats.lastRun = new Date();
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log(`📊 BATCH COMPLETE — Sent: ${this.stats.totalSent}, Failed: ${this.stats.totalFailed}`);
    console.log('═══════════════════════════════════════════════════════════\n');
  }

  async start() {
    if (this.isRunning) {
      console.log('[Sender] Already running');
      return;
    }

    this.isRunning = true;
    console.log('\n');
    console.log('╔══════════════════════════════════════════════════════════════╗');
    console.log('║           🤖 WHATSAPP AUTO SENDER STARTED                  ║');
    console.log('╠══════════════════════════════════════════════════════════════╣');
    console.log(`║  Sheets API: ${config.sheetsApiUrl.substring(0, 40)}...`);
    console.log(`║  Send Interval: ${config.sendInterval}ms`);
    console.log(`║  Random Delay: ${config.randomDelayMin}-${config.randomDelayMax}ms`);
    console.log(`║  Max Batch: ${config.maxBatchSize}`);
    console.log('╚══════════════════════════════════════════════════════════════╝\n');

    // Initialize WhatsApp
    await this.whatsapp.initialize();

    // Start the loop
    console.log('[Sender] Starting main loop...\n');

    while (this.isRunning) {
      await this.sendBatch();

      if (this.isRunning) {
        console.log(`[Sender] Sleeping for ${config.sendInterval}ms...\n`);
        await this.sleep(config.sendInterval);
      }
    }
  }

  stop() {
    this.isRunning = false;
    console.log('[Sender] Stopping...');
  }

  getStats() {
    return {
      ...this.stats,
      isRunning: this.isRunning,
      whatsappStatus: this.whatsapp.getStatus()
    };
  }
}

module.exports = AutoSender;
