import React from 'react';

function formatCategory(cat) {
  return cat
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default function CategoryFilter({
  categories,
  selectedCategory,
  onSelectCategory,
  sortBy,
  onSortChange,
  totalCount,
  activeSearch,
}) {
  return (
    <section className="toolbar" aria-label="Filter and sort products">
      <div className="category-pills" role="tablist" aria-label="Product categories">
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === 'all'}
          className={`pill ${selectedCategory === 'all' ? 'active' : ''}`}
          onClick={() => onSelectCategory('all')}
        >
          All Products
        </button>
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={selectedCategory === category}
            className={`pill ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => onSelectCategory(category)}
          >
            {formatCategory(category)}
          </button>
        ))}
      </div>

      <div className="toolbar-meta">
        <span className="results-count">
          {totalCount} {totalCount === 1 ? 'product' : 'products'}
          {activeSearch ? ` for "${activeSearch}"` : ''}
        </span>
        <select
          className="sort-select"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort products"
        >
          <option value="featured">Sort: Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating-desc">Highest Rated</option>
        </select>
      </div>
    </section>
  );
}
