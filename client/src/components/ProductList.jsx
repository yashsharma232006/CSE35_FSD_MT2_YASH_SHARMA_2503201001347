import React from 'react';
import ProductCard from './ProductCard.jsx';

export default function ProductList({
  products,
  loading,
  error,
  cartMap,
  busyIds,
  onRetry,
  onClearSearch,
  onAddToCart,
  onUpdateQuantity,
  onViewDetails,
}) {
  if (loading) {
    return (
      <div className="product-grid" aria-label="Loading products">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="skeleton-card">
            <div className="skeleton skeleton-img" />
            <div className="skeleton-body">
              <div className="skeleton skeleton-line short" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line medium" />
              <div className="skeleton skeleton-btn" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box error-box" role="alert">
        <h3>Unable to load products</h3>
        <p>{error}</p>
        <p className="state-hint">
          Make sure the Express server is running on <code>http://localhost:5000</code>.
        </p>
        <button type="button" className="btn-primary" onClick={onRetry}>
          Try Again
        </button>
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="state-box">
        <h3>No products found</h3>
        <p>Try a different search keyword or switch back to all categories.</p>
        <button type="button" className="btn-secondary" onClick={onClearSearch}>
          Show All Products
        </button>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          quantityInCart={cartMap.get(product.id)?.quantity || 0}
          isBusy={busyIds.has(product.id)}
          onAddToCart={onAddToCart}
          onUpdateQuantity={onUpdateQuantity}
          onViewDetails={onViewDetails}
        />
      ))}
    </div>
  );
}
