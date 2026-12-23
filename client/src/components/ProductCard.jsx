import React from 'react';
import { formatCurrency } from '../api/api.js';

export default function ProductCard({
  product,
  quantityInCart,
  isBusy,
  onAddToCart,
  onUpdateQuantity,
  onViewDetails,
}) {
  const discount = product.discountPercentage || 0;
  const discountedPrice = product.price * (1 - discount / 100);
  const outOfStock = product.stock === 0;

  return (
    <article className="product-card">
      <div
        className="product-image-wrap"
        onClick={() => onViewDetails(product.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onViewDetails(product.id);
          }
        }}
        aria-label={`View details for ${product.title}`}
      >
        <img
          src={product.thumbnail}
          alt={product.title}
          className="product-image"
          loading="lazy"
        />
        {discount >= 1 && (
          <span className="discount-badge">-{Math.round(discount)}%</span>
        )}
        <span className="quick-view-hint">View Details</span>
      </div>

      <div className="product-body">
        <div className="product-meta-row">
          <span className="product-category">{product.category}</span>
          <span className="product-rating" aria-label={`Rated ${product.rating} out of 5`}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            {Number(product.rating || 0).toFixed(1)}
          </span>
        </div>

        <h3
          className="product-title"
          onClick={() => onViewDetails(product.id)}
          title={product.title}
        >
          {product.title}
        </h3>

        <p className="product-desc">{product.description}</p>

        <div className="product-footer">
          <div className="price-block">
            <span className="price-current">{formatCurrency(discountedPrice)}</span>
            {discount >= 1 && (
              <span className="price-original">{formatCurrency(product.price)}</span>
            )}
          </div>

          {quantityInCart > 0 ? (
            <div className="qty-stepper" aria-label={`Quantity of ${product.title} in cart`}>
              <button
                type="button"
                className="stepper-btn"
                disabled={isBusy}
                onClick={() => onUpdateQuantity(product.id, quantityInCart - 1)}
                aria-label={`Decrease quantity of ${product.title}`}
              >
                −
              </button>
              <span className="stepper-value">{quantityInCart}</span>
              <button
                type="button"
                className="stepper-btn"
                disabled={isBusy || quantityInCart >= product.stock}
                onClick={() => onUpdateQuantity(product.id, quantityInCart + 1)}
                aria-label={`Increase quantity of ${product.title}`}
              >
                +
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn-primary add-btn"
              disabled={isBusy || outOfStock}
              onClick={() => onAddToCart(product.id, 1)}
            >
              {outOfStock ? 'Out of Stock' : isBusy ? 'Adding...' : 'Add to Cart'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
