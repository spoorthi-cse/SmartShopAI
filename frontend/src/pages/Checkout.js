
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

const STEPS = ['Cart', 'Address', 'Payment', 'Confirm'];

function Checkout({ setCartCount }) {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(2);

  const [form, setForm] = useState({
    name: localStorage.getItem('name') || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  const [paymentMethod] = useState('COD');

  // LOAD CART
  useEffect(() => {
    let mounted = true;

    const fetchCart = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        navigate('/login');
        return;
      }

      try {
        const res = await API.get('/cart');

        if (mounted) {
          setCart(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err) {
        console.error('Unable to load cart:', err);

        if (mounted) {
          setError('Unable to load your cart. Please try again.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchCart();

    return () => {
      mounted = false;
    };
  }, [navigate]);

  // PRICE CALCULATION
  const total = cart.reduce(
    (sum, item) =>
      sum +
      Number(item.product?.price || 0) *
      Number(item.quantity || 0),
    0
  );

  const deliveryCharge = total >= 499 ? 0 : 49;
  const finalTotal = total + deliveryCharge;

  // ADDRESS FORMAT SENT TO BACKEND
  const fullAddress = [
    form.name.trim(),
    form.phone.trim(),
    form.address.trim(),
    form.city.trim(),
    `${form.state.trim()} - ${form.pincode.trim()}`
  ].join(', ');

  // VALIDATE ADDRESS
  const validateAddress = () => {
    if (
      !form.name.trim() ||
      !form.phone.trim() ||
      !form.address.trim() ||
      !form.city.trim() ||
      !form.state.trim() ||
      !form.pincode.trim()
    ) {
      return 'Please fill in all delivery address fields.';
    }

    if (form.name.trim().length < 2) {
      return 'Please enter a valid full name.';
    }

    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      return 'Please enter a valid 10-digit Indian mobile number.';
    }

    if (form.address.trim().length < 5) {
      return 'Please enter a complete street address.';
    }

    if (!/^[A-Za-z\s.'-]{2,}$/.test(form.city.trim())) {
      return 'Please enter a valid city name.';
    }

    if (!/^[A-Za-z\s.'-]{2,}$/.test(form.state.trim())) {
      return 'Please enter a valid state name.';
    }

    if (!/^\d{6}$/.test(form.pincode.trim())) {
      return 'Please enter a valid 6-digit pincode.';
    }

    return '';
  };

  // UPDATE ADDRESS FIELDS
  const handleChange = (key, value) => {
    setForm(previous => ({
      ...previous,
      [key]: value
    }));

    setError('');
  };

  // NEXT STEP
  const nextStep = () => {
    setError('');

    if (cart.length === 0) {
      setError('Your cart is empty. Please add products first.');
      return;
    }

    if (step === 2) {
      const validationError = validateAddress();

      if (validationError) {
        setError(validationError);
        return;
      }
    }

    setStep(previous => Math.min(previous + 1, 4));
  };

  // PREVIOUS STEP
  const prevStep = () => {
    setError('');
    setStep(previous => Math.max(previous - 1, 2));
  };

  // PLACE ORDER
  const placeOrder = async () => {
    if (placing) return;

    if (cart.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    const validationError = validateAddress();

    if (validationError) {
      setStep(2);
      setError(validationError);
      return;
    }

    setPlacing(true);
    setError('');

    try {
      await API.post('/orders/place', {
        address: fullAddress
      });

      setCartCount?.(0);

      navigate('/order-success');

    } catch (err) {
      console.error('Order placement failed:', err);

      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to place your order. Please try again.';

      setError(message);
      setPlacing(false);
    }
  };

  // LOADING SCREEN
  if (loading) {
    return (
      <div style={{
        color: 'white',
        marginTop: 120,
        textAlign: 'center'
      }}>
        Loading checkout...
      </div>
    );
  }

  // EMPTY CART SCREEN
  if (cart.length === 0) {
    return (
      <div style={{
        minHeight: '100vh',
        paddingTop: 160,
        textAlign: 'center',
        color: 'white'
      }}>
        <div style={{ fontSize: 65 }}>🛒</div>

        <h2>Your Cart Is Empty</h2>

        <p style={{ color: '#aaa' }}>
          Add some products before proceeding to checkout.
        </p>

        <button
          className="btn-primary"
          onClick={() => navigate('/products')}
          style={{ marginTop: 20 }}
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      padding: '120px 40px 60px',
      color: 'white'
    }}>
      <div style={{
        maxWidth: 1100,
        margin: '0 auto'
      }}>

        {/* STEP BAR */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: 50,
          overflowX: 'auto'
        }}>
          {STEPS.map((s, i) => (
            <div
              key={s}
              style={{
                display: 'flex',
                alignItems: 'center',
                flexShrink: 0
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  width: 42,
                  height: 42,
                  borderRadius: '50%',
                  background: i + 1 <= step
                    ? 'linear-gradient(135deg,#a855f7,#ec4899)'
                    : 'rgba(255,255,255,0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  marginBottom: 8
                }}>
                  {i + 1 < step ? '✓' : i + 1}
                </div>

                <div style={{
                  fontSize: 13,
                  color: i + 1 <= step
                    ? 'white'
                    : 'rgba(255,255,255,0.4)'
                }}>
                  {s}
                </div>
              </div>

              {i !== STEPS.length - 1 && (
                <div style={{
                  width: 70,
                  height: 2,
                  margin: '0 12px',
                  background: i + 1 < step
                    ? 'linear-gradient(90deg,#a855f7,#ec4899)'
                    : 'rgba(255,255,255,0.08)'
                }} />
              )}
            </div>
          ))}
        </div>

        <div className="checkout-layout" style={{
          display: 'grid',
          gridTemplateColumns: '1fr 380px',
          gap: 30,
          alignItems: 'start'
        }}>

          {/* LEFT SIDE */}
          <div className="glass" style={{
            padding: 35,
            minWidth: 0
          }}>

            {/* ERROR MESSAGE */}
            {error && (
              <div style={{
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.2)',
                padding: 14,
                borderRadius: 12,
                marginBottom: 20,
                color: '#ef4444'
              }}>
                {error}
              </div>
            )}

            {/* ADDRESS STEP */}
            {step === 2 && (
              <>
                <h2 style={{
                  marginBottom: 30,
                  fontSize: 28,
                  fontWeight: 800
                }}>
                  Delivery Address
                </h2>

                <div className="checkout-fields" style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 20
                }}>
                  {[
                    { key: 'name', label: 'Full Name' },
                    { key: 'phone', label: 'Phone Number' },
                    { key: 'address', label: 'Street Address' },
                    { key: 'city', label: 'City' },
                    { key: 'state', label: 'State' },
                    { key: 'pincode', label: 'Pincode' }
                  ].map(f => (
                    <div
                      key={f.key}
                      style={{
                        gridColumn: f.key === 'address'
                          ? '1 / -1'
                          : 'auto'
                      }}
                    >
                      <label style={{
                        display: 'block',
                        marginBottom: 8,
                        fontSize: 13,
                        color: 'rgba(255,255,255,0.6)'
                      }}>
                        {f.label}
                      </label>

                      <input
                        type={
                          f.key === 'phone' || f.key === 'pincode'
                            ? 'tel'
                            : 'text'
                        }
                        inputMode={
                          f.key === 'phone' || f.key === 'pincode'
                            ? 'numeric'
                            : 'text'
                        }
                        maxLength={
                          f.key === 'phone'
                            ? 10
                            : f.key === 'pincode'
                              ? 6
                              : undefined
                        }
                        value={form[f.key]}
                        onChange={e => {
                          let value = e.target.value;

                          if (
                            f.key === 'phone' ||
                            f.key === 'pincode'
                          ) {
                            value = value.replace(/\D/g, '');
                          }

                          handleChange(f.key, value);
                        }}
                        style={{
                          width: '100%',
                          boxSizing: 'border-box',
                          padding: '14px 16px',
                          borderRadius: 12,
                          border: '1px solid rgba(255,255,255,0.08)',
                          background: 'rgba(255,255,255,0.04)',
                          color: 'white',
                          outline: 'none',
                          fontSize: 14
                        }}
                      />
                    </div>
                  ))}
                </div>

                <button
                  className="btn-primary"
                  onClick={nextStep}
                  style={{ marginTop: 30 }}
                >
                  Continue to Payment →
                </button>
              </>
            )}

            {/* PAYMENT STEP */}
            {step === 3 && (
              <>
                <h2 style={{
                  fontSize: 30,
                  marginBottom: 30
                }}>
                  Payment Method
                </h2>

                <div className="glass" style={{
                  padding: 25,
                  borderRadius: 18,
                  border: '1px solid rgba(34,197,94,0.3)'
                }}>
                  <h3 style={{
                    color: '#22c55e',
                    marginBottom: 10
                  }}>
                    ✓ Cash on Delivery
                  </h3>

                  <p style={{
                    color: 'rgba(255,255,255,0.6)'
                  }}>
                    Pay when your order arrives at your delivery address.
                  </p>

                  <p style={{
                    color: '#22c55e',
                    fontSize: 13,
                    marginTop: 15
                  }}>
                    Payment method: {paymentMethod}
                  </p>
                </div>

                <div style={{
                  display: 'flex',
                  gap: 15,
                  marginTop: 30,
                  flexWrap: 'wrap'
                }}>
                  <button
                    onClick={prevStep}
                    className="glass"
                    style={{
                      padding: '14px 22px',
                      border: 'none',
                      color: 'white',
                      cursor: 'pointer',
                      borderRadius: 12
                    }}
                  >
                    ← Back
                  </button>

                  <button
                    onClick={nextStep}
                    className="btn-primary"
                  >
                    Review Order →
                  </button>
                </div>
              </>
            )}

            {/* CONFIRM STEP */}
            {step === 4 && (
              <>
                <h2 style={{
                  fontSize: 28,
                  marginBottom: 25
                }}>
                  Confirm Your Order
                </h2>

                <div className="glass" style={{
                  padding: 22,
                  borderRadius: 16,
                  marginBottom: 20
                }}>
                  <h3 style={{
                    color: '#c084fc',
                    marginBottom: 15
                  }}>
                    📍 Delivery Address
                  </h3>

                  <p>{form.name}</p>
                  <p>{form.phone}</p>
                  <p>{form.address}</p>
                  <p>{form.city}, {form.state}</p>
                  <p>PIN: {form.pincode}</p>

                  <button
                    onClick={() => {
                      setError('');
                      setStep(2);
                    }}
                    style={{
                      marginTop: 15,
                      background: 'transparent',
                      border: 'none',
                      color: '#c084fc',
                      cursor: 'pointer'
                    }}
                  >
                    Edit Address
                  </button>
                </div>

                <div className="glass" style={{
                  padding: 22,
                  borderRadius: 16,
                  marginBottom: 25
                }}>
                  <h3 style={{
                    color: '#22c55e',
                    marginBottom: 12
                  }}>
                    💳 Payment Method
                  </h3>

                  <p>Cash on Delivery</p>
                  <p style={{
                    color: '#aaa',
                    fontSize: 13,
                    marginTop: 5
                  }}>
                    Pay when your order arrives.
                  </p>

                  <button
                    onClick={() => {
                      setError('');
                      setStep(3);
                    }}
                    style={{
                      marginTop: 15,
                      background: 'transparent',
                      border: 'none',
                      color: '#c084fc',
                      cursor: 'pointer'
                    }}
                  >
                    Change Payment
                  </button>
                </div>

                <div style={{
                  display: 'flex',
                  gap: 15,
                  flexWrap: 'wrap'
                }}>
                  <button
                    onClick={prevStep}
                    disabled={placing}
                    className="glass"
                    style={{
                      padding: '14px 22px',
                      border: 'none',
                      color: 'white',
                      cursor: 'pointer',
                      borderRadius: 12
                    }}
                  >
                    ← Back
                  </button>

                  <button
                    onClick={placeOrder}
                    disabled={placing}
                    className="btn-primary"
                    style={{
                      opacity: placing ? 0.7 : 1,
                      cursor: placing ? 'wait' : 'pointer'
                    }}
                  >
                    {placing
                      ? 'Placing Order...'
                      : `Confirm & Place Order ₹${finalTotal.toLocaleString('en-IN')}`}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* RIGHT SIDE: ORDER SUMMARY */}
          <div className="glass" style={{
            padding: 30,
            position: 'sticky',
            top: 100
          }}>
            <h2 style={{
              marginBottom: 25,
              fontSize: 22
            }}>
              Order Summary
            </h2>

            <div style={{
              maxHeight: 300,
              overflowY: 'auto'
            }}>
              {cart.map(item => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 12,
                    marginBottom: 18,
                    paddingBottom: 14,
                    borderBottom: '1px solid rgba(255,255,255,0.06)'
                  }}
                >
                  <div>
                    <div style={{
                      fontWeight: 600,
                      marginBottom: 4
                    }}>
                      {item.product?.name}
                    </div>

                    <div style={{
                      color: 'rgba(255,255,255,0.5)',
                      fontSize: 13
                    }}>
                      Qty: {item.quantity}
                    </div>
                  </div>

                  <div style={{ fontWeight: 700 }}>
                    ₹{(
                      Number(item.product?.price || 0) *
                      Number(item.quantity || 0)
                    ).toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>

            <div style={{
              marginTop: 20,
              paddingTop: 20,
              borderTop: '1px solid rgba(255,255,255,0.08)'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 12
              }}>
                <span>Subtotal</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 12
              }}>
                <span>Delivery</span>
                <span>
                  {deliveryCharge === 0
                    ? 'FREE'
                    : `₹${deliveryCharge}`}
                </span>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 22,
                fontWeight: 800,
                marginTop: 20
              }}>
                <span>Total</span>
                <span>
                  ₹{finalTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RESPONSIVE STYLING */}
      <style>{`
        @media (max-width: 850px) {
          .checkout-layout {
            grid-template-columns: 1fr !important;
          }

          .checkout-layout > div:last-child {
            position: static !important;
          }
        }

        @media (max-width: 550px) {
          .checkout-fields {
            grid-template-columns: 1fr !important;
          }

          .checkout-fields > div {
            grid-column: 1 / -1 !important;
          }
        }
      `}</style>
    </div>
  );
}

export default Checkout;
