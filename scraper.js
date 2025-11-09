import puppeteer from 'puppeteer';

/**
 * Scrapes product price from Amazon
 */
async function scrapeAmazon(url) {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  try {
    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    
    // Wait for price element to load
    await page.waitForSelector('#priceblock_dealprice, #priceblock_ourprice, .a-price-whole, .a-price .a-offscreen', { timeout: 10000 }).catch(() => {});
    
    const priceData = await page.evaluate(() => {
      // Try multiple selectors for Amazon price
      let priceText = null;
      
      // Selector 1: Deal price
      const dealPrice = document.querySelector('#priceblock_dealprice');
      if (dealPrice) priceText = dealPrice.innerText;
      
      // Selector 2: Our price
      if (!priceText) {
        const ourPrice = document.querySelector('#priceblock_ourprice');
        if (ourPrice) priceText = ourPrice.innerText;
      }
      
      // Selector 3: Price whole (new layout)
      if (!priceText) {
        const priceWhole = document.querySelector('.a-price-whole');
        if (priceWhole) priceText = priceWhole.innerText;
      }
      
      // Selector 4: Price with offscreen
      if (!priceText) {
        const priceOffscreen = document.querySelector('.a-price .a-offscreen');
        if (priceOffscreen) priceText = priceOffscreen.innerText;
      }
      
      // Selector 5: Try to find any price element
      if (!priceText) {
        const priceElements = document.querySelectorAll('[data-a-color="price"]');
        for (const el of priceElements) {
          const text = el.innerText || el.textContent;
          if (text && text.includes('₹')) {
            priceText = text;
            break;
          }
        }
      }
      
      // Extract product name
      const productName = document.querySelector('#productTitle')?.innerText?.trim() || 
                         document.querySelector('h1.a-size-large')?.innerText?.trim() || 
                         'Unknown Product';
      
      return { priceText, productName };
    });
    
    if (!priceData.priceText) {
      throw new Error('Price not found on page');
    }
    
    // Extract numeric price
    const priceMatch = priceData.priceText.match(/[\d,]+\.?\d*/);
    if (!priceMatch) {
      throw new Error('Could not extract price number');
    }
    
    const price = parseFloat(priceMatch[0].replace(/,/g, ''));
    
    return {
      price,
      productName: priceData.productName,
      currency: 'INR'
    };
  } finally {
    await browser.close();
  }
}

/**
 * Scrapes product price from Flipkart
 */
async function scrapeFlipkart(url) {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  try {
    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    
    // Wait for price element
    await page.waitForSelector('._30jeq3, ._16Jk6d, [class*="price"]', { timeout: 10000 }).catch(() => {});
    
    const priceData = await page.evaluate(() => {
      let priceText = null;
      
      // Selector 1: Main price
      const mainPrice = document.querySelector('._30jeq3');
      if (mainPrice) priceText = mainPrice.innerText;
      
      // Selector 2: Alternative price selector
      if (!priceText) {
        const altPrice = document.querySelector('._16Jk6d');
        if (altPrice) priceText = altPrice.innerText;
      }
      
      // Selector 3: Generic price search
      if (!priceText) {
        const priceElements = document.querySelectorAll('[class*="price"]');
        for (const el of priceElements) {
          const text = el.innerText || el.textContent;
          if (text && (text.includes('₹') || text.match(/^\d/))) {
            priceText = text;
            break;
          }
        }
      }
      
      // Extract product name
      const productName = document.querySelector('span.B_NuCI')?.innerText?.trim() || 
                         document.querySelector('h1')?.innerText?.trim() || 
                         'Unknown Product';
      
      return { priceText, productName };
    });
    
    if (!priceData.priceText) {
      throw new Error('Price not found on page');
    }
    
    // Extract numeric price
    const priceMatch = priceData.priceText.match(/[\d,]+\.?\d*/);
    if (!priceMatch) {
      throw new Error('Could not extract price number');
    }
    
    const price = parseFloat(priceMatch[0].replace(/,/g, ''));
    
    return {
      price,
      productName: priceData.productName,
      currency: 'INR'
    };
  } finally {
    await browser.close();
  }
}

/**
 * Scrapes product price from eBay
 */
async function scrapeEbay(url) {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  try {
    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    
    // Wait for price element
    await page.waitForSelector('.notranslate, .u-flL.condText, .price', { timeout: 10000 }).catch(() => {});
    
    const priceData = await page.evaluate(() => {
      let priceText = null;
      
      // Selector 1: Main price
      const mainPrice = document.querySelector('.notranslate');
      if (mainPrice) priceText = mainPrice.innerText;
      
      // Selector 2: Alternative selector
      if (!priceText) {
        const altPrice = document.querySelector('.u-flL.condText');
        if (altPrice) priceText = altPrice.innerText;
      }
      
      // Selector 3: Generic price
      if (!priceText) {
        const priceEl = document.querySelector('.price');
        if (priceEl) priceText = priceEl.innerText;
      }
      
      // Extract product name
      const productName = document.querySelector('h1#x-item-title-label')?.innerText?.trim() || 
                         document.querySelector('h1')?.innerText?.trim() || 
                         'Unknown Product';
      
      return { priceText, productName };
    });
    
    if (!priceData.priceText) {
      throw new Error('Price not found on page');
    }
    
    // Extract numeric price (eBay uses $, €, £, etc.)
    const priceMatch = priceData.priceText.match(/[\d,]+\.?\d*/);
    if (!priceMatch) {
      throw new Error('Could not extract price number');
    }
    
    const price = parseFloat(priceMatch[0].replace(/,/g, ''));
    
    // Detect currency
    let currency = 'USD';
    if (priceData.priceText.includes('€')) currency = 'EUR';
    else if (priceData.priceText.includes('£')) currency = 'GBP';
    else if (priceData.priceText.includes('₹')) currency = 'INR';
    
    return {
      price,
      productName: priceData.productName,
      currency
    };
  } finally {
    await browser.close();
  }
}

/**
 * Main scraper function that routes to platform-specific scrapers
 */
export async function scrapeProduct(url, platform) {
  try {
    let result;
    
    switch (platform.toLowerCase()) {
      case 'amazon':
        result = await scrapeAmazon(url);
        break;
      case 'flipkart':
        result = await scrapeFlipkart(url);
        break;
      case 'ebay':
        result = await scrapeEbay(url);
        break;
      default:
        throw new Error(`Unsupported platform: ${platform}`);
    }
    
    return result;
  } catch (error) {
    throw new Error(`Failed to scrape ${platform}: ${error.message}`);
  }
}

