import { useState, useEffect } from 'react';
import { orderAPI } from '../services/api';
import { Link } from 'react-router-dom';
import { HiShoppingBag, HiClock, HiCheckCircle, HiTruck, HiXCircle } from 'react-icons/hi';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await orderAPI.getAll();
        setOrders(res.data);
      } catch (err) {
        console.error('Failed to fetch orders', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const statusConfig = {
    PENDING: { icon: <HiClock />, color: '#f59e0b', label: 'Pending' },
    CONFIRMED: { icon: <HiCheckCircle />, color: '#3b82f6', label: 'Confirmed' },
    SHIPPED: { icon: <HiTruck />, color: '#8b5cf6', label: 'Shipped' },
    DELIVERED: { icon: <HiCheckCircle />, color: '#10b981', label: 'Delivered' },
    CANCELLED: { icon: <HiXCircle />, color: '#ef4444', label: 'Cancelled' },
  };

  if (loading) {
    return <div className="loading-spinner"><div className="spinner"></div></div>;
  }

  if (orders.length === 0) {
    return (
      <div className="empty-state-page">
        <div className="empty-state">
          <HiShoppingBag className="empty-icon" />
          <h2>No Orders Yet</h2>
          <p>Your order history will appear here once you place your first order.</p>
          <Link to="/products" className="btn btn-primary">Browse Products</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <h1>My Orders</h1>
      <p className="orders-subtitle">{orders.length} order{orders.length !== 1 ? 's' : ''} placed</p>

      <div className="orders-list">
        {orders.map((order) => {
          const config = statusConfig[order.status] || statusConfig.PENDING;
          return (
            <div key={order.id} className="order-card">
              <div className="order-card-header">
                <div>
                  <h3>Order #{order.id}</h3>
                  <p className="order-date">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <div className="order-status" style={{ '--status-color': config.color }}>
                  {config.icon}
                  <span>{config.label}</span>
                </div>
              </div>

              <div className="order-items-preview">
                {order.items.map((item) => (
                  <div key={item.id} className="order-item-mini">
                    <img src={item.product.image} alt={item.product.name} />
                    <div>
                      <p className="item-name">{item.product.name}</p>
                      <p className="item-detail">Qty: {item.quantity} × ₹{item.price.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="order-card-footer">
                <div className="shipping-info">
                  <p>📍 {order.shippingCity}, {order.shippingState} — {order.shippingPincode}</p>
                </div>
                <div className="order-total">
                  <span>Total:</span>
                  <strong>₹{order.total.toLocaleString()}</strong>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
