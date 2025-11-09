import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

const PRODUCTS_FILE = 'products.json';
const HISTORY_FILE = 'price-history.json';

// Middleware
app.use(express.json());
app.use(express.static('public'));

/**
 * Load products from JSON file
 */
async function loadProducts() {
  try {
    const data = await fs.readFile(PRODUCTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await fs.writeFile(PRODUCTS_FILE, JSON.stringify([], null, 2));
      return [];
    }
    throw error;
  }
}

/**
 * Load price history from JSON file
 */
async function loadPriceHistory() {
  try {
    const data = await fs.readFile(HISTORY_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await fs.writeFile(HISTORY_FILE, JSON.stringify({}, null, 2));
      return {};
    }
    throw error;
  }
}

// API Routes

// Get all products
app.get('/api/products', async (req, res) => {
  try {
    const products = await loadProducts();
    const history = await loadPriceHistory();
    
    // Add latest price to each product
    const productsWithPrice = products.map(product => {
      const productHistory = history[product.id] || [];
      const latestPrice = productHistory.length > 0 
        ? productHistory[productHistory.length - 1].price 
        : null;
      const priceChange = productHistory.length >= 2
        ? productHistory[productHistory.length - 1].price - productHistory[productHistory.length - 2].price
        : null;
      
      return {
        ...product,
        currentPrice: latestPrice,
        priceChange,
        priceHistoryCount: productHistory.length
      };
    });
    
    res.json(productsWithPrice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single product
app.get('/api/products/:id', async (req, res) => {
  try {
    const products = await loadProducts();
    const product = products.find(p => p.id === req.params.id);
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    const history = await loadPriceHistory();
    const productHistory = history[product.id] || [];
    
    res.json({
      ...product,
      priceHistory: productHistory
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get price history for a product
app.get('/api/products/:id/history', async (req, res) => {
  try {
    const history = await loadPriceHistory();
    const productHistory = history[req.params.id] || [];
    
    res.json(productHistory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get statistics
app.get('/api/stats', async (req, res) => {
  try {
    const products = await loadProducts();
    const history = await loadPriceHistory();
    
    const stats = {
      totalProducts: products.length,
      totalPriceChecks: Object.values(history).reduce((sum, arr) => sum + arr.length, 0),
      productsWithAlerts: products.filter(p => {
        const productHistory = history[p.id] || [];
        if (productHistory.length === 0) return false;
        const latestPrice = productHistory[productHistory.length - 1].price;
        return latestPrice <= p.targetPrice;
      }).length,
      platforms: {}
    };
    
    // Count by platform
    products.forEach(p => {
      stats.platforms[p.platform] = (stats.platforms[p.platform] || 0) + 1;
    });
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add new product
app.post('/api/products', async (req, res) => {
  try {
    const products = await loadProducts();
    const newProduct = {
      id: req.body.id || `product-${Date.now()}`,
      name: req.body.name,
      url: req.body.url,
      targetPrice: parseFloat(req.body.targetPrice),
      platform: req.body.platform
    };
    
    // Validate
    if (!newProduct.name || !newProduct.url || !newProduct.targetPrice || !newProduct.platform) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Check if ID already exists
    if (products.find(p => p.id === newProduct.id)) {
      return res.status(400).json({ error: 'Product ID already exists' });
    }
    
    products.push(newProduct);
    await fs.writeFile(PRODUCTS_FILE, JSON.stringify(products, null, 2));
    
    res.json(newProduct);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update product
app.put('/api/products/:id', async (req, res) => {
  try {
    const products = await loadProducts();
    const index = products.findIndex(p => p.id === req.params.id);
    
    if (index === -1) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    products[index] = {
      ...products[index],
      ...req.body,
      id: req.params.id // Ensure ID doesn't change
    };
    
    await fs.writeFile(PRODUCTS_FILE, JSON.stringify(products, null, 2));
    res.json(products[index]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete product
app.delete('/api/products/:id', async (req, res) => {
  try {
    const products = await loadProducts();
    const filtered = products.filter(p => p.id !== req.params.id);
    
    if (filtered.length === products.length) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    await fs.writeFile(PRODUCTS_FILE, JSON.stringify(filtered, null, 2));
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
export function startServer() {
  app.listen(PORT, () => {
    console.log(`\n🌐 Web interface running at http://localhost:${PORT}`);
    console.log(`📊 View your tracked products and price trends\n`);
  });
}

// Export app for testing
export { app };


