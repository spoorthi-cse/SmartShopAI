
import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';

function Navbar({ cartCount }) {
  const token = localStorage.getItem('token');
  const name = localStorage.getItem('name');
  const role = localStorage.getItem('role');

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);

    window.addEventListener('scroll', onScroll);

    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  const logout = () => {
    localStorage.clear();
    window.location.href = '/';
  };

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>

      <Link to="/" className="logo">
        SMARTSHOP
      </Link>

      <div className="nav-links">

        <Link to="/">Home</Link>

        <Link to="/products">Shop</Link>

        {token ? (
          <>
            <Link to="/orders">My Orders</Link>

            {role === 'ADMIN' && (
              <>
                <Link
                  to="/admin"
                  style={{
                    color: '#c084fc',
                    fontWeight: 600
                  }}
                >
                  ⚙ Admin Dashboard
                </Link>

                <Link
                  to="/admin/orders"
                  style={{
                    color: '#ec4899',
                    fontWeight: 600
                  }}
                >
                  📦 Manage Orders
                </Link>
              </>
            )}

            <Link
              to="/wishlist"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}
            >
              <span style={{
                fontSize: 20,
                color: '#ec4899'
              }}>
                ♡
              </span>
              Wishlist
            </Link>

            <Link
              to="/cart"
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <span style={{ fontSize: 18 }}>🛒</span>

              {cartCount > 0 && (
                <span className="cart-badge">
                  {cartCount}
                </span>
              )}
            </Link>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              borderLeft: '1px solid rgba(255,255,255,0.08)',
              paddingLeft: 20,
              marginLeft: 4
            }}>

              <div style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #a855f7, #ec4899)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 13,
                fontWeight: 700,
                color: 'white'
              }}>
                {name?.charAt(0)?.toUpperCase() || 'U'}
              </div>

              <span style={{
                color: 'rgba(255,255,255,0.5)',
                fontSize: 13,
                fontWeight: 500
              }}>
                {name?.split(' ')[0]}
              </span>

              <span
                onClick={logout}
                style={{
                  color: 'rgba(255,255,255,0.4)',
                  fontSize: 12,
                  cursor: 'pointer',
                  padding: '6px 14px',
                  borderRadius: 8,
                  border: '1px solid rgba(255,255,255,0.08)',
                  transition: 'all 0.2s',
                  fontWeight: 500
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'rgba(239,68,68,0.3)';
                  e.currentTarget.style.color = '#ef4444';
                  e.currentTarget.style.background = 'rgba(239,68,68,0.08)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                  e.currentTarget.style.color = 'rgba(255,255,255,0.4)';
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                Logout
              </span>

            </div>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>

            <Link
              to="/register"
              className="btn btn-primary"
              style={{
                padding: '10px 24px',
                fontSize: 12
              }}
            >
              Sign Up
            </Link>
          </>
        )}

      </div>
    </nav>
  );
}

export default Navbar;
