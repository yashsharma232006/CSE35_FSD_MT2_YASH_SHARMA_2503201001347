const express = require('express');
const {
  fetchAllProducts,
  fetchProductById,
  searchProducts,
} = require('../services/productService');

const router = express.Router();

/**
 * GET /products/search?q=phone
 * IMPORTANT: Defined BEFORE /products/:id so "search" is not matched as an :id parameter.
 */
router.get('/search', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) {
      const all = await fetchAllProducts(30, 0);
      return res.json(all);
    }
    const results = await searchProducts(q);
    res.json(results);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /products
 * Supports optional query params: ?limit=30&skip=0
 */
router.get('/', async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 30, 1), 100);
    const skip = Math.max(parseInt(req.query.skip, 10) || 0, 0);
    const data = await fetchAllProducts(limit, skip);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /products/:id
 */
router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Product ID must be a positive integer.' });
    }
    const product = await fetchProductById(id);
    res.json(product);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
