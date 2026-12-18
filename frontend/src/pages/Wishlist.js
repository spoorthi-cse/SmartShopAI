
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api';

function Wishlist({ showToast }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);

  const navigate = useNavigate();

  // Load saved wishlist items
  const fetchWishlist = async () => {
    try {
      const token = localStorage.getItem('token');

      if (!token) {
        showToast?.('Please login to view your wishlist');
        navigate('/login');
        return;
      }

      const res = await API.get('/wishlist');
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error('Wishlist loading error:', error);
      showToast?.('Unable to load wishlist');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Remove item from wishlist
  const removeItem = async wishlistId => {
    setRemovingId(wishlistId);

    try {
      await API.delete(`/wishlist/${wishlistId}`);

      setItems(current =>
        current.filter(item => item.id !== wishlistId)
      );

      showToast?.('Product removed from wishlist');
    } catch (error) {
      console.error('Remove wishlist error:', error);
      showToast?.(
        error.response?.data?.message ||
        'Unable to remove product'
      );
    } finally {
      setRemovingId(null);
    }
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        paddingTop: 130,
        textAlign: 'center',
        color: 'white',
        background: 'var(--bg-primary)'
      }}>
        Loading your wishlist...
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      padding: '110px 30px 50px',
      background: 'var(--bg-primary)',
      color: 'white',
      fontFamily: 'Inter, sans-serif'
    }}>
      <div style={{
        maxWidth: 1200,
        margin: '0 auto'
      }}>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 15,
          marginBottom: 30
        }}>
          <div>
            <p style={{
              color: '#ec4899',
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 2
            }}>
              YOUR COLLECTION
            </p>

            <h1 style={{
              fontSize: 32,
              margin: '8px 0'
            }}>
              ♡ My Wishlist
            </h1>

            <p style={{ color: '#aaa' }}>
              {items.length} saved {items.length === 1 ? 'product' : 'products'}
            </p>
          </div>

          <Link
            to="/products"
            style={{
              padding: '12px 20px',
              borderRadius: 12,
              background: 'linear-gradient(135deg,#a855f7,#ec4899)',
              color: 'white',
              textDecoration: 'none',
              fontWeight: 700
            }}
          >
            Continue Shopping
          </Link>
        </div>

        {items.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '80px 20px',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 20
          }}>
            <div style={{ fontSize: 65 }}>♡</div>

            <h2>Your wishlist is empty</h2>

            <p style={{ color: '#aaa', marginBottom: 25 }}>
              Save products you love and find them here anytime.
            </p>

            <Link
              to="/products"
              style={{
                display: 'inline-block',
                padding: '13px 25px',
                borderRadius: 12,
                background: 'linear-gradient(135deg,#a855f7,#ec4899)',
                color: 'white',
                textDecoration: 'none',
                fontWeight: 700
              }}
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill,minmax(230px,1fr))',
            gap: 22
          }}>
            {items.map(item => {
              const product = item.product;

              if (!product) return null;

              return (
                <div
                  key={item.id}
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 18,
                    overflow: 'hidden'
                  }}
                >
                  <Link
                    to={`/product/${product.id}`}
                    style={{ textDecoration: 'none' }}
                  >
                    <div style={{
                      height: 210,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'rgba(168,85,247,0.06)'
                    }}>
                      {product.imageUrl || product.image_url ? (
                        <img
                          src={product.imageUrl || product.image_url}
                          alt={product.name}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain'
                          }}
                        />
                      ) : (
                        <span style={{ fontSize: 65 }}>🛍️</span>
                      )}
                    </div>
                  </Link>

                  <div style={{ padding: 18 }}>
                    <p style={{
                      color: '#a855f7',
                      fontSize: 11,
                      textTransform: 'uppercase'
                    }}>
                      {product.category || 'Uncategorized'}
                    </p>

                    <Link
                      to={`/product/${product.id}`}
                      style={{
                        color: 'white',
                        textDecoration: 'none'
                      }}
                    >
                      <h3>{product.name}</h3>
                    </Link>

                    <h2 style={{
                      color: '#fbbf24',
                      margin: '12px 0'
                    }}>
                      ₹{Number(product.price || 0).toLocaleString('en-IN')}
                    </h2>

                    <button
                      onClick={() => removeItem(item.id)}
                      disabled={removingId === item.id}
                      style={{
                        width: '100%',
                        padding: 12,
                        border: '1px solid rgba(236,72,153,0.4)',
                        borderRadius: 10,
                        background: 'rgba(236,72,153,0.1)',
                        color: '#ec4899',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {removingId === item.id
                        ? 'Removing...'
                        : '♥ Remove from Wishlist'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Wishlist;
