import { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { FaUsers, FaShoppingCart, FaRupeeSign } from 'react-icons/fa';
import toast from 'react-hot-toast';
import './AdminDashboard.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#a28cff', '#ff6b6b', '#4ecdc4', '#ffe66d'];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getStats();
      setStats(res.data);
    } catch (err) {
      toast.error('Failed to load admin statistics');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading-spinner"><div className="spinner"></div></div>;
  }

  if (!stats) return null;

  return (
    <div className="admin-dashboard container">
      <div className="dashboard-header">
        <h1>Admin Analytics Dashboard</h1>
        <p>Real-time overview of your e-commerce platform</p>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon users"><FaUsers /></div>
          <div className="kpi-content">
            <h3>Total Users</h3>
            <p className="kpi-value">{stats.totalUsers}</p>
          </div>
        </div>
        
        <div className="kpi-card">
          <div className="kpi-icon orders"><FaShoppingCart /></div>
          <div className="kpi-content">
            <h3>Total Orders</h3>
            <p className="kpi-value">{stats.totalOrders}</p>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon revenue"><FaRupeeSign /></div>
          <div className="kpi-content">
            <h3>Total Revenue</h3>
            <p className="kpi-value">₹{(stats.totalRevenue || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</p>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Revenue by Category</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={stats.revenueByCategory}
                margin={{ top: 20, right: 30, left: 20, bottom: 50 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                <XAxis 
                  dataKey="name" 
                  angle={-45} 
                  textAnchor="end" 
                  tick={{ fontSize: 12, fill: '#6b7280' }} 
                  interval={0}
                />
                <YAxis tickFormatter={(val) => `₹${val}`} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <Tooltip 
                  formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <h3>Category Distribution</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.revenueByCategory}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats.revenueByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
