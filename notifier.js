import nodemailer from 'nodemailer';
import TelegramBot from 'node-telegram-bot-api';
import dotenv from 'dotenv';

dotenv.config();

// Initialize Telegram bot if token is provided
let telegramBot = null;
if (process.env.TELEGRAM_BOT_TOKEN) {
  telegramBot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: false });
}

/**
 * Sends email notification when price drops
 */
export async function sendEmailAlert(product, currentPrice, targetPrice) {
  const emailConfig = {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  };

  // Check if email is configured
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('Email not configured. Skipping email alert.');
    return false;
  }

  try {
    const transporter = nodemailer.createTransport(emailConfig);

    const mailOptions = {
      from: `"Price Tracker" <${process.env.EMAIL_USER}>`,
      to: process.env.ALERT_EMAIL || process.env.EMAIL_USER,
      subject: `💰 Price Drop Alert: ${product.name}`,
      html: `
        <h2>Price Drop Alert!</h2>
        <p><strong>Product:</strong> ${product.name}</p>
        <p><strong>Current Price:</strong> ₹${currentPrice}</p>
        <p><strong>Target Price:</strong> ₹${targetPrice}</p>
        <p><strong>Savings:</strong> ₹${(targetPrice - currentPrice).toFixed(2)}</p>
        <p><strong>URL:</strong> <a href="${product.url}">${product.url}</a></p>
        <p><strong>Platform:</strong> ${product.platform}</p>
        <hr>
        <p><em>This is an automated message from Price Tracker</em></p>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error('❌ Failed to send email:', error.message);
    return false;
  }
}

/**
 * Sends Telegram notification when price drops using node-telegram-bot-api
 */
export async function sendTelegramAlert(product, currentPrice, targetPrice) {
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!telegramBot || !chatId) {
    console.log('Telegram not configured. Skipping Telegram alert.');
    return false;
  }

  try {
    const savings = (targetPrice - currentPrice).toFixed(2);
    const message = `💰 *Price Drop Alert!*\n\n` +
      `*Product:* ${product.name}\n` +
      `*Current Price:* ₹${currentPrice}\n` +
      `*Target Price:* ₹${targetPrice}\n` +
      `*Savings:* ₹${savings}\n` +
      `*Platform:* ${product.platform}\n` +
      `*URL:* ${product.url}`;

    await telegramBot.sendMessage(chatId, message, {
      parse_mode: 'Markdown',
      disable_web_page_preview: false
    });

    console.log('✅ Telegram alert sent successfully');
    return true;
  } catch (error) {
    console.error('❌ Failed to send Telegram alert:', error.message);
    return false;
  }
}

/**
 * Sends all configured alerts
 */
export async function sendAlerts(product, currentPrice, targetPrice) {
  const results = {
    email: false,
    telegram: false
  };

  // Send email alert
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    results.email = await sendEmailAlert(product, currentPrice, targetPrice);
  }

  // Send Telegram alert
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    results.telegram = await sendTelegramAlert(product, currentPrice, targetPrice);
  }

  return results;
}

