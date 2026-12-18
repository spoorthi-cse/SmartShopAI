
import { useEffect, useState } from 'react';
import API from '../api';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const emptyForm = {
    name: '',
    description: '',
    price: '',
    stock: '',
    category: '',
    imageUrl: '',
    featured: false
  };

  const [form, setForm] = useState(emptyForm);

  // Load dashboard statistics and products
  const loadDashboard = async () => {
    setLoading(true);
    setError('');

    try {
      const [statsResponse, productsResponse] = await Promise.all([
        API.get('/admin/dashboard'),
        API.get('/products')
      ]);

      setStats(statsResponse.data);
      setProducts(productsResponse.data);
    } catch (err) {
      setError(
        err.response?.status === 403
          ? 'Access denied. Login with an admin account.'
          : 'Unable to load dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  // Form input handler
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  // Add or update product
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError('');
    setMessage('');

    const productData = {
      name: form.name.trim(),
      description: form.description,
      price: Number(form.price),
      stock: Number(form.stock),
      category: form.category.trim(),
      imageUrl: form.imageUrl.trim(),
      featured: form.featured
    };

    try {
      if (editingId) {
        await API.put(`/products/${editingId}`, productData);
        setMessage('Product updated successfully!');
      } else {
        await API.post('/products', productData);
        setMessage('Product added successfully!');
      }

      setForm(emptyForm);
      setEditingId(null);

      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save product. Check your backend API.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Edit product
  const handleEdit = (product) => {
    setEditingId(product.id);

    setForm({
      name: product.name || '',
      description: product.description || '',
      price: product.price ?? '',
      stock: product.stock ?? '',
      category: product.category || '',
      imageUrl: product.imageUrl || product.image_url || '',
      featured: Boolean(product.featured)
    });

    setMessage('');
    setError('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setMessage('');
  };

  // Delete product
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    );

    if (!confirmed) return;

    try {
      await API.delete(`/products/${id}`);

      setMessage('Product deleted successfully!');
      await loadDashboard();
    } catch (err) {
      setError('Unable to delete product.');
    }
  };

  const cards = stats ? [
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: '📦'
    },
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: '👥'
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: '🛍️'
    },
    {
      title: 'Total Sales',
      value: `₹${Number(stats.totalSales || 0).toLocaleString('en-IN')}`,
      icon: '💰'
    }
  ] : [];

  const inputStyle = {
    width: '100%',
    padding: '13px 15px',
    background: '#151521',
    border: '1px solid rgba(168,85,247,0.2)',
    borderRadius: 10,
    color: 'white',
    fontSize: 14,
    outline: 'none',
    boxSizing: 'border-box'
  };

  const labelStyle = {
    display: 'block',
    color: '#aaa',
    fontSize: 13,
    marginBottom: 8
  };

  const buttonStyle = {
    padding: '11px 20px',
    border: 'none',
    borderRadius: 9,
    color: 'white',
    fontWeight: 600,
    cursor: 'pointer'
  };

  return (
    <div style={{
      minHeight: '100vh',
      padding: '110px 5% 60px',
      color: 'white',
      background: '#080811'
    }}>

      {/* Dashboard Header */}
      <h1 style={{
        fontSize: 34,
        fontWeight: 800,
        marginBottom: 8
      }}>
        Admin Dashboard
      </h1>

      <p style={{
        color: 'rgba(255,255,255,0.5)',
        marginBottom: 35
      }}>
        Manage your SmartShopAI store.
      </p>

      {loading && <p>Loading dashboard...</p>}

      {error && (
        <p style={{
          color: '#ef4444',
          marginBottom: 20
        }}>
          {error}
        </p>
      )}

      {message && (
        <p style={{
          color: '#22c55e',
          marginBottom: 20
        }}>
          {message}
        </p>
      )}

      {/* Statistics */}
      {stats && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 22,
          marginBottom: 50
        }}>
          {cards.map(card => (
            <div
              key={card.title}
              style={{
                padding: 28,
                borderRadius: 18,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(168,85,247,0.2)',
                boxShadow: '0 10px 30px rgba(0,0,0,0.15)'
              }}
            >
              <div style={{
                fontSize: 32,
                marginBottom: 18
              }}>
                {card.icon}
              </div>

              <p style={{
                color: 'rgba(255,255,255,0.5)',
                fontSize: 14,
                marginBottom: 12
              }}>
                {card.title}
              </p>

              <h2 style={{
                fontSize: 30,
                fontWeight: 800
              }}>
                {card.value}
              </h2>
            </div>
          ))}
        </div>
      )}

      {/* Product Form */}
      <div style={{
        background: 'rgba(255,255,255,0.035)',
        border: '1px solid rgba(168,85,247,0.2)',
        borderRadius: 18,
        padding: 28,
        marginBottom: 45
      }}>

        <h2 style={{
          fontSize: 23,
          marginBottom: 25
        }}>
          {editingId ? '✏️ Edit Product' : '➕ Add New Product'}
        </h2>

        <form onSubmit={handleSubmit}>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: 20
          }}>

            <div>
              <label style={labelStyle}>Product Name</label>
              <input
                style={inputStyle}
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter product name"
                required
              />
            </div>

            <div>
              <label style={labelStyle}>Category</label>
              <input
                style={inputStyle}
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="Electronics, Fashion..."
                required
              />
            </div>

            <div>
              <label style={labelStyle}>Price (₹)</label>
              <input
                style={inputStyle}
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                min="0.01"
                step="0.01"
                required
              />
            </div>

            <div>
              <label style={labelStyle}>Stock Quantity</label>
              <input
                style={inputStyle}
                type="number"
                name="stock"
                value={form.stock}
                onChange={handleChange}
                min="0"
                required
              />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Image URL</label>
              <input
                style={inputStyle}
                name="imageUrl"
                value={form.imageUrl}
                onChange={handleChange}
                placeholder="https://example.com/product.jpg"
              />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Description</label>
              <textarea
                style={{
                  ...inputStyle,
                  minHeight: 100,
                  resize: 'vertical'
                }}
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter product description"
              />
            </div>

          </div>

          <label style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            marginTop: 20,
            color: '#ccc',
            fontSize: 14
          }}>
            <input
              type="checkbox"
              name="featured"
              checked={form.featured}
              onChange={handleChange}
            />
            Featured Product
          </label>

          <div style={{
            display: 'flex',
            gap: 12,
            marginTop: 25,
            flexWrap: 'wrap'
          }}>
            <button
              type="submit"
              disabled={saving}
              style={{
                ...buttonStyle,
                background: 'linear-gradient(135deg, #a855f7, #ec4899)',
                opacity: saving ? 0.6 : 1
              }}
            >
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Product'
                  : 'Add Product'}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                style={{
                  ...buttonStyle,
                  background: '#333'
                }}
              >
                Cancel
              </button>
            )}
          </div>

        </form>
      </div>

      {/* Product List */}
      <div>
        <h2 style={{
          fontSize: 24,
          marginBottom: 22
        }}>
          📦 Manage Products ({products.length})
        </h2>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 20
        }}>

          {products.map(product => (
            <div
              key={product.id}
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(168,85,247,0.15)',
                borderRadius: 16,
                overflow: 'hidden'
              }}
            >

              {(product.imageUrl || product.image_url) ? (
                <img
                  src={product.imageUrl || product.image_url}
                  alt={product.name}
                  style={{
                    width: '100%',
                    height: 180,
                    objectFit: 'cover'
                  }}
                />
              ) : (
                <div style={{
                  height: 180,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 50,
                  background: '#171323'
                }}>
                  📦
                </div>
              )}

              <div style={{ padding: 18 }}>

                <h3 style={{
                  fontSize: 17,
                  marginBottom: 8
                }}>
                  {product.name}
                </h3>

                <p style={{
                  color: '#a855f7',
                  fontWeight: 700,
                  marginBottom: 8
                }}>
                  ₹{Number(product.price || 0).toLocaleString('en-IN')}
                </p>

                <p style={{
                  color: '#999',
                  fontSize: 13,
                  marginBottom: 5
                }}>
                  Category: {product.category || 'N/A'}
                </p>

                <p style={{
                  color: '#999',
                  fontSize: 13,
                  marginBottom: 15
                }}>
                  Stock: {product.stock ?? 'N/A'}
                </p>

                <div style={{
                  display: 'flex',
                  gap: 10
                }}>
                  <button
                    onClick={() => handleEdit(product)}
                    style={{
                      ...buttonStyle,
                      background: '#7c3aed',
                      flex: 1
                    }}
                  >
                    ✏️ Edit
                  </button>

                  <button
                    onClick={() => handleDelete(product.id)}
                    style={{
                      ...buttonStyle,
                      background: '#dc2626',
                      flex: 1
                    }}
                  >
                    🗑 Delete
                  </button>
                </div>

              </div>
            </div>
          ))}

        </div>

        {!loading && products.length === 0 && (
          <p style={{ color: '#999' }}>
            No products found.
          </p>
        )}
      </div>

    </div>
  );
}

export default AdminDashboard;
