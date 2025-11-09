// Global state
let products = [];
let charts = {};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    loadStats();
    setupAddProductForm();
    
    // Refresh every 30 seconds
    setInterval(() => {
        loadProducts();
        loadStats();
    }, 30000);
});

// Load products from API
async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        if (!response.ok) throw new Error('Failed to load products');
        
        products = await response.json();
        renderProducts();
        document.getElementById('loading').style.display = 'none';
    } catch (error) {
        showError('Failed to load products: ' + error.message);
        document.getElementById('loading').style.display = 'none';
    }
}

// Load statistics
async function loadStats() {
    try {
        const response = await fetch('/api/stats');
        if (!response.ok) throw new Error('Failed to load stats');
        
        const stats = await response.json();
        document.getElementById('totalProducts').textContent = stats.totalProducts;
        document.getElementById('totalChecks').textContent = stats.totalPriceChecks;
        document.getElementById('alerts').textContent = stats.productsWithAlerts;
    } catch (error) {
        console.error('Failed to load stats:', error);
    }
}

// Render products
function renderProducts() {
    const container = document.getElementById('productsContainer');
    
    if (products.length === 0) {
        container.innerHTML = '<div style="text-align: center; color: white; padding: 40px;">No products tracked yet. Add one above!</div>';
        return;
    }
    
    container.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-header">
                <div>
                    <div class="product-name">${escapeHtml(product.name)}</div>
                    <span class="platform-badge">${product.platform}</span>
                </div>
            </div>
            
            <div class="price-info">
                ${product.currentPrice !== null ? `
                    <div class="current-price">₹${product.currentPrice.toLocaleString('en-IN')}</div>
                    <div class="target-price">Target: ₹${product.targetPrice.toLocaleString('en-IN')}</div>
                    ${product.priceChange !== null ? `
                        <div class="price-change ${product.priceChange > 0 ? 'positive' : product.priceChange < 0 ? 'negative' : 'neutral'}">
                            ${product.priceChange > 0 ? '↑' : product.priceChange < 0 ? '↓' : '→'} 
                            ₹${Math.abs(product.priceChange).toFixed(2)}
                        </div>
                    ` : ''}
                    ${product.currentPrice <= product.targetPrice ? `
                        <div class="alert-badge">🎯 Price Alert! Below Target</div>
                    ` : ''}
                ` : `
                    <div style="color: #999;">No price data yet</div>
                    <div class="target-price">Target: ₹${product.targetPrice.toLocaleString('en-IN')}</div>
                `}
            </div>
            
            <div class="chart-container">
                <canvas id="chart-${product.id}"></canvas>
            </div>
            
            <div class="product-actions">
                <a href="${product.url}" target="_blank" class="btn btn-primary">View Product</a>
                <button onclick="deleteProduct('${product.id}')" class="btn btn-danger">Delete</button>
            </div>
        </div>
    `).join('');
    
    // Load charts for each product
    products.forEach(product => {
        loadProductChart(product.id);
    });
}

// Load price history chart for a product
async function loadProductChart(productId) {
    try {
        const response = await fetch(`/api/products/${productId}/history`);
        if (!response.ok) throw new Error('Failed to load history');
        
        const history = await response.json();
        
        if (history.length === 0) {
            return;
        }
        
        // Destroy existing chart if any
        if (charts[productId]) {
            charts[productId].destroy();
        }
        
        const ctx = document.getElementById(`chart-${productId}`);
        if (!ctx) return;
        
        const labels = history.map(h => new Date(h.timestamp).toLocaleDateString());
        const prices = history.map(h => h.price);
        
        charts[productId] = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Price (₹)',
                    data: prices,
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        ticks: {
                            callback: function(value) {
                                return '₹' + value.toLocaleString('en-IN');
                            }
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error(`Failed to load chart for ${productId}:`, error);
    }
}

// Setup add product form
function setupAddProductForm() {
    document.getElementById('addProductForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const productData = {
            name: document.getElementById('productName').value,
            url: document.getElementById('productUrl').value,
            targetPrice: parseFloat(document.getElementById('targetPrice').value),
            platform: document.getElementById('platform').value,
            id: document.getElementById('productId').value || undefined
        };
        
        try {
            const response = await fetch('/api/products', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(productData)
            });
            
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to add product');
            }
            
            // Reset form
            document.getElementById('addProductForm').reset();
            
            // Reload products
            loadProducts();
            loadStats();
            
            showSuccess('Product added successfully!');
        } catch (error) {
            showError('Failed to add product: ' + error.message);
        }
    });
}

// Delete product
async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/products/${productId}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error('Failed to delete product');
        }
        
        // Destroy chart
        if (charts[productId]) {
            charts[productId].destroy();
            delete charts[productId];
        }
        
        // Reload products
        loadProducts();
        loadStats();
        
        showSuccess('Product deleted successfully!');
    } catch (error) {
        showError('Failed to delete product: ' + error.message);
    }
}

// Show error message
function showError(message) {
    const container = document.getElementById('errorContainer');
    container.innerHTML = `<div class="error">${escapeHtml(message)}</div>`;
    setTimeout(() => {
        container.innerHTML = '';
    }, 5000);
}

// Show success message
function showSuccess(message) {
    const container = document.getElementById('errorContainer');
    container.innerHTML = `<div style="background: #28a745; color: white; padding: 15px; border-radius: 10px; margin: 20px 0;">${escapeHtml(message)}</div>`;
    setTimeout(() => {
        container.innerHTML = '';
    }, 3000);
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}


