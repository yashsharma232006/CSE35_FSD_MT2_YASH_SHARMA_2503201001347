import React from 'react';
import { formatCurrency } from '../api/api.js';

export default function CartSummary({ summary, onCheckout, isClearing }) {
  if (!summary || summary.totalItems === 0) return null;

  const remainingForFreeShipping = Math.max(
    0,
    (summary.freeShippingThreshold || 100) - summary.subtotal
  );

  return (
    <div className="cart-summary">
      {remainingForFreeShipping > 0 ? (
        <div className="shipping-bar">
          <p>
            Add <strong>{formatCurrency(remainingForFreeShipping)}</strong> more for free shipping
          </p>
          <div className="shipping-track">
            <div
              className="shipping-fill"
              style={{
                width: `${Math.min(
                  100,
                  (summary.subtotal / (summary.freeShippingThreshold || 100)) * 100
                )}%`,
              }}
            />
          </div>
        </div>
      ) : (
        <div className="shipping-bar unlocked">
          <p>Free shipping unlocked!</p>
        </div>
      )}

      <dl className="summary-rows">
        <div className="summary-row">
          <dt>Items ({summary.totalItems})</dt>
          <dd>{formatCurrency(summary.originalSubtotal)}</dd>
        </div>
        {summary.totalDiscount > 0 && (
          <div className="summary-row discount">
            <dt>Discount Savings</dt>
            <dd>−{formatCurrency(summary.totalDiscount)}</dd>
          </div>
        )}
        <div className="summary-row">
          <dt>Subtotal</dt>
          <dd>{formatCurrency(summary.subtotal)}</dd>
        </div>
        <div className="summary-row">
          <dt>Shipping</dt>
          <dd>{summary.shipping === 0 ? 'Free' : formatCurrency(summary.shipping)}</dd>
        </div>
        <div className="summary-row">
          <dt>Estimated Tax ({Math.round((summary.taxRate || 0.08) * 100)}%)</dt>
          <dd>{formatCurrency(summary.estimatedTax)}</dd>
        </div>
        <div className="summary-row grand-total">
          <dt>Grand Total</dt>
          <dd>{formatCurrency(summary.grandTotal)}</dd>
        </div>
      </dl>

      <button
        type="button"
        className="btn-primary checkout-btn"
        disabled={isClearing}
        onClick={onCheckout}
      >
        Proceed to Checkout
      </button>
    </div>
  );
}
