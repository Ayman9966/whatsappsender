const dotenv = require('dotenv');
dotenv.config();

module.exports = {
  sheetsApiUrl: process.env.SHEETS_API_URL || '',
  sendInterval: parseInt(process.env.SEND_INTERVAL) || 8000,
  maxBatchSize: parseInt(process.env.MAX_BATCH_SIZE) || 50,
  randomDelayMin: parseInt(process.env.RANDOM_DELAY_MIN) || 3000,
  randomDelayMax: parseInt(process.env.RANDOM_DELAY_MAX) || 12000,
  port: parseInt(process.env.PORT) || 3000,
  sessionPath: process.env.SESSION_PATH || '/app/session',
  countryCode: process.env.COUNTRY_CODE || '20',
  puppeteerExecutablePath: process.env.PUPPETEER_EXECUTABLE_PATH || '/usr/bin/chromium',
};
