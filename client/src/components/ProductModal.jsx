import React, { useEffect, useState } from 'react';
import { formatCurrency } from '../api/api.js';

export default function ProductModal({
  product,
  loading,
  error,
  onClose,
  onAddToCart,
  isBusy,
}) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedImage(0);
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const images =
    product?.images && product.images.length > 0
      ? product.images
      : product?.thumbnail
        ? [product.thumbnail]
        : [];
  const discount = product?.discountPercentage || 0;
  const discountedPrice = product ? product.price * (1 - discount / 100) : 0;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Product details">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close product details"
        >
          ×
        </button>

        {loading && (
          <div className="modal-state">
            <div className="spinner" />
            <p>Loading product details from server...</p>
          </div>
        )}

        {!loading && error && (
          <div className="modal-state">
            <h3>Could not load product</h3>
            <p>{error}</p>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        )}

        {!loading && !error && product && (
          <div className="modal-grid">
            <div className="modal-gallery">
              <div className="modal-main-image">
                <img src={images[selectedImage]} alt={product.title} />
              </div>
              {images.length > 1 && (
                <div className="modal-thumbs">
                  {images.map((img, idx) => (
                    <button
                      key={img + idx}
                      type="button"
                      className={`thumb-btn ${idx === selectedImage ? 'active' : ''}`}
                      onClick={() => setSelectedImage(idx)}
                      aria-label={`View image ${idx + 1}`}
                    >
                      <img src={img} alt={`${product.title} view ${idx + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-info">
              <div className="modal-badges">
                <span className="product-category">{product.category}</span>
                {product.brand && <span className="brand-chip">{product.brand}</span>}
                <span className={`stock-chip ${product.stock > 0 ? 'in-stock' : 'out-stock'}`}>
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </span>
              </div>

              <h2 className="modal-title">{product.title}</h2>

              <div className="modal-rating-row">
                <span className="product-rating">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                  {Number(product.rating || 0).toFixed(2)}
                </span>
                {Array.isArray(product.reviews) && (
                  <span className="review-count">({product.reviews.length} reviews)</span>
                )}
              </div>

              <div className="modal-price-row">
                <span className="modal-price">{formatCurrency(discountedPrice)}</span>
                {discount >= 1 && (
                  <>
                    <span className="price-original">{formatCurrency(product.price)}</span>
                    <span className="discount-inline">Save {Math.round(discount)}%</span>
                  </>
                )}
              </div>

              <p className="modal-description">{product.description}</p>

              {(product.warrantyInformation || product.shippingInformation || product.returnPolicy) && (
                <ul className="modal-specs">
                  {product.shippingInformation && (
                    <li><strong>Shipping:</strong> {product.shippingInformation}</li>
                  )}
                  {product.warrantyInformation && (
                    <li><strong>Warranty:</strong> {product.warrantyInformation}</li>
                  )}
                  {product.returnPolicy && (
                    <li><strong>Returns:</strong> {product.returnPolicy}</li>
                  )}
                </ul>
              )}

              <div className="modal-actions">
                <div className="qty-stepper lg">
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="stepper-value">{quantity}</span>
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                    disabled={quantity >= (product.stock || 99)}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="btn-primary modal-add-btn"
                  disabled={isBusy || product.stock === 0}
                  onClick={async () => {
                    const ok = await onAddToCart(product.id, quantity);
                    if (ok) onClose();
                  }}
                >
                  {product.stock === 0
                    ? 'Out of Stock'
                    : isBusy
                      ? 'Adding...'
                      : `Add to Cart · ${formatCurrency(discountedPrice * quantity)}`}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
