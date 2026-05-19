import { NavLink, Outlet } from 'react-router-dom';
import { FaChartLine, FaBox, FaUsers, FaShoppingCart } from 'react-icons/fa';
import './AdminLayout.css';

export default function AdminLayout() {
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <h2>Admin Panel</h2>
        </div>
        <nav className="admin-nav">
          <NavLink to="/admin" end className={({ isActive }) => (isActive ? 'admin-nav-link active' : 'admin-nav-link')}>
            <FaChartLine className="admin-nav-icon" /> Dashboard
          </NavLink>
          <NavLink to="/admin/products" className={({ isActive }) => (isActive ? 'admin-nav-link active' : 'admin-nav-link')}>
            <FaBox className="admin-nav-icon" /> Products
          </NavLink>
          {/* Future implementation: 
          <NavLink to="/admin/orders" className={({ isActive }) => (isActive ? 'admin-nav-link active' : 'admin-nav-link')}>
            <FaShoppingCart className="admin-nav-icon" /> Orders
          </NavLink>
          */}
        </nav>
      </aside>
      <div className="admin-main-content">
        <Outlet />
      </div>
    </div>
  );
}
