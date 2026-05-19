import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { productAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { HiStar, HiShoppingCart, HiArrowLeft, HiShieldCheck, HiTruck, HiRefresh } from 'react-icons/hi';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await productAPI.getById(id);
        setProduct(res.data);
      } catch (err) {
        console.error('Failed to fetch product', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    addToCart(product.id);
  };

  if (loading) {
    return <div className="loading-spinner"><div className="spinner"></div></div>;
  }

  if (!product) {
    return (
      <div className="empty-state-page">
        <div className="empty-state">
          <h2>Product Not Found</h2>
          <p>The product you're looking for doesn't exist.</p>
          <Link to="/products" className="btn btn-primary">Browse Products</Link>
        </div>
      </div>
    );
  }

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="product-detail-page">
      <Link to="/products" className="back-link">
        <HiArrowLeft /> Back to Products
      </Link>

      <div className="product-detail">
        <div className="product-detail-images">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="product-detail-info">
          <p className="product-detail-category">{product.category?.name}</p>
          <h1>{product.name}</h1>

          <div className="product-detail-rating">
            <HiStar className="star-icon" />
            <strong>{product.rating}</strong>
            <span>({product.reviewCount?.toLocaleString()} reviews)</span>
          </div>

          <div className="product-detail-price">
            <span className="current-price">₹{product.price?.toLocaleString()}</span>
            {product.originalPrice > 0 && (
              <>
                <span className="original-price">₹{product.originalPrice?.toLocaleString()}</span>
                {discount > 0 && <span className="discount-tag">{discount}% OFF</span>}
              </>
            )}
          </div>

          <p className="product-detail-desc">{product.description}</p>

          <div className="product-detail-actions">
            <button className="btn btn-primary" onClick={handleAddToCart}>
              <HiShoppingCart /> Add to Cart
            </button>
          </div>

          <div className="product-detail-meta">
            <div className="meta-item">
              <HiTruck /> Free shipping on orders above ₹999
            </div>
            <div className="meta-item">
              <HiShieldCheck /> 100% Genuine Products
            </div>
            <div className="meta-item">
              <HiRefresh /> 30-Day Easy Returns
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
