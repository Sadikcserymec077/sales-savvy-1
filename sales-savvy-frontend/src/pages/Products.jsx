import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productAPI, categoryAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import { HiFilter, HiSearch, HiX } from 'react-icons/hi';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');

  const activeCategory = searchParams.get('category') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minPrice = searchParams.get('minPrice') || '';

  useEffect(() => {
    categoryAPI.getAll().then((res) => setCategories(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {};
        if (activeCategory) params.category = activeCategory;
        if (searchParams.get('search')) params.search = searchParams.get('search');
        if (maxPrice) params.maxPrice = maxPrice;
        if (minPrice) params.minPrice = minPrice;
        const res = await productAPI.getAll(params);
        setProducts(res.data);
      } catch (err) {
        console.error('Failed to fetch products', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [activeCategory, searchParams]);

  const handleCategoryFilter = (categoryName) => {
    const newParams = new URLSearchParams();
    if (categoryName) newParams.set('category', categoryName);
    setSearchParams(newParams);
    setSearchQuery('');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const newParams = new URLSearchParams();
    if (searchQuery.trim()) newParams.set('search', searchQuery.trim());
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setSearchParams({});
    setSearchQuery('');
  };

  return (
    <div className="products-page">
      <div className="products-header">
        <h1>Our Products</h1>
        <p>Discover premium quality products at amazing prices</p>
      </div>

      {/* Filters Bar */}
      <div className="filters-bar">
        <form className="products-search" onSubmit={handleSearch}>
          <HiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        <div className="category-filters">
          <button
            className={`filter-chip ${!activeCategory ? 'active' : ''}`}
            onClick={() => handleCategoryFilter('')}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`filter-chip ${activeCategory === cat.name ? 'active' : ''}`}
              onClick={() => handleCategoryFilter(cat.name)}
            >
              {cat.name}
            </button>
          ))}
          {maxPrice && (
            <button
              className="filter-chip active"
              onClick={() => {
                const newParams = new URLSearchParams(searchParams);
                newParams.delete('maxPrice');
                setSearchParams(newParams);
              }}
            >
              Under {maxPrice}
            </button>
          )}
        </div>

        {(activeCategory || searchParams.get('search') || maxPrice || minPrice) && (
          <button className="clear-filters" onClick={clearFilters}>
            <HiX /> Clear Filters
          </button>
        )}
      </div>

      {/* Results */}
      <div className="products-results">
        <p className="results-count">{products.length} product{products.length !== 1 ? 's' : ''} found</p>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="loading-spinner"><div className="spinner"></div></div>
      ) : products.length === 0 ? (
        <div className="empty-state">
          <HiFilter className="empty-icon" />
          <h3>No products found</h3>
          <p>Try adjusting your filters or search query</p>
          <button className="btn btn-primary" onClick={clearFilters}>Clear Filters</button>
        </div>
      ) : (
        <div className="products-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
