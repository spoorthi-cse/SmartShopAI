import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function OrderSuccess() {
  const [visible, setVisible] = useState(false);
  const [confetti, setConfetti] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    setTimeout(() => setVisible(true), 100);

    const colors = ['#a855f7', '#ec4899', '#f97316', '#22c55e', '#fbbf24', '#6366f1'];

    const particles = Array.from({ length: 40 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2,
      duration: 2 + Math.random() * 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 4 + Math.random() * 8,
      rotation: Math.random() * 360,
    }));

    setConfetti(particles);

    // ✅ Optional auto redirect after 5 sec
    // setTimeout(() => navigate('/orders'), 5000);

  }, []);

  return (
    <div style={{
      background: 'var(--bg-primary)',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      padding: 20,
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Confetti */}
      {confetti.map(p => (
        <div key={p.id} style={{
          position: 'absolute',
          left: `${p.left}%`,
          top: -20,
          width: p.size,
          height: p.size,
          background: p.color,
          borderRadius: '50%',
          animation: `confetti-fall ${p.duration}s ease-in ${p.delay}s both`
        }} />
      ))}

      <div style={{
        textAlign: 'center',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(30px)',
        transition: 'all 0.8s ease'
      }}>

        <h1 style={{ fontSize: 48, marginBottom: 10 }}>
          🎉 Order Placed!
        </h1>

        <p style={{ opacity: 0.6, marginBottom: 30 }}>
          Your order will be delivered in 3–5 days
        </p>

        <div style={{ display: 'flex', gap: 15, justifyContent: 'center' }}>
          <Link to="/orders" className="btn btn-primary">
            View Orders
          </Link>

          <Link to="/products" className="btn btn-outline">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default OrderSuccess;