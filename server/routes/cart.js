const express = require('express');
const { fetchProductById } = require('../services/productService');

const router = express.Router();

// In-memory shopping cart store: Map<productId, CartItem>
const cart = new Map();

const TAX_RATE = 0.08; // 8% estimated tax
const FREE_SHIPPING_THRESHOLD = 100;
const FLAT_SHIPPING_FEE = 9.99;

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function getDiscountedPrice(price, discountPercentage = 0) {
  return roundMoney(price * (1 - discountPercentage / 100));
}

function buildCartSummary() {
  const items = Array.from(cart.values());
  let totalItems = 0;
  let originalSubtotal = 0;
  let subtotal = 0;

  for (const item of items) {
    totalItems += item.quantity;
    originalSubtotal += item.price * item.quantity;
    subtotal += item.discountedPrice * item.quantity;
  }

  originalSubtotal = roundMoney(originalSubtotal);
  subtotal = roundMoney(subtotal);
  const totalDiscount = roundMoney(originalSubtotal - subtotal);
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const estimatedTax = roundMoney(subtotal * TAX_RATE);
  const grandTotal = roundMoney(subtotal + shipping + estimatedTax);

  return {
    uniqueItems: items.length,
    totalItems,
    originalSubtotal,
    totalDiscount,
    subtotal,
    shipping,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    estimatedTax,
    taxRate: TAX_RATE,
    grandTotal,
  };
}

function formatCartItem(item) {
  return {
    ...item,
    lineTotal: roundMoney(item.discountedPrice * item.quantity),
  };
}

function getCartSnapshot() {
  return {
    items: Array.from(cart.values()).map(formatCartItem),
    summary: buildCartSummary(),
  };
}

/**
 * GET /cart/summary
 * IMPORTANT: Defined BEFORE /cart/:id so "summary" is not treated as an :id.
 */
router.get('/summary', (req, res) => {
  res.json(buildCartSummary());
});

/**
 * GET /cart
 * Show all items currently in the cart along with summary totals.
 */
router.get('/', (req, res) => {
  res.json(getCartSnapshot());
});

/**
 * POST /cart
 * Add an item to the cart. Body: { productId: number, quantity?: number }
 * Fetches authoritative product data from DummyJSON so client cannot spoof prices.
 */
router.post('/', async (req, res, next) => {
  try {
    const productId = Number(req.body?.productId ?? req.body?.id);
    const quantity = req.body?.quantity === undefined ? 1 : Number(req.body.quantity);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'A valid positive integer productId is required.' });
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ error: 'Quantity must be a positive integer.' });
    }

    const product = await fetchProductById(productId);
    const existing = cart.get(productId);
    const nextQty = (existing ? existing.quantity : 0) + quantity;

    if (typeof product.stock === 'number' && product.stock >= 0 && nextQty > product.stock) {
      return res.status(409).json({
        error: `Only ${product.stock} unit(s) of "${product.title}" are in stock.`,
        availableStock: product.stock,
      });
    }

    const discountedPrice = getDiscountedPrice(product.price, product.discountPercentage || 0);

    const item = {
      id: product.id,
      title: product.title,
      brand: product.brand || '',
      category: product.category || '',
      thumbnail: product.thumbnail,
      price: product.price,
      discountPercentage: product.discountPercentage || 0,
      discountedPrice,
      stock: product.stock,
      quantity: nextQty,
    };

    cart.set(productId, item);

    res.status(existing ? 200 : 201).json({
      message: existing ? 'Cart item quantity updated.' : 'Item added to cart.',
      item: formatCartItem(item),
      ...getCartSnapshot(),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /cart/:id
 * Update the quantity of a cart item. Body: { quantity: number }
 * Passing quantity === 0 removes the item from the cart.
 */
router.put('/:id', (req, res) => {
  const productId = Number(req.params.id);
  const quantity = Number(req.body?.quantity);

  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: 'Cart item ID must be a positive integer.' });
  }
  if (!Number.isInteger(quantity) || quantity < 0) {
    return res.status(400).json({ error: 'Quantity must be a non-negative integer.' });
  }

  const existing = cart.get(productId);
  if (!existing) {
    return res.status(404).json({ error: `Item with id ${productId} is not in the cart.` });
  }

  if (quantity === 0) {
    cart.delete(productId);
    return res.json({
      message: 'Item removed from cart.',
      ...getCartSnapshot(),
    });
  }

  if (typeof existing.stock === 'number' && existing.stock >= 0 && quantity > existing.stock) {
    return res.status(409).json({
      error: `Only ${existing.stock} unit(s) of "${existing.title}" are in stock.`,
      availableStock: existing.stock,
    });
  }

  existing.quantity = quantity;
  cart.set(productId, existing);

  res.json({
    message: 'Cart item quantity updated.',
    item: formatCartItem(existing),
    ...getCartSnapshot(),
  });
});

/**
 * DELETE /cart/:id
 * Delete a single item from the cart.
 */
router.delete('/:id', (req, res) => {
  const productId = Number(req.params.id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: 'Cart item ID must be a positive integer.' });
  }

  if (!cart.has(productId)) {
    return res.status(404).json({ error: `Item with id ${productId} is not in the cart.` });
  }

  cart.delete(productId);
  res.json({
    message: 'Item removed from cart.',
    ...getCartSnapshot(),
  });
});

/**
 * DELETE /cart  (and DELETE /cart/)
 * Delete all items and clear the cart.
 */
router.delete('/', (req, res) => {
  cart.clear();
  res.json({
    message: 'Cart cleared.',
    ...getCartSnapshot(),
  });
});

module.exports = router;
