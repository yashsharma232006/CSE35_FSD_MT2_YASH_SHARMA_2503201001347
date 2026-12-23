import React from 'react';

export default function Navbar({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onClearSearch,
  cartCount,
  onOpenCart,
}) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button
          type="button"
          className="brand"
          onClick={onClearSearch}
          aria-label="ShopSphere home"
        >
          <span className="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
          </span>
          <span className="brand-name">ShopSphere</span>
        </button>

        <form className="search-form" onSubmit={onSearchSubmit} role="search">
          <svg
            className="search-icon"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            className="search-input"
            placeholder="Search products (e.g. phone, laptop, perfume)..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search products"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={onClearSearch}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
          <button type="submit" className="search-btn">
            Search
          </button>
        </form>

        <button
          type="button"
          className="cart-trigger"
          onClick={onOpenCart}
          aria-label={`Open shopping cart with ${cartCount} items`}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="8" cy="21" r="1" />
            <circle cx="19" cy="21" r="1" />
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
          </svg>
          <span className="cart-trigger-label">Cart</span>
          <span className={`cart-badge ${cartCount > 0 ? 'has-items' : ''}`}>
            {cartCount}
          </span>
        </button>
      </div>
    </header>
  );
}
