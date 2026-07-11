const AutoSender = require('./sender');
const Dashboard = require('./dashboard');
const config = require('./config');

async function main() {
  const sender = new AutoSender();
  const dashboard = new Dashboard(sender);

  // Start dashboard
  dashboard.start(config.port);

  // Handle graceful shutdown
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

  // Start the sender
  try {
    await sender.start();
  } catch (error) {
    console.error('[Main] Fatal error:', error.message);
    process.exit(1);
  }
}

main();
