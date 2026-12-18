
import { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';

function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await API.post('/auth/login', form);

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('name', res.data.name);
      localStorage.setItem('role', res.data.role);

      window.location.href =
        res.data.role === 'ADMIN' ? '/admin' : '/products';

    } catch {
      setError('Invalid email or password!');
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: '#06060b',
      position: 'relative',
      overflow: 'hidden'
    }}>

      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(160deg, #0f0524 0%, #1a0a2e 30%, #120826 60%, #06060b 100%)'
      }}>

        <div style={{
          position: 'absolute',
          width: 450,
          height: 450,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(168,85,247,0.35) 0%, transparent 70%)',
          filter: 'blur(80px)',
          top: '5%',
          left: '15%',
          animation: 'float-slow 8s ease-in-out infinite'
        }} />

        <div style={{
          position: 'absolute',
          width: 350,
          height: 350,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(236,72,153,0.25) 0%, transparent 70%)',
          filter: 'blur(70px)',
          bottom: '10%',
          right: '10%',
          animation: 'float-slow 11s ease-in-out infinite',
          animationDelay: '-4s'
        }} />

        <div style={{
          position: 'absolute',
          width: 200,
          height: 200,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(249,115,22,0.2) 0%, transparent 70%)',
          filter: 'blur(60px)',
          top: '50%',
          left: '60%',
          animation: 'float-slow 14s ease-in-out infinite',
          animationDelay: '-7s'
        }} />

        <div style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.03,
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />

        <div style={{
          position: 'relative',
          zIndex: 1,
          textAlign: 'center',
          padding: 50,
          animation: 'fadeInUp 0.8s ease'
        }}>

          <div style={{
            fontFamily: 'Outfit, sans-serif',
            fontSize: 32,
            fontWeight: 800,
            background: 'linear-gradient(135deg, #a855f7, #ec4899, #f97316)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: 40,
            letterSpacing: -0.5
          }}>
            SMARTSHOP
          </div>

          <div style={{
            width: 120,
            height: 120,
            borderRadius: 30,
            background: 'linear-gradient(135deg, rgba(168,85,247,0.15), rgba(236,72,153,0.1))',
            border: '1px solid rgba(168,85,247,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 56,
            margin: '0 auto 32px',
            animation: 'float 4s ease-in-out infinite',
            boxShadow: '0 20px 60px rgba(168,85,247,0.15)'
          }}>
            🛍️
          </div>

          <h2 style={{
            fontFamily: 'Outfit, sans-serif',
            fontSize: 44,
            fontWeight: 800,
            marginBottom: 14,
            lineHeight: 1.1
          }}>
            Welcome<br />
            <span style={{
              background: 'linear-gradient(135deg, #a855f7, #ec4899)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Back!
            </span>
          </h2>

          <p style={{
            color: 'rgba(255,255,255,0.4)',
            fontSize: 15,
            lineHeight: 1.8,
            maxWidth: 340,
            margin: '0 auto 36px'
          }}>
            Sign in to your personalized shopping experience with AI-powered recommendations.
          </p>

          <div style={{
            display: 'flex',
            gap: 20,
            justifyContent: 'center'
          }}>
            {[
              { icon: '🔒', label: 'Secure' },
              { icon: '⚡', label: 'Fast' },
              { icon: '✨', label: 'AI-Powered' }
            ].map((b, i) => (
              <div key={i} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 12,
                color: 'rgba(255,255,255,0.35)',
                animation: `fadeInUp 0.5s ease ${0.5 + i * 0.1}s both`
              }}>
                <span style={{ fontSize: 16 }}>{b.icon}</span>
                {b.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 60px',
        background: 'linear-gradient(180deg, rgba(255,255,255,0.02) 0%, transparent 100%)'
      }}>

        <div style={{
          width: '100%',
          maxWidth: 400,
          animation: 'fadeInUp 0.6s ease 0.2s both'
        }}>

          <h2 style={{
            fontFamily: 'Outfit, sans-serif',
            fontSize: 32,
            fontWeight: 800,
            marginBottom: 6
          }}>
            Sign In
          </h2>

          <p style={{
            color: 'rgba(255,255,255,0.35)',
            marginBottom: 36,
            fontSize: 14
          }}>
            Enter your credentials to continue
          </p>

          {error && (
            <div style={{
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.2)',
              color: '#ef4444',
              padding: '13px 18px',
              borderRadius: 14,
              fontSize: 13,
              marginBottom: 24
            }}>
              ⚠ {error}
            </div>
          )}

          <div style={{ marginBottom: 28 }}>
            <label style={{
              display: 'block',
              fontSize: 12,
              fontWeight: 600,
              color: 'rgba(255,255,255,0.4)',
              marginBottom: 10
            }}>
              Email Address
            </label>

            <input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              style={{
                width: '100%',
                padding: 15,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 14,
                color: 'white',
                fontSize: 15,
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ marginBottom: 28 }}>
            <label style={{
              display: 'block',
              fontSize: 12,
              fontWeight: 600,
              color: 'rgba(255,255,255,0.4)',
              marginBottom: 10
            }}>
              Password
            </label>

            <input
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && submit()}
              style={{
                width: '100%',
                padding: 15,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 14,
                color: 'white',
                fontSize: 15,
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          <div style={{ textAlign: 'right', marginBottom: 28 }}>
            <span style={{
              fontSize: 12,
              color: '#a855f7',
              cursor: 'pointer'
            }}>
              Forgot password?
            </span>
          </div>

          <button
            onClick={submit}
            disabled={loading}
            style={{
              width: '100%',
              padding: 17,
              background: loading
                ? 'rgba(168,85,247,0.5)'
                : 'linear-gradient(135deg, #a855f7 0%, #ec4899 50%, #f97316 100%)',
              color: 'white',
              border: 'none',
              borderRadius: 14,
              fontSize: 15,
              fontWeight: 700,
              cursor: loading ? 'wait' : 'pointer',
              boxShadow: '0 8px 30px rgba(168,85,247,0.3)'
            }}
          >
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>

          <p style={{
            textAlign: 'center',
            marginTop: 30,
            fontSize: 14,
            color: 'rgba(255,255,255,0.35)'
          }}>
            Don't have an account?{' '}
            <Link to="/register" style={{
              color: '#a855f7',
              textDecoration: 'none',
              fontWeight: 600
            }}>
              Create one
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Login;
