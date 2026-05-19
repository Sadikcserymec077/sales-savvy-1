import { useState, useEffect } from 'react';
import { productAPI, categoryAPI } from '../services/api';
import { FaEdit, FaTrash, FaPlus, FaTimes } from 'react-icons/fa';
import toast from 'react-hot-toast';
import './AdminProducts.css';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    category: '',
    imageUrl: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [productsRes, categoriesRes] = await Promise.all([
        productAPI.getAll({ size: 100 }), // Get up to 100 products for admin view
        categoryAPI.getAll()
      ]);
      setProducts(productsRes.data?.content || productsRes.data || []);
      setCategories(categoriesRes.data || []);
    } catch (err) {
      toast.error('Failed to load products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      stock: '',
      category: categories.length > 0 ? categories[0].id : '',
      imageUrl: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      category: product.category?.id || '',
      imageUrl: product.image || ''
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock, 10),
        image: formData.imageUrl,
        category: { id: parseInt(formData.category, 10) }
      };

      if (editingProduct) {
        await productAPI.update(editingProduct.id, payload);
        toast.success('Product updated successfully');
      } else {
        await productAPI.add(payload);
        toast.success('Product added successfully');
      }
      
      closeModal();
      fetchData(); // Refresh list
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    
    try {
      await productAPI.delete(id);
      toast.success('Product deleted successfully');
      fetchData(); // Refresh list
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product');
    }
  };

  if (loading) {
    return <div className="loading-spinner"><div className="spinner"></div></div>;
  }

  return (
    <div className="admin-products-container">
      <div className="admin-products-header">
        <h2>Product Management</h2>
        <button className="btn-primary add-btn" onClick={openAddModal}>
          <FaPlus /> Add Product
        </button>
      </div>

      <div className="table-responsive">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center">No products found.</td>
              </tr>
            ) : (
              products.map(product => (
                <tr key={product.id}>
                  <td>#{product.id}</td>
                  <td>
                    {product.image ? (
                      <img src={product.image} alt={product.name} className="admin-product-img" />
                    ) : (
                      <div className="admin-product-img-placeholder">No Img</div>
                    )}
                  </td>
                  <td className="font-medium">{product.name}</td>
                  <td><span className="category-badge">{product.category?.name || 'Uncategorized'}</span></td>
                  <td>₹{product.price.toLocaleString('en-IN')}</td>
                  <td className="actions-cell">
                    <button className="action-btn edit" onClick={() => openEditModal(product)} title="Edit">
                      <FaEdit />
                    </button>
                    <button className="action-btn delete" onClick={() => handleDelete(product.id)} title="Delete">
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
              <button className="close-btn" onClick={closeModal}><FaTimes /></button>
            </div>
            <form onSubmit={handleSubmit} className="admin-form">
              <div className="form-group">
                <label>Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleInputChange} required />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Price (₹)</label>
                  <input type="number" name="price" value={formData.price} onChange={handleInputChange} required min="0" step="0.01" />
                </div>
                <div className="form-group">
                  <label>Stock</label>
                  <input type="number" name="stock" value={formData.stock} onChange={handleInputChange} required min="0" />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  {categories.length > 0 ? (
                    <select name="category" value={formData.category} onChange={handleInputChange} required>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  ) : (
                    <input type="text" name="category" value={formData.category} onChange={handleInputChange} required placeholder="e.g. Electronics" />
                  )}
                </div>
                <div className="form-group">
                  <label>Image URL</label>
                  <input type="url" name="imageUrl" value={formData.imageUrl} onChange={handleInputChange} placeholder="https://example.com/image.jpg" />
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea name="description" value={formData.description} onChange={handleInputChange} required rows="4"></textarea>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn-primary">{editingProduct ? 'Update Product' : 'Save Product'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
