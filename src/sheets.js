const axios = require('axios');
const config = require('./config');

class SheetsClient {
  constructor() {
    this.apiUrl = config.sheetsApiUrl;
  }

  async getPendingMessages() {
    try {
      console.log('[Sheets] Fetching pending messages...');
      const response = await axios.get(this.apiUrl, { timeout: 30000 });

      if (response.data && Array.isArray(response.data)) {
        console.log(`[Sheets] Found ${response.data.length} pending messages`);
        return response.data;
      }

      if (response.data && response.data.error) {
        console.error('[Sheets] API Error:', response.data.error);
        return [];
      }

      console.log('[Sheets] No pending messages found');
      return [];
    } catch (error) {
      console.error('[Sheets] Fetch Error:', error.message);
      return [];
    }
  }

  async updateRow(rowNumber, status, note = '') {
    try {
      console.log(`[Sheets] Updating row ${rowNumber} → status: "${status}"`);

      const payload = {
        rowNumber: rowNumber,
        status: status,
        note: note
      };

      const response = await axios.post(this.apiUrl, payload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 30000
      });

      if (response.data && response.data.ok) {
        console.log(`[Sheets] Row ${rowNumber} updated successfully`);
        return true;
      }

      console.error('[Sheets] Update failed:', response.data);
      return false;
    } catch (error) {
      console.error('[Sheets] Update Error:', error.message);
      return false;
    }
  }
}

module.exports = SheetsClient;
