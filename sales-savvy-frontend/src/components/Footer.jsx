export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">
          <div className="footer-section">
            <h3>🛍️ Sales Savvy</h3>
            <p>Your one-stop destination for premium products at unbeatable prices. Shop smart, shop savvy.</p>
          </div>
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="/">Home</a></li>
              <li><a href="/products">Products</a></li>
              <li><a href="/cart">Cart</a></li>
              <li><a href="/orders">Orders</a></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Categories</h4>
            <ul>
              <li><a href="/products?category=Smartphones">Smartphones</a></li>
              <li><a href="/products?category=Laptops">Laptops</a></li>
              <li><a href="/products?category=Fragrances">Fragrances</a></li>
              <li><a href="/products?category=Groceries">Groceries</a></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Contact</h4>
            <ul>
              <li>📧 support@salessavvy.com</li>
              <li>📞 +91 9876543210</li>
              <li>📍 Bangalore, India</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Sales Savvy. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
