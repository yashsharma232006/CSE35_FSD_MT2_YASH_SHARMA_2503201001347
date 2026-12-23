const express = require('express');
const cors = require('cors');
const productsRouter = require('./routes/products');
const cartRouter = require('./routes/cart');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health / root route
app.get('/', (req, res) => {
  res.json({
    name: 'Shopping Cart API',
    status: 'running',
    endpoints: {
      products: 'GET /products',
      productById: 'GET /products/:id',
      searchProducts: 'GET /products/search?q=phone',
      addToCart: 'POST /cart',
      getCart: 'GET /cart',
      updateCartItem: 'PUT /cart/:id',
      deleteCartItem: 'DELETE /cart/:id',
      clearCart: 'DELETE /cart/',
      cartSummary: 'GET /cart/summary',
    },
  });
});

// Mount API routes
app.use('/products', productsRouter);
app.use('/cart', cartRouter);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    error: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

// Global error handler
app.use((err, req, res, _next) => {
  const status = err.status || 500;
  console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err.message);
  res.status(status).json({
    error: err.message || 'Internal server error.',
  });
});

app.listen(PORT, () => {
  console.log(`Express server running at http://localhost:${PORT}`);
});
