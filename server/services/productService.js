const DUMMYJSON_BASE = 'https://dummyjson.com/products';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

// Lightweight in-memory cache to reduce redundant upstream requests
let allProductsCache = { data: null, expiresAt: 0 };
const productByIdCache = new Map();

/**
 * Fetches all products from DummyJSON (up to 100 items by default).
 */
async function fetchAllProducts(limit = 30, skip = 0) {
  const isDefault = Number(limit) === 30 && Number(skip) === 0;
  if (isDefault && allProductsCache.data && Date.now() < allProductsCache.expiresAt) {
    return allProductsCache.data;
  }

  const url = `${DUMMYJSON_BASE}?limit=${encodeURIComponent(limit)}&skip=${encodeURIComponent(skip)}`;
  const response = await fetch(url);
  if (!response.ok) {
    const err = new Error(`Upstream product service returned ${response.status}`);
    err.status = 502;
    throw err;
  }

  const data = await response.json();

  if (isDefault) {
    allProductsCache = {
      data,
      expiresAt: Date.now() + CACHE_TTL_MS,
    };
  }

  // Prime individual product cache
  if (Array.isArray(data.products)) {
    for (const product of data.products) {
      productByIdCache.set(String(product.id), {
        data: product,
        expiresAt: Date.now() + CACHE_TTL_MS,
      });
    }
  }

  return data;
}

/**
 * Fetches a single product by ID from DummyJSON.
 */
async function fetchProductById(id) {
  const key = String(id);
  const cached = productByIdCache.get(key);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  const response = await fetch(`${DUMMYJSON_BASE}/${encodeURIComponent(id)}`);
  if (response.status === 404) {
    const err = new Error(`Product with id ${id} not found`);
    err.status = 404;
    throw err;
  }
  if (!response.ok) {
    const err = new Error(`Upstream product service returned ${response.status}`);
    err.status = 502;
    throw err;
  }

  const product = await response.json();
  productByIdCache.set(key, {
    data: product,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
  return product;
}

/**
 * Searches products via DummyJSON search endpoint.
 */
async function searchProducts(query) {
  const url = `${DUMMYJSON_BASE}/search?q=${encodeURIComponent(query)}`;
  const response = await fetch(url);
  if (!response.ok) {
    const err = new Error(`Upstream product search returned ${response.status}`);
    err.status = 502;
    throw err;
  }
  return response.json();
}

module.exports = {
  fetchAllProducts,
  fetchProductById,
  searchProducts,
};
