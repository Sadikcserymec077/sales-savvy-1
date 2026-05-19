import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { productAPI, categoryAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
import { HiArrowRight, HiShieldCheck, HiTruck, HiRefresh, HiCreditCard } from 'react-icons/hi';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          productAPI.getAll(),
          categoryAPI.getAll(),
        ]);
        const allProducts = prodRes.data;
        // Show top-rated products from diverse categories as featured
        const sorted = [...allProducts].sort((a, b) => b.rating - a.rating);
        // Pick top 8 from different categories
        const seen = new Set();
        const diverse = [];
        for (const p of sorted) {
          const cat = p.category?.name || '';
          if (!seen.has(cat) || diverse.length >= 4) {
            diverse.push(p);
            seen.add(cat);
          }
          if (diverse.length >= 8) break;
        }
        setFeaturedProducts(diverse);
        setCategories(catRes.data);
      } catch (err) {
        console.error('Failed to load home data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const categoryIcons = {
    Smartphones: '📱', Laptops: '💻', Tablets: '📟',
    Audio: '🎧', Smartwatches: '⌚', Televisions: '📺',
    'Mens Fashion': '👔', 'Womens Fashion': '👗',
    'Home Appliances': '🏠', 'Beauty & Personal Care': '💄',
    'Sports & Fitness': '⚽', Accessories: '🕶️',
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">🔥 New Season Collection</div>
          <h1>Discover <span className="gradient-text">Premium Products</span> at Unbeatable Prices</h1>
          <p>Shop the latest trends in electronics, fashion, home essentials, and gourmet food. Free shipping on orders above ₹999.</p>
          <div className="hero-actions">
            <Link to="/products" className="btn btn-primary btn-lg">
              Shop Now <HiArrowRight />
            </Link>
            <Link to="/products" className="btn btn-outline btn-lg">
              View Categories
            </Link>
          </div>
          <div className="hero-stats">
            <div className="stat"><strong>194</strong><span>Products</span></div>
            <div className="stat"><strong>24</strong><span>Categories</span></div>
            <div className="stat"><strong>4.7★</strong><span>Avg Rating</span></div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-blob"></div>
          <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600" alt="Shopping" className="hero-image" />
        </div>
      </section>

      {/* Trust Badges */}
      <section className="trust-badges">
        <div className="badge-item">
          <HiTruck className="badge-icon" />
          <div>
            <h4>Free Shipping</h4>
            <p>On orders above ₹999</p>
          </div>
        </div>
        <div className="badge-item">
          <HiShieldCheck className="badge-icon" />
          <div>
            <h4>Secure Payment</h4>
            <p>100% secure checkout</p>
          </div>
        </div>
        <div className="badge-item">
          <HiRefresh className="badge-icon" />
          <div>
            <h4>Easy Returns</h4>
            <p>30-day return policy</p>
          </div>
        </div>
        <div className="badge-item">
          <HiCreditCard className="badge-icon" />
          <div>
            <h4>Best Prices</h4>
            <p>Guaranteed lowest prices</p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section categories-section">
        <div className="section-header">
          <h2>Shop by Category</h2>
          <p>Explore our curated collections</p>
        </div>
        <div className="categories-grid">
          {categories.map((cat) => (
            <Link to={`/products?category=${cat.name}`} key={cat.id} className="category-card">
              <span className="category-icon">{categoryIcons[cat.name] || '📦'}</span>
              <h3>{cat.name}</h3>
              <p>{cat.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="section featured-section">
        <div className="section-header">
          <h2>Featured Products</h2>
          <Link to="/products" className="view-all-link">View All <HiArrowRight /></Link>
        </div>
        {loading ? (
          <div className="loading-spinner"><div className="spinner"></div></div>
        ) : (
          <div className="products-grid">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* CTA Banner */}
      <section className="cta-banner">
        <div className="cta-content">
          <h2>Ready to Start Shopping?</h2>
          <p>Join thousands of happy customers. Create an account today and get 10% off your first order!</p>
          <Link to="/register" className="btn btn-primary btn-lg">Create Account <HiArrowRight /></Link>
        </div>
      </section>
    </div>
  );
}
