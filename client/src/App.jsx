import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  addToCart,
  clearCart,
  deleteCartItem,
  getCart,
  getCartSummary,
  getProductById,
  getProducts,
  searchProducts,
  updateCartItem,
} from './api/api.js';
import Navbar from './components/Navbar.jsx';
import CategoryFilter from './components/CategoryFilter.jsx';
import ProductList from './components/ProductList.jsx';
import ProductModal from './components/ProductModal.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Toast from './components/Toast.jsx';

export default function App() {
  // Product state
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState('');

  // Search, filter & sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('featured');

  // Product detail modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loadingModal, setLoadingModal] = useState(false);
  const [modalError, setModalError] = useState('');

  // Cart state
  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState(null);
  const [loadingCart, setLoadingCart] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [busyIds, setBusyIds] = useState(() => new Set());
  const [isClearingCart, setIsClearingCart] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const isFirstSearchEffect = useRef(true);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  // Load products from Express backend
  const loadProducts = useCallback(async (query = '') => {
    setLoadingProducts(true);
    setProductsError('');
    try {
      const trimmed = query.trim();
      const data = trimmed ? await searchProducts(trimmed) : await getProducts(30, 0);
      setProducts(Array.isArray(data.products) ? data.products : []);
      setActiveSearch(trimmed);
      setSelectedCategory('all');
    } catch (err) {
      setProductsError(err.message || 'Failed to load products.');
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  // Load cart + authoritative summary from Express backend
  const refreshCart = useCallback(async () => {
    try {
      const [cartData, summaryData] = await Promise.all([getCart(), getCartSummary()]);
      setCartItems(Array.isArray(cartData.items) ? cartData.items : []);
      setCartSummary(summaryData);
    } catch (err) {
      showToast(err.message || 'Failed to sync cart with server.', 'error');
    } finally {
      setLoadingCart(false);
    }
  }, [showToast]);

  // Initial load on mount
  useEffect(() => {
    loadProducts('');
    refreshCart();
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [loadProducts, refreshCart]);

  // Debounced live search through GET /products/search?q=...
  useEffect(() => {
    if (isFirstSearchEffect.current) {
      isFirstSearchEffect.current = false;
      return;
    }
    const timer = setTimeout(() => {
      loadProducts(searchQuery);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchQuery, loadProducts]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadProducts(searchQuery);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSortBy('featured');
    if (activeSearch) {
      loadProducts('');
    }
  };

  // Fetch single product details via GET /products/:id
  const handleViewDetails = async (id) => {
    setModalOpen(true);
    setSelectedProduct(null);
    setModalError('');
    setLoadingModal(true);
    try {
      const data = await getProductById(id);
      setSelectedProduct(data);
    } catch (err) {
      setModalError(err.message || 'Could not load product details.');
    } finally {
      setLoadingModal(false);
    }
  };

  const setItemBusy = (id, busy) => {
    setBusyIds((prev) => {
      const next = new Set(prev);
      if (busy) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  // Add item via POST /cart and refresh GET /cart/summary
  const handleAddToCart = async (productId, quantity = 1) => {
    setItemBusy(productId, true);
    try {
      const data = await addToCart(productId, quantity);
      setCartItems(data.items || []);
      const summary = await getCartSummary();
      setCartSummary(summary);
      showToast(data.message || 'Added to cart.');
      return true;
    } catch (err) {
      showToast(err.message || 'Could not add item to cart.', 'error');
      return false;
    } finally {
      setItemBusy(productId, false);
    }
  };

  // Update quantity via PUT /cart/:id (0 removes the item)
  const handleUpdateQuantity = async (productId, nextQty) => {
    if (nextQty <= 0) {
      await handleRemoveItem(productId);
      return;
    }
    setItemBusy(productId, true);
    try {
      const data = await updateCartItem(productId, nextQty);
      setCartItems(data.items || []);
      const summary = await getCartSummary();
      setCartSummary(summary);
    } catch (err) {
      showToast(err.message || 'Could not update quantity.', 'error');
    } finally {
      setItemBusy(productId, false);
    }
  };

  // Delete single item via DELETE /cart/:id
  const handleRemoveItem = async (productId) => {
    setItemBusy(productId, true);
    try {
      const data = await deleteCartItem(productId);
      setCartItems(data.items || []);
      const summary = await getCartSummary();
      setCartSummary(summary);
      showToast('Item removed from cart.');
    } catch (err) {
      showToast(err.message || 'Could not remove item.', 'error');
    } finally {
      setItemBusy(productId, false);
    }
  };

  // Clear entire cart via DELETE /cart/
  const handleClearCart = async () => {
    setIsClearingCart(true);
    try {
      const data = await clearCart();
      setCartItems(data.items || []);
      const summary = await getCartSummary();
      setCartSummary(summary);
      showToast('Cart cleared.');
    } catch (err) {
      showToast(err.message || 'Could not clear cart.', 'error');
    } finally {
      setIsClearingCart(false);
    }
  };

  // Demo checkout action
  const handleCheckout = async () => {
    const total = cartSummary?.grandTotal ?? 0;
    const count = cartSummary?.totalItems ?? 0;
    await handleClearCart();
    setIsCartOpen(false);
    showToast(`Order placed for ${count} item(s) ($${total.toFixed(2)})!`, 'success');
  };

  // Derive categories and filtered/sorted product list
  const categories = useMemo(() => {
    const unique = new Set(products.map((p) => p.category).filter(Boolean));
    return Array.from(unique).sort();
  }, [products]);

  const visibleProducts = useMemo(() => {
    const filtered =
      selectedCategory === 'all'
        ? [...products]
        : products.filter((p) => p.category === selectedCategory);

    switch (sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      default:
        break;
    }
    return filtered;
  }, [products, selectedCategory, sortBy]);

  const cartMap = useMemo(() => {
    const map = new Map();
    for (const item of cartItems) map.set(item.id, item);
    return map;
  }, [cartItems]);

  return (
    <div className="app-shell">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        onClearSearch={handleClearSearch}
        cartCount={cartSummary?.totalItems || 0}
        onOpenCart={() => {
          setIsCartOpen(true);
          refreshCart();
        }}
      />

      <main className="container main-content">
        <section className="hero-banner">
          <div>
            <span className="hero-eyebrow">Powered by Express API · DummyJSON Catalog</span>
            <h1 className="hero-title">Discover products you’ll love</h1>
            <p className="hero-subtitle">
              Browse curated items, search instantly, inspect details, and manage your cart in real time.
            </p>
          </div>
          <div className="hero-stats">
            <div className="stat-card">
              <span className="stat-value">{products.length}</span>
              <span className="stat-label">Items Loaded</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{cartSummary?.totalItems || 0}</span>
              <span className="stat-label">In Your Cart</span>
            </div>
          </div>
        </section>

        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
          totalCount={visibleProducts.length}
          activeSearch={activeSearch}
        />

        <ProductList
          products={visibleProducts}
          loading={loadingProducts}
          error={productsError}
          cartMap={cartMap}
          busyIds={busyIds}
          onRetry={() => loadProducts(searchQuery)}
          onClearSearch={handleClearSearch}
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateQuantity}
          onViewDetails={handleViewDetails}
        />
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <p>ShopSphere — Responsive React + Express Shopping Cart</p>
          <p className="footer-note">React communicates exclusively with the Express backend API.</p>
        </div>
      </footer>

      {modalOpen && (
        <ProductModal
          product={selectedProduct}
          loading={loadingModal}
          error={modalError}
          onClose={() => setModalOpen(false)}
          onAddToCart={handleAddToCart}
          isBusy={selectedProduct ? busyIds.has(selectedProduct.id) : false}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        summary={cartSummary}
        loading={loadingCart}
        busyIds={busyIds}
        isClearing={isClearingCart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onCheckout={handleCheckout}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
