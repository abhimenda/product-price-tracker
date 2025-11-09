import { scrapeProduct } from './scraper.js';

// Test scraper with a single product
async function testScraper() {
  const args = process.argv.slice(2);
  
  if (args.length < 2) {
    console.log('Usage: node test-scraper.js <url> <platform>');
    console.log('Platforms: amazon, flipkart, ebay');
    console.log('\nExample:');
    console.log('  node test-scraper.js "https://www.amazon.in/dp/B08N5WRWNW" amazon');
    process.exit(1);
  }
  
  const url = args[0];
  const platform = args[1];
  
  console.log(`Testing scraper for ${platform}...`);
  console.log(`URL: ${url}\n`);
  
  try {
    const result = await scrapeProduct(url, platform);
    console.log('✅ Success!');
    console.log(`Product Name: ${result.productName}`);
    console.log(`Price: ${result.currency} ${result.price}`);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

testScraper();

