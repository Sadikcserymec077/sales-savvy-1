import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { HiShoppingCart, HiUser, HiLogout, HiMenu, HiX, HiSearch } from 'react-icons/hi';
import { useState } from 'react';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setMobileOpen(false);
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" onClick={() => setMobileOpen(false)}>
          <span className="brand-icon">🛍️</span>
          <span className="brand-text">Sales Savvy</span>
        </Link>

        <form className="navbar-search" onSubmit={handleSearch}>
          <HiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <HiX /> : <HiMenu />}
        </button>

        <div className={`navbar-links ${mobileOpen ? 'active' : ''}`}>
          <Link to="/products" className="nav-link" onClick={() => setMobileOpen(false)}>Products</Link>

          {isAuthenticated ? (
            <>
              {isAdmin && (
                <Link to="/admin" className="nav-link" onClick={() => setMobileOpen(false)}>Admin</Link>
              )}
              <Link to="/orders" className="nav-link" onClick={() => setMobileOpen(false)}>My Orders</Link>
              <Link to="/cart" className="nav-link cart-link" onClick={() => setMobileOpen(false)}>
                <HiShoppingCart />
                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </Link>
              <div className="nav-user">
                <HiUser />
                <span>{user?.name}</span>
              </div>
              <button className="nav-link logout-btn" onClick={handleLogout}>
                <HiLogout />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link" onClick={() => setMobileOpen(false)}>Login</Link>
              <Link to="/register" className="nav-link btn-register" onClick={() => setMobileOpen(false)}>Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
