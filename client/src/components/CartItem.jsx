import React from 'react';
import { formatCurrency } from '../api/api.js';

export default function CartItem({ item, isBusy, onUpdateQuantity, onRemove }) {
  return (
    <div className="cart-item">
      <img src={item.thumbnail} alt={item.title} className="cart-item-img" />

      <div className="cart-item-details">
        <div className="cart-item-top">
          <h4 className="cart-item-title">{item.title}</h4>
          <button
            type="button"
            className="icon-remove-btn"
            disabled={isBusy}
            onClick={() => onRemove(item.id)}
            aria-label={`Remove ${item.title} from cart`}
            title="Remove item"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 6h18" />
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
            </svg>
          </button>
        </div>

        <div className="cart-item-unit">
          <span>{formatCurrency(item.discountedPrice)} each</span>
          {item.discountPercentage >= 1 && (
            <span className="price-original sm">{formatCurrency(item.price)}</span>
          )}
        </div>

        <div className="cart-item-bottom">
          <div className="qty-stepper sm">
            <button
              type="button"
              className="stepper-btn"
              disabled={isBusy}
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              aria-label={`Decrease quantity of ${item.title}`}
            >
              −
            </button>
            <span className="stepper-value">{item.quantity}</span>
            <button
              type="button"
              className="stepper-btn"
              disabled={isBusy || item.quantity >= item.stock}
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              aria-label={`Increase quantity of ${item.title}`}
            >
              +
            </button>
          </div>
          <span className="cart-item-total">{formatCurrency(item.lineTotal)}</span>
        </div>
      </div>
    </div>
  );
}
