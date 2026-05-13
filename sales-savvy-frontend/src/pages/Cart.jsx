import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { HiTrash, HiPlus, HiMinus, HiArrowRight, HiShoppingCart } from 'react-icons/hi';

export default function Cart() {
  const { cart, cartCount, cartTotal, updateQuantity, removeItem, clearCart, loading } = useCart();

  if (loading) {
    return <div className="loading-spinner"><div className="spinner"></div></div>;
  }

  if (!cart || cart.items?.length === 0) {
    return (
      <div className="empty-state-page">
        <div className="empty-state">
          <HiShoppingCart className="empty-icon" />
          <h2>Your Cart is Empty</h2>
          <p>Looks like you haven't added any products yet.</p>
          <Link to="/products" className="btn btn-primary">Start Shopping <HiArrowRight /></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-header">
        <h1>Shopping Cart</h1>
        <span className="cart-count-label">{cartCount} item{cartCount !== 1 ? 's' : ''}</span>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          {cart.items.map((item) => (
            <div key={item.id} className="cart-item">
              <img src={item.product.image} alt={item.product.name} className="cart-item-image" />
              <div className="cart-item-info">
                <h3>{item.product.name}</h3>
                <p className="cart-item-category">{item.product.category?.name}</p>
                <p className="cart-item-price">₹{item.product.price?.toLocaleString()}</p>
              </div>
              <div className="cart-item-actions">
                <div className="quantity-control">
                  <button onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))} disabled={item.quantity <= 1}>
                    <HiMinus />
                  </button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                    <HiPlus />
                  </button>
                </div>
                <p className="item-total">₹{(item.product.price * item.quantity).toLocaleString()}</p>
                <button className="remove-btn" onClick={() => removeItem(item.id)}>
                  <HiTrash />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-row">
            <span>Subtotal ({cartCount} items)</span>
            <span>₹{cartTotal.toLocaleString()}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span className="free-shipping">{cartTotal >= 999 ? 'Free' : '₹99'}</span>
          </div>
          <div className="summary-divider"></div>
          <div className="summary-row total-row">
            <span>Total</span>
            <span>₹{(cartTotal + (cartTotal >= 999 ? 0 : 99)).toLocaleString()}</span>
          </div>
          <Link to="/checkout" className="btn btn-primary btn-full">
            Proceed to Checkout <HiArrowRight />
          </Link>
          <button className="btn btn-outline btn-full" onClick={clearCart}>
            Clear Cart
          </button>
        </div>
      </div>
    </div>
  );
}
