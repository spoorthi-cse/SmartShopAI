
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate
} from 'react-router-dom';

import { useState, useEffect } from 'react';

import Wishlist from './pages/Wishlist';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import Orders from './pages/Orders';
import FloatingAIChat from './pages/FloatingAIChat';
import AdminDashboard from './pages/AdminDashboard';
import AdminOrders from './pages/AdminOrders';

import API from './api';

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return null;
}

function AdminRoute({ children }) {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (role !== 'ADMIN') {
    return <Navigate to="/products" replace />;
  }

  return children;
}

function App() {
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [dot, setDot] = useState({ x: 0, y: 0 });
  const [cartCount, setCartCount] = useState(0);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (token) {
      API.get('/cart')
        .then(res => setCartCount(res.data.length))
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    const move = (e) => {
      setCursor({ x: e.clientX - 12, y: e.clientY - 12 });

      setTimeout(() => {
        setDot({ x: e.clientX - 3, y: e.clientY - 3 });
      }, 80);
    };

    window.addEventListener('mousemove', move);

    return () => window.removeEventListener('mousemove', move);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  return (
    <BrowserRouter>
      <ScrollToTop />

      <div className="cursor" style={{ left: cursor.x, top: cursor.y }} />
      <div className="cursor-dot" style={{ left: dot.x, top: dot.y }} />

      <div style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          width: 600,
          height: 600,
          borderRadius: '50%',
          filter: 'blur(120px)',
          opacity: 0.08,
          background: 'radial-gradient(circle, #a855f7, transparent 70%)',
          top: '-20%',
          right: '-10%',
          animation: 'float-slow 20s ease-in-out infinite'
        }} />

        <div style={{
          position: 'absolute',
          width: 500,
          height: 500,
          borderRadius: '50%',
          filter: 'blur(120px)',
          opacity: 0.06,
          background: 'radial-gradient(circle, #ec4899, transparent 70%)',
          bottom: '-15%',
          left: '-5%',
          animation: 'float-slow 25s ease-in-out infinite',
          animationDelay: '-8s'
        }} />
      </div>

      <Navbar cartCount={cartCount} />

      <FloatingAIChat />

      <div style={{ position: 'relative', zIndex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/products"
            element={
              <Products
                setCartCount={setCartCount}
                showToast={showToast}
              />
            }
          />

          <Route
            path="/product/:id"
            element={
              <ProductDetail
                setCartCount={setCartCount}
                showToast={showToast}
              />
            }
          />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/cart"
            element={<Cart setCartCount={setCartCount} />}
          />

          <Route
            path="/wishlist"
            element={<Wishlist showToast={showToast} />}
          />

          <Route
            path="/checkout"
            element={<Checkout setCartCount={setCartCount} />}
          />

          <Route path="/order-success" element={<OrderSuccess />} />

          <Route path="/orders" element={<Orders />} />

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />

          <Route
            path="/admin/orders"
            element={
              <AdminRoute>
                <AdminOrders />
              </AdminRoute>
            }
          />
        </Routes>
      </div>

      {toast && (
        <div className="toast">
          <span style={{
            display: 'inline-block',
            width: 20,
            height: 20,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #22c55e, #16a34a)',
            textAlign: 'center',
            lineHeight: '20px',
            fontSize: 11,
            marginRight: 10
          }}>
            ✓
          </span>

          {toast}
        </div>
      )}
    </BrowserRouter>
  );
}

export default App;
