/**
 * Single API client module.
 * React communicates ONLY with the Express backend (never directly with DummyJSON).
 */
const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(data?.error || `Request failed (${response.status})`);
  }
  return data;
}

// Product endpoints
export function getProducts(limit = 30, skip = 0) {
  return request(`/products?limit=${limit}&skip=${skip}`);
}

export function getProductById(id) {
  return request(`/products/${id}`);
}

export function searchProducts(query) {
  return request(`/products/search?q=${encodeURIComponent(query)}`);
}

// Cart endpoints
export function getCart() {
  return request('/cart');
}

export function getCartSummary() {
  return request('/cart/summary');
}

export function addToCart(productId, quantity = 1) {
  return request('/cart', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity }),
  });
}

export function updateCartItem(id, quantity) {
  return request(`/cart/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  });
}

export function deleteCartItem(id) {
  return request(`/cart/${id}`, {
    method: 'DELETE',
  });
}

export function clearCart() {
  return request('/cart/', {
    method: 'DELETE',
  });
}

export function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(value) || 0);
}
