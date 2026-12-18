import { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';

function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true); setError('');
    try {
      const res = await API.post('/auth/register', form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('name', res.data.name);
      window.location.href = '/products';
    } catch {
      setError('Email already exists or invalid data!');
      setLoading(false);
    }
  };

  const passwordStrength = (pw) => {
    if (!pw) return { width: 0, color: 'transparent', label: '' };
    let score = 0;
    if (pw.length >= 6) score++;
    if (pw.length >= 10) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    const levels = [
      { width: 20, color: '#ef4444', label: 'Weak' },
      { width: 40, color: '#f97316', label: 'Fair' },
      { width: 60, color: '#eab308', label: 'Good' },
      { width: 80, color: '#22c55e', label: 'Strong' },
      { width: 100, color: '#22c55e', label: 'Excellent' },
    ];
    return levels[Math.min(score, 4)];
  };

  const strength = passwordStrength(form.password);

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: '#06060b', position: 'relative', overflow: 'hidden'
    }}>

      {/* Left Panel — immersive branding */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(160deg, #1a0524 0%, #240a2e 30%, #1a0826 60%, #06060b 100%)',
      }}>
        {/* Animated orbs */}
        <div style={{
          position: 'absolute', width: 420, height: 420, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(236,72,153,0.35) 0%, transparent 70%)',
          filter: 'blur(80px)', top: '10%', right: '10%',
          animation: 'float-slow 9s ease-in-out infinite'
        }} />
        <div style={{
          position: 'absolute', width: 350, height: 350, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(249,115,22,0.25) 0%, transparent 70%)',
          filter: 'blur(70px)', bottom: '5%', left: '15%',
          animation: 'float-slow 12s ease-in-out infinite', animationDelay: '-5s'
        }} />
        <div style={{
          position: 'absolute', width: 250, height: 250, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(168,85,247,0.2) 0%, transparent 70%)',
          filter: 'blur(60px)', top: '60%', right: '50%',
          animation: 'float-slow 15s ease-in-out infinite', animationDelay: '-8s'
        }} />

        {/* Grid pattern overlay */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.03,
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />

        <div style={{
          position: 'relative', zIndex: 1, textAlign: 'center', padding: 50,
          animation: 'fadeInUp 0.8s ease'
        }}>
          {/* Logo */}
          <div style={{
            fontFamily: 'Outfit, sans-serif', fontSize: 32, fontWeight: 800,
            background: 'linear-gradient(135deg, #ec4899, #f97316, #a855f7)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            backgroundClip: 'text', marginBottom: 40, letterSpacing: -0.5
          }}>SMARTSHOP</div>

          {/* Illustration */}
          <div style={{
            width: 120, height: 120, borderRadius: 30,
            background: 'linear-gradient(135deg, rgba(236,72,153,0.15), rgba(249,115,22,0.1))',
            border: '1px solid rgba(236,72,153,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 56, margin: '0 auto 32px',
            animation: 'float 4s ease-in-out infinite',
            boxShadow: '0 20px 60px rgba(236,72,153,0.15)'
          }}>✨</div>

          <h2 style={{
            fontFamily: 'Outfit, sans-serif', fontSize: 44, fontWeight: 800,
            marginBottom: 14, lineHeight: 1.1
          }}>
            Join the<br />
            <span style={{
              background: 'linear-gradient(135deg, #ec4899, #f97316)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>Revolution!</span>
          </h2>
          <p style={{
            color: 'rgba(255,255,255,0.4)', fontSize: 15, lineHeight: 1.8,
            maxWidth: 340, margin: '0 auto 36px'
          }}>
            Create your free account and unlock exclusive deals, personalized AI picks, and more.
          </p>

          {/* Feature pills */}
          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: 10,
            justifyContent: 'center', maxWidth: 350, margin: '0 auto'
          }}>
            {[
              { icon: '🆓', label: 'Free Account' },
              { icon: '🤖', label: 'AI Picks' },
              { icon: '🚀', label: 'Fast Delivery' },
              { icon: '♻️', label: 'Easy Returns' },
            ].map((f, i) => (
              <span key={i} style={{
                padding: '8px 16px', borderRadius: 50, fontSize: 12, fontWeight: 600,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'rgba(255,255,255,0.55)',
                display: 'flex', alignItems: 'center', gap: 6,
                animation: `fadeInUp 0.5s ease ${0.5 + i * 0.1}s both`
              }}>
                <span style={{ fontSize: 14 }}>{f.icon}</span>{f.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel — Form */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '40px 60px',
        background: 'linear-gradient(180deg, rgba(255,255,255,0.02) 0%, transparent 100%)'
      }}>
        <div style={{
          width: '100%', maxWidth: 400,
          animation: 'fadeInUp 0.6s ease 0.2s both'
        }}>
          <h2 style={{
            fontFamily: 'Outfit, sans-serif', fontSize: 32, fontWeight: 800,
            marginBottom: 6
          }}>Create Account</h2>
          <p style={{
            color: 'rgba(255,255,255,0.35)', marginBottom: 36, fontSize: 14
          }}>Start your shopping journey today</p>

          {error && (
            <div style={{
              background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
              color: '#ef4444', padding: '13px 18px', borderRadius: 14,
              fontSize: 13, marginBottom: 24, fontWeight: 500,
              display: 'flex', alignItems: 'center', gap: 8
            }}>
              <span style={{ fontSize: 16 }}>⚠</span> {error}
            </div>
          )}

          {/* Name field */}
          <div style={{ marginBottom: 24 }}>
            <label style={{
              display: 'block', fontSize: 12, fontWeight: 600,
              color: 'rgba(255,255,255,0.4)', marginBottom: 10, letterSpacing: 0.5
            }}>Full Name</label>
            <div style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 14, overflow: 'hidden', position: 'relative'
            }}>
              <span style={{
                position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)',
                fontSize: 16, opacity: 0.3
              }}>👤</span>
              <input
                placeholder="John Doe"
                value={form.name}
                onChange={e => setForm({...form, name: e.target.value})}
                style={{
                  width: '100%', padding: '15px 16px 15px 46px',
                  background: 'transparent', border: 'none',
                  color: 'white', fontSize: 15, outline: 'none',
                  fontFamily: 'Inter, sans-serif', boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          {/* Email field */}
          <div style={{ marginBottom: 24 }}>
            <label style={{
              display: 'block', fontSize: 12, fontWeight: 600,
              color: 'rgba(255,255,255,0.4)', marginBottom: 10, letterSpacing: 0.5
            }}>Email Address</label>
            <div style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 14, overflow: 'hidden', position: 'relative'
            }}>
              <span style={{
                position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)',
                fontSize: 16, opacity: 0.3
              }}>✉️</span>
              <input
                type="email" placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
                style={{
                  width: '100%', padding: '15px 16px 15px 46px',
                  background: 'transparent', border: 'none',
                  color: 'white', fontSize: 15, outline: 'none',
                  fontFamily: 'Inter, sans-serif', boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          {/* Password field */}
          <div style={{ marginBottom: 30 }}>
            <label style={{
              display: 'block', fontSize: 12, fontWeight: 600,
              color: 'rgba(255,255,255,0.4)', marginBottom: 10, letterSpacing: 0.5
            }}>Password</label>
            <div style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 14, overflow: 'hidden', position: 'relative'
            }}>
              <span style={{
                position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)',
                fontSize: 16, opacity: 0.3
              }}>🔑</span>
              <input
                type="password" placeholder="Min 6 characters"
                value={form.password}
                onChange={e => setForm({...form, password: e.target.value})}
                onKeyDown={e => e.key === 'Enter' && submit()}
                style={{
                  width: '100%', padding: '15px 16px 15px 46px',
                  background: 'transparent', border: 'none',
                  color: 'white', fontSize: 15, outline: 'none',
                  fontFamily: 'Inter, sans-serif', boxSizing: 'border-box'
                }}
              />
            </div>
            {/* Password strength bar */}
            {form.password && (
              <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  flex: 1, height: 4, background: 'rgba(255,255,255,0.06)',
                  borderRadius: 2, overflow: 'hidden'
                }}>
                  <div style={{
                    height: '100%', width: `${strength.width}%`,
                    background: strength.color,
                    borderRadius: 2, transition: 'all 0.4s ease'
                  }} />
                </div>
                <span style={{
                  fontSize: 11, color: strength.color, fontWeight: 700, minWidth: 55
                }}>{strength.label}</span>
              </div>
            )}
          </div>

          {/* Submit */}
          <button
            onClick={submit}
            disabled={loading}
            style={{
              width: '100%', padding: 17,
              background: loading
                ? 'rgba(236,72,153,0.5)'
                : 'linear-gradient(135deg, #ec4899 0%, #f97316 50%, #a855f7 100%)',
              backgroundSize: '200% 200%',
              color: 'white', border: 'none', borderRadius: 14,
              fontSize: 15, fontWeight: 700, cursor: loading ? 'wait' : 'pointer',
              transition: 'all 0.3s',
              boxShadow: '0 8px 30px rgba(236,72,153,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              fontFamily: 'Inter, sans-serif',
              animation: loading ? 'none' : 'gradient-shift 4s ease infinite'
            }}
          >
            {loading ? (
              <>
                <span style={{
                  width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)',
                  borderTopColor: 'white', borderRadius: '50%',
                  animation: 'spin 0.6s linear infinite', display: 'inline-block'
                }} />
                Creating...
              </>
            ) : 'Create Account →'}
          </button>

          {/* Terms */}
          <p style={{
            textAlign: 'center', marginTop: 16, fontSize: 11,
            color: 'rgba(255,255,255,0.2)', lineHeight: 1.6
          }}>
            By creating an account, you agree to our<br />
            <span style={{ color: 'rgba(255,255,255,0.35)', cursor: 'pointer' }}>Terms of Service</span>
            {' & '}
            <span style={{ color: 'rgba(255,255,255,0.35)', cursor: 'pointer' }}>Privacy Policy</span>
          </p>

          {/* Sign in link */}
          <p style={{
            textAlign: 'center', marginTop: 20, fontSize: 14,
            color: 'rgba(255,255,255,0.35)'
          }}>
            Already have an account?{' '}
            <Link to="/login" style={{
              color: '#ec4899', textDecoration: 'none', fontWeight: 600
            }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;