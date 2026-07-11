const AutoSender = require('./sender');
const Dashboard = require('./dashboard');
const config = require('./config');

async function main() {
  const sender = new AutoSender();
  const dashboard = new Dashboard(sender);

  dashboard.start(config.port);

  process.on('SIGINT', async () => {
    console.log('\n\n[Main] Shutting down gracefully...');
    sender.stop();
    await sender.whatsapp.destroy();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    console.log('\n\n[Main] Shutting down gracefully...');
    sender.stop();
    await sender.whatsapp.destroy();
    process.exit(0);
  });

  try {
    await sender.start();
  } catch (error) {
    console.error('[Main] Fatal error:', error.message);
    // Keep alive for retry
    console.log('[Main] Keeping dashboard alive for retry...');
    setInterval(() => {}, 1000);
  }
}

main();
