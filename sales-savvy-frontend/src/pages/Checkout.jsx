import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderAPI } from '../services/api';
import toast from 'react-hot-toast';
import { HiLocationMarker, HiPhone, HiMail, HiUser } from 'react-icons/hi';

export default function Checkout() {
  const { cart, cartTotal, cartCount, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, phone, address, city, state, pincode } = form;
    if (!name || !email || !phone || !address || !city || !state || !pincode) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await orderAPI.place(form);
      await clearCart();
      toast.success('Order placed successfully!');
      navigate('/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (!cart || cart.items?.length === 0) {
    navigate('/cart');
    return null;
  }

  const shippingCost = cartTotal >= 999 ? 0 : 99;

  return (
    <div className="checkout-page">
      <h1>Checkout</h1>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h2>Shipping Information</h2>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="name"><HiUser className="label-icon" /> Full Name</label>
              <input id="name" name="name" type="text" value={form.name} onChange={handleChange} placeholder="John Doe" required />
            </div>
            <div className="form-group">
              <label htmlFor="email"><HiMail className="label-icon" /> Email</label>
              <input id="email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" required />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="phone"><HiPhone className="label-icon" /> Phone Number</label>
            <input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="+91 9876543210" required />
          </div>

          <div className="form-group">
            <label htmlFor="address"><HiLocationMarker className="label-icon" /> Address</label>
            <textarea id="address" name="address" value={form.address} onChange={handleChange} placeholder="House No, Street, Landmark" rows={3} required />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="city">City</label>
              <input id="city" name="city" type="text" value={form.city} onChange={handleChange} placeholder="Bangalore" required />
            </div>
            <div className="form-group">
              <label htmlFor="state">State</label>
              <input id="state" name="state" type="text" value={form.state} onChange={handleChange} placeholder="Karnataka" required />
            </div>
            <div className="form-group">
              <label htmlFor="pincode">Pincode</label>
              <input id="pincode" name="pincode" type="text" value={form.pincode} onChange={handleChange} placeholder="560001" required />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
            {loading ? <span className="spinner-sm"></span> : `Place Order — ₹${(cartTotal + shippingCost).toLocaleString()}`}
          </button>
        </form>

        <div className="checkout-summary">
          <h2>Order Summary</h2>
          <div className="checkout-items">
            {cart.items.map((item) => (
              <div key={item.id} className="checkout-item">
                <img src={item.product.image} alt={item.product.name} />
                <div>
                  <p className="item-name">{item.product.name}</p>
                  <p className="item-qty">Qty: {item.quantity}</p>
                </div>
                <p className="item-price">₹{(item.product.price * item.quantity).toLocaleString()}</p>
              </div>
            ))}
          </div>
          <div className="summary-divider"></div>
          <div className="summary-row">
            <span>Subtotal ({cartCount} items)</span>
            <span>₹{cartTotal.toLocaleString()}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span className="free-shipping">{shippingCost === 0 ? 'Free' : `₹${shippingCost}`}</span>
          </div>
          <div className="summary-divider"></div>
          <div className="summary-row total-row">
            <span>Total</span>
            <span>₹{(cartTotal + shippingCost).toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
