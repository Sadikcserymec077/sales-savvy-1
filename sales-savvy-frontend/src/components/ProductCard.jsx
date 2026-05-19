import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { HiShoppingCart, HiStar } from 'react-icons/hi';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    addToCart(product.id);
  };

  return (
    <Link to={`/products/${product.id}`} className="product-card" style={{ textDecoration: 'none', color: 'inherit' }}>
      {product.badge && <span className="product-badge">{product.badge}</span>}
      {discount > 0 && <span className="product-discount">-{discount}%</span>}

      <div className="product-image">
        <img src={product.image} alt={product.name} loading="lazy" />
      </div>

      <div className="product-info">
        <p className="product-category">{product.category?.name}</p>
        <h3 className="product-name">{product.name}</h3>
        <p className="product-desc">{product.description}</p>

        <div className="product-rating">
          <HiStar className="star-icon" />
          <span>{product.rating}</span>
          <span className="review-count">({product.reviewCount?.toLocaleString()})</span>
        </div>

        <div className="product-pricing">
          <span className="current-price">₹{product.price?.toLocaleString()}</span>
          {product.originalPrice > 0 && (
            <span className="original-price">₹{product.originalPrice?.toLocaleString()}</span>
          )}
        </div>

        <button className="add-to-cart-btn" onClick={handleAddToCart}>
          <HiShoppingCart />
          <span>Add to Cart</span>
        </button>
      </div>
    </Link>
  );
}
