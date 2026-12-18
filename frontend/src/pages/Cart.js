
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';
import './Cart.css';

function Cart({ setCartCount, showToast }) {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const loadCart = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const res = await API.get('/cart');
      const items = Array.isArray(res.data) ? res.data : [];

      setCart(items);

      const count = items.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
      );

      setCartCount?.(count);
    } catch (err) {
      console.error('Unable to load cart:', err);

      if (err.response?.status === 401 || err.response?.status === 403) {
        showToast?.('Please login to view your cart');
        navigate('/login');
        return;
      }

      setError(
        err.response?.data?.message ||
        'Unable to load your cart. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [setCartCount, showToast, navigate]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const remove = async id => {
    try {
      setUpdatingId(id);

      await API.delete(`/cart/${id}`);

      showToast?.('Product removed from cart');
      await loadCart();
    } catch (err) {
      console.error('Unable to remove cart item:', err);
      showToast?.(
        err.response?.data?.message || 'Unable to remove product'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const updateQty = async (id, qty) => {
    if (qty < 1) return;

    try {
      setUpdatingId(id);

      await API.put(`/cart/${id}`, {
        quantity: qty
      });

      await loadCart();
    } catch (err) {
      console.error('Unable to update quantity:', err);
      showToast?.(
        err.response?.data?.message || 'Unable to update quantity'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const total = cart.reduce((sum, item) => {
    const price = Number(item.product?.price || 0);
    const quantity = Number(item.quantity || 0);

    return sum + price * quantity;
  }, 0);

  const formatPrice = amount =>
    Number(amount || 0).toLocaleString('en-IN');

  if (loading) {
    return (
      <div className="cart-container">
        <div className="loader">Loading your cart...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="cart-container">
        <h1 className="cart-title">🛒 Your Cart</h1>

        <div className="empty">
          <p>{error}</p>

          <button onClick={loadCart}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">

      <h1 className="cart-title">🛒 Your Cart</h1>

      {cart.length === 0 ? (
        <div className="empty">
          <div style={{ fontSize: 55 }}>🛍️</div>

          <h2>Your cart is empty</h2>

          <p>
            Looks like you haven't added anything to your cart yet.
          </p>

          <button
            className="checkout-btn"
            onClick={() => navigate('/products')}
          >
            Explore Products →
          </button>
        </div>
      ) : (
        <div className="cart-grid">

          {/* LEFT SIDE - CART ITEMS */}
          <div>
            {cart.map(item => {
              const product = item.product || {};
              const quantity = Number(item.quantity || 1);
              const price = Number(product.price || 0);
              const isUpdating = updatingId === item.id;

              return (
                <div key={item.id} className="cart-card">

                  <div>
                    <h3>{product.name || 'Product'}</h3>

                    <p>
                      ₹{formatPrice(price)} × {quantity}
                    </p>

                    <strong>
                      ₹{formatPrice(price * quantity)}
                    </strong>
                  </div>

                  <div className="qty-box">
                    <button
                      disabled={isUpdating || quantity <= 1}
                      onClick={() => updateQty(item.id, quantity - 1)}
                    >
                      −
                    </button>

                    <span>{quantity}</span>

                    <button
                      disabled={isUpdating}
                      onClick={() => updateQty(item.id, quantity + 1)}
                    >
                      +
                    </button>
                  </div>

                  <button
                    className="remove-btn"
                    disabled={isUpdating}
                    onClick={() => remove(item.id)}
                    aria-label={`Remove ${product.name || 'product'}`}
                  >
                    {isUpdating ? '...' : '✕'}
                  </button>

                </div>
              );
            })}
          </div>

          {/* RIGHT SIDE - ORDER SUMMARY */}
          <div className="summary">

            <h2>Order Summary</h2>

            <div className="row">
              <span>Items</span>
              <span>
                {cart.reduce(
                  (sum, item) => sum + Number(item.quantity || 0),
                  0
                )}
              </span>
            </div>

            <div className="row">
              <span>Subtotal</span>
              <span>₹{formatPrice(total)}</span>
            </div>

            <div className="row light">
              <span>Delivery</span>
              <span>FREE</span>
            </div>

            <hr />

            <div className="row total">
              <span>Total</span>
              <span>₹{formatPrice(total)}</span>
            </div>

            <button
              className="checkout-btn"
              onClick={() => navigate('/checkout')}
            >
              Continue to Checkout →
            </button>

            <button
              onClick={() => navigate('/products')}
              style={{
                width: '100%',
                marginTop: 12,
                padding: 12,
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: 10,
                background: 'transparent',
                color: 'white',
                cursor: 'pointer'
              }}
            >
              ← Continue Shopping
            </button>

          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;
