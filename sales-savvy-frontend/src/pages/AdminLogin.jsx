import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { HiMail, HiLockClosed, HiEye, HiEyeOff } from 'react-icons/hi';
import { FaShieldAlt } from 'react-icons/fa';
import './AdminLogin.css';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('All fields are required');
      return;
    }

    setLoading(true);
    try {
      const res = await authAPI.login({ email, password });
      
      // Strict role check for Admin Panel portal
      const userRole = res.data.user?.role;
      if (userRole !== 'ADMIN') {
        toast.error('Access Denied: You do not have administrator privileges.');
        setLoading(false);
        return;
      }

      login(res.data);
      toast.success(`Welcome to Control Center, Admin ${res.data.user.name}!`);
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid admin credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-auth-page">
      <div className="admin-auth-card">
        <div className="admin-auth-header">
          <div className="admin-auth-icon">
            <FaShieldAlt />
          </div>
          <h1>Sales Savvy</h1>
          <h2>Control Center</h2>
          <p>Sign in to your Administrative account</p>
        </div>

        <form className="admin-auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Admin Email Address</label>
            <div className="input-wrapper">
              <HiMail className="input-icon" />
              <input
                id="email"
                type="email"
                placeholder="admin@salessavvy.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Security Password</label>
            <div className="input-wrapper">
              <HiLockClosed className="input-icon" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button type="button" className="toggle-password" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <HiEyeOff /> : <HiEye />}
              </button>
            </div>
          </div>

          <button type="submit" className="admin-btn admin-btn-primary admin-btn-full" disabled={loading}>
            {loading ? <span className="spinner-sm"></span> : 'Secure Sign In'}
          </button>
        </form>

        <div className="admin-demo-credentials">
          <p><strong>Testing Administrative Credentials:</strong></p>
          <p>Email: <code>admin@salessavvy.com</code></p>
          <p>Password: <code>admin123</code></p>
        </div>
      </div>
    </div>
  );
}
