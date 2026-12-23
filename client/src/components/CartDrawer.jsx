import React, { useEffect } from 'react';
import CartItem from './CartItem.jsx';
import CartSummary from './CartSummary.jsx';

export default function CartDrawer({
  isOpen,
  items,
  summary,
  loading,
  busyIds,
  isClearing,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
}) {
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Shopping cart">
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h2>Your Cart</h2>
            <span className="drawer-subtitle">
              {summary?.totalItems || 0} {summary?.totalItems === 1 ? 'item' : 'items'}
            </span>
          </div>
          <div className="drawer-header-actions">
            {items.length > 0 && (
              <button
                type="button"
                className="clear-cart-btn"
                disabled={isClearing}
                onClick={onClearCart}
              >
                {isClearing ? 'Clearing...' : 'Clear Cart'}
              </button>
            )}
            <button
              type="button"
              className="modal-close inline"
              onClick={onClose}
              aria-label="Close shopping cart"
            >
              ×
            </button>
          </div>
        </div>

        <div className="drawer-body">
          {loading ? (
            <div className="drawer-empty">
              <div className="spinner" />
              <p>Loading your cart...</p>
            </div>
          ) : items.length === 0 ? (
            <div className="drawer-empty">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="8" cy="21" r="1" />
                <circle cx="19" cy="21" r="1" />
                <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
              </svg>
              <h3>Your cart is empty</h3>
              <p>Add products from the catalog to see them here.</p>
              <button type="button" className="btn-primary" onClick={onClose}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="cart-items-list">
              {items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  isBusy={busyIds.has(item.id) || isClearing}
                  onUpdateQuantity={onUpdateQuantity}
                  onRemove={onRemoveItem}
                />
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <CartSummary
              summary={summary}
              onCheckout={onCheckout}
              isClearing={isClearing}
            />
          </div>
        )}
      </aside>
    </div>
  );
}
