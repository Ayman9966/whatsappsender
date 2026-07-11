const { join } = require('path');

/**
 * @type {import("puppeteer").Configuration}
 */
module.exports = {
  // Changes cache location to Render's persistent directory
  cacheDirectory: join(__dirname, '.cache', 'puppeteer'),
};
