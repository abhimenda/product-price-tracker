import fs from 'fs/promises';
import { scrapeProduct } from './scraper.js';
import { sendAlerts } from './notifier.js';

const PRODUCTS_FILE = 'products.json';
const HISTORY_FILE = 'price-history.json';

/**
 * Loads products from JSON file
 */
async function loadProducts() {
  try {
    const data = await fs.readFile(PRODUCTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      // File doesn't exist, create it with empty array
      await fs.writeFile(PRODUCTS_FILE, JSON.stringify([], null, 2));
      return [];
    }
    throw error;
  }
}

/**
 * Loads price history from JSON file
 */
async function loadPriceHistory() {
  try {
    const data = await fs.readFile(HISTORY_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      // File doesn't exist, create it with empty object
      await fs.writeFile(HISTORY_FILE, JSON.stringify({}, null, 2));
      return {};
    }
    throw error;
  }
}

/**
 * Saves price history
 */
async function savePriceHistory(history) {
  await fs.writeFile(HISTORY_FILE, JSON.stringify(history, null, 2));
}

/**
 * Checks a single product's price
 */
async function checkProduct(product) {
  try {
    console.log(`\n🔍 Checking: ${product.name}`);
    console.log(`   URL: ${product.url}`);
    console.log(`   Target Price: ₹${product.targetPrice}`);
    
    // Scrape current price
    const result = await scrapeProduct(product.url, product.platform);
    
    console.log(`   Current Price: ₹${result.price}`);
    console.log(`   Product Name: ${result.productName}`);
    
    // Load and update price history
    const history = await loadPriceHistory();
    if (!history[product.id]) {
      history[product.id] = [];
    }
    
    history[product.id].push({
      price: result.price,
      timestamp: new Date().toISOString(),
      productName: result.productName
    });
    
    // Keep only last 100 entries per product
    if (history[product.id].length > 100) {
      history[product.id] = history[product.id].slice(-100);
    }
    
    await savePriceHistory(history);
    
    // Check if price dropped below target
    if (result.price <= product.targetPrice) {
      console.log(`   ⚠️  PRICE ALERT! Current price (₹${result.price}) is below target (₹${product.targetPrice})`);
      
      // Send alerts
      await sendAlerts(product, result.price, product.targetPrice);
      
      return {
        product,
        currentPrice: result.price,
        targetPrice: product.targetPrice,
        alert: true
      };
    } else {
      const difference = result.price - product.targetPrice;
      console.log(`   ℹ️  Price is ₹${difference.toFixed(2)} above target`);
      
      return {
        product,
        currentPrice: result.price,
        targetPrice: product.targetPrice,
        alert: false
      };
    }
  } catch (error) {
    console.error(`   ❌ Error checking ${product.name}:`, error.message);
    return {
      product,
      error: error.message
    };
  }
}

/**
 * Checks all products
 */
export async function checkAllProducts() {
  console.log('🚀 Starting price check...');
  console.log(`📅 ${new Date().toLocaleString()}`);
  
  const products = await loadProducts();
  
  if (products.length === 0) {
    console.log('⚠️  No products found in products.json');
    console.log('   Add products to track by editing products.json');
    return;
  }
  
  console.log(`\n📦 Found ${products.length} product(s) to check\n`);
  
  const results = [];
  
  for (const product of products) {
    const result = await checkProduct(product);
    results.push(result);
    
    // Add delay between requests to avoid being blocked
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 Summary:');
  const alerts = results.filter(r => r.alert).length;
  const errors = results.filter(r => r.error).length;
  const success = results.filter(r => !r.error && !r.alert).length;
  
  console.log(`   ✅ Successful checks: ${success}`);
  console.log(`   ⚠️  Price alerts: ${alerts}`);
  console.log(`   ❌ Errors: ${errors}`);
  console.log('='.repeat(50));
  
  return results;
}

