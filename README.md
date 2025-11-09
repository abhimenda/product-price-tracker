# Product Price Tracker

Track price changes for products from Amazon, Flipkart, and eBay. Get notified via email or Telegram when prices drop below your target price.

## Features

- ✅ Track products from Amazon, Flipkart, and eBay
- ✅ Automatic price checking every 6 hours
- ✅ Email notifications when price drops
- ✅ Telegram bot notifications using node-telegram-bot-api
- ✅ Price history tracking with automatic persistence
- ✅ **Web interface** with Express.js to view all tracked products
- ✅ **Price trend visualization** using Chart.js
- ✅ Add/delete products via web interface
- ✅ Real-time statistics dashboard
- ✅ Easy configuration via JSON file or web UI

## Installation

1. **Clone or download this project**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure products:**
   Edit `products.json` and add products you want to track:
   ```json
   [
     {
       "id": "unique-id-1",
       "name": "Product Name",
       "url": "https://www.amazon.in/dp/PRODUCT_ID",
       "targetPrice": 1000,
       "platform": "amazon"
     }
   ]
   ```

   Supported platforms: `amazon`, `flipkart`, `ebay`

4. **Configure notifications (Optional):**

   Copy `env.example` to `.env`:
   ```bash
   copy env.example .env
   ```
   
   (On Windows PowerShell, you may need to rename `env.example` to `.env.example` first, or create `.env` manually)

   Edit `.env` with your credentials:

   **For Email (Gmail):**
   - Enable 2-factor authentication
   - Generate an App Password: https://myaccount.google.com/apppasswords
   - Add to `.env`:
     ```
     EMAIL_USER=your-email@gmail.com
     EMAIL_PASS=your-app-password
     ALERT_EMAIL=recipient@example.com
     ```

   **For Telegram:**
   - Create a bot with [@BotFather](https://t.me/BotFather)
   - Get your chat ID by messaging [@userinfobot](https://t.me/userinfobot)
   - Add to `.env`:
     ```
     TELEGRAM_BOT_TOKEN=your-bot-token
     TELEGRAM_CHAT_ID=your-chat-id
     ```

## Usage

**Run the tracker:**
```bash
npm start
```

The script will:
- Start the web interface at `http://localhost:3000`
- Check all products immediately
- Continue checking every 6 hours automatically
- Send alerts when prices drop below target

**Access the web interface:**
Open your browser and navigate to `http://localhost:3000`

The web interface allows you to:
- View all tracked products with current prices
- See price trends with interactive charts
- Add new products via form
- Delete products
- View statistics and alerts

**Stop the tracker:**
Press `Ctrl+C`

## File Structure

- `index.js` - Main entry point with scheduling and server startup
- `server.js` - Express.js server with REST API endpoints
- `priceTracker.js` - Core price checking logic
- `scraper.js` - Web scraping for different platforms (Amazon, Flipkart, eBay)
- `notifier.js` - Email and Telegram notifications (using node-telegram-bot-api)
- `products.json` - Product list with URLs and target prices
- `price-history.json` - Automatically created price history
- `public/` - Frontend files
  - `index.html` - Web interface with Chart.js visualization
  - `app.js` - Frontend JavaScript for API interaction

## Example products.json

```json
[
  {
    "id": "laptop-1",
    "name": "MacBook Pro",
    "url": "https://www.amazon.in/dp/B08N5WRWNW",
    "targetPrice": 150000,
    "platform": "amazon"
  },
  {
    "id": "phone-1",
    "name": "iPhone 15",
    "url": "https://www.flipkart.com/product/p/...",
    "targetPrice": 70000,
    "platform": "flipkart"
  }
]
```

## Notes

- The script uses Puppeteer to scrape dynamic content
- It includes delays between requests to avoid being blocked
- Price history is stored in `price-history.json`
- You can configure the schedule in `index.js` (currently every 6 hours)

## Troubleshooting

**Price not found:**
- Website structure may have changed
- Product page might be different
- Check if the URL is correct

**Email not sending:**
- Verify App Password is correct (not regular password)
- Check SMTP settings in `.env`

**Telegram not working:**
- Verify bot token and chat ID are correct
- Make sure you've started a conversation with your bot
- The bot now uses `node-telegram-bot-api` library for better reliability

**Web interface not loading:**
- Make sure port 3000 is not in use
- Check that Express server started successfully
- Try accessing `http://localhost:3000` in your browser

## License

MIT

