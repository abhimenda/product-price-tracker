import cron from 'node-cron';
import { checkAllProducts } from './priceTracker.js';
import { startServer } from './server.js';
import dotenv from 'dotenv';

dotenv.config();

// Start Express server
startServer();

// Check products immediately on startup
console.log('🚀 Price Tracker Started');
console.log('📋 Checking products now...\n');
checkAllProducts().catch(console.error);

// Schedule checks every 6 hours
// Cron format: minute hour day month weekday
// '0 */6 * * *' means: at minute 0 of every 6th hour
cron.schedule('0 */6 * * *', () => {
  console.log('\n⏰ Scheduled check triggered');
  checkAllProducts().catch(console.error);
}, {
  scheduled: true,
  timezone: "Asia/Kolkata"
});

console.log('\n⏰ Scheduled to run every 6 hours');
console.log('💡 Press Ctrl+C to stop\n');

// Keep the process running
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down gracefully...');
  process.exit(0);
});

