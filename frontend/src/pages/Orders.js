
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';

const STATUS_COLORS = {
  PENDING: {
    bg: 'rgba(234,179,8,0.08)',
    border: 'rgba(234,179,8,0.2)',
    text: '#eab308',
    gradient: 'linear-gradient(135deg, #eab308, #f59e0b)'
  },
  CONFIRMED: {
    bg: 'rgba(99,102,241,0.08)',
    border: 'rgba(99,102,241,0.2)',
    text: '#818cf8',
    gradient: 'linear-gradient(135deg, #6366f1, #818cf8)'
  },
  SHIPPED: {
    bg: 'rgba(168,85,247,0.08)',
    border: 'rgba(168,85,247,0.2)',
    text: '#a855f7',
    gradient: 'linear-gradient(135deg, #a855f7, #c084fc)'
  },
  DELIVERED: {
    bg: 'rgba(34,197,94,0.08)',
    border: 'rgba(34,197,94,0.2)',
    text: '#22c55e',
    gradient: 'linear-gradient(135deg, #22c55e, #4ade80)'
  },
  CANCELLED: {
    bg: 'rgba(239,68,68,0.08)',
    border: 'rgba(239,68,68,0.2)',
    text: '#ef4444',
    gradient: 'linear-gradient(135deg, #ef4444, #f87171)'
  }
};

const STATUS_ICONS = {
  PENDING: '⏳',
  CONFIRMED: '✅',
  SHIPPED: '🚚',
  DELIVERED: '📦',
  CANCELLED: '❌'
};

const STATUS_STEPS = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED'
];

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchOrders = () => {
    API.get('/orders/my')
      .then(res => {
        setOrders(Array.isArray(res.data) ? res.data : []);
        setLoading(false);
      })
      .catch(() => {
        setOrders([]);
        setLoading(false);
        setError('Unable to load your orders. Please try again.');
      });
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const formatDate = (dt) =>
    new Date(dt).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

  const getStepIndex = (status) =>
    STATUS_STEPS.indexOf(status);

  // Cancel customer order
  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel Order #${orderId}?`
    );

    if (!confirmed) {
      return;
    }

    setCancellingId(orderId);
    setMessage('');
    setError('');

    try {
      const response = await API.put(`/orders/${orderId}/cancel`);

      // Update the cancelled order immediately
      setOrders(previousOrders =>
        previousOrders.map(order =>
          order.id === orderId
            ? { ...order, ...response.data, status: 'CANCELLED' }
            : order
        )
      );

      setMessage(`Order #${orderId} has been cancelled successfully.`);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Unable to cancel this order. Please try again.';

      setError(errorMessage);

      // Refresh orders to show the actual backend status
      fetchOrders();
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div style={{
      background: 'var(--bg-primary)',
      minHeight: '100vh',
      padding: '100px 60px 60px',
      fontFamily: 'Inter, sans-serif',
      color: 'white'
    }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>

        <h1 style={{
          fontFamily: 'Outfit, sans-serif',
          fontSize: 48,
          fontWeight: 800,
          marginBottom: 6
        }}>
          My{' '}
          <span style={{
            background: 'linear-gradient(135deg, #a855f7, #ec4899)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>
            Orders
          </span>
        </h1>

        <p style={{
          color: 'rgba(255,255,255,0.35)',
          fontSize: 14,
          marginBottom: 30
        }}>
          Track and manage your order history
        </p>

        {message && (
          <div style={{
            background: 'rgba(34,197,94,0.1)',
            border: '1px solid rgba(34,197,94,0.3)',
            color: '#4ade80',
            padding: '14px 18px',
            borderRadius: 10,
            marginBottom: 20,
            fontSize: 14
          }}>
            ✓ {message}
          </div>
        )}

        {error && (
          <div style={{
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.3)',
            color: '#f87171',
            padding: '14px 18px',
            borderRadius: 10,
            marginBottom: 20,
            fontSize: 14
          }}>
            {error}
          </div>
        )}

        {loading ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 18
          }}>
            {[1, 2, 3].map(i => (
              <div key={i} style={{
                height: 180,
                borderRadius: 22,
                background: 'rgba(255,255,255,0.03)',
                animation: 'pulse 1.5s ease infinite'
              }} />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '80px 20px'
          }}>
            <div style={{ fontSize: 70, marginBottom: 20 }}>
              📋
            </div>

            <h3 style={{
              fontSize: 30,
              fontWeight: 700,
              marginBottom: 10
            }}>
              No Orders Yet
            </h3>

            <p style={{
              color: 'rgba(255,255,255,0.4)',
              marginBottom: 30
            }}>
              You haven't placed any orders yet.
            </p>

            <Link to="/products" style={{
              background: 'linear-gradient(135deg, #a855f7, #ec4899)',
              color: 'white',
              padding: '14px 30px',
              borderRadius: 10,
              textDecoration: 'none',
              fontWeight: 600,
              fontSize: 14
            }}>
              Start Shopping →
            </Link>
          </div>
        ) : (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 20
          }}>
            {orders.map(order => {
              const s =
                STATUS_COLORS[order.status] || STATUS_COLORS.PENDING;

              const stepIdx = getStepIndex(order.status);

              const isCancelled =
                order.status === 'CANCELLED';

              const canCancel =
                order.status === 'PENDING' ||
                order.status === 'CONFIRMED';

              return (
                <div
                  key={order.id}
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: 22,
                    overflow: 'hidden',
                    transition: 'all 0.3s'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor =
                      'rgba(168,85,247,0.2)';
                    e.currentTarget.style.boxShadow =
                      '0 8px 40px rgba(168,85,247,0.08)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor =
                      'rgba(255,255,255,0.06)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >

                  {/* Order Header */}
                  <div style={{
                    padding: '20px 28px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                    flexWrap: 'wrap',
                    gap: 15
                  }}>
                    <div style={{
                      display: 'flex',
                      gap: 30,
                      alignItems: 'center',
                      flexWrap: 'wrap'
                    }}>
                      {[
                        {
                          label: 'Order ID',
                          value: `#${order.id}`
                        },
                        {
                          label: 'Placed On',
                          value: formatDate(order.createdAt)
                        },
                        {
                          label: 'Total',
                          value: `₹${order.totalAmount?.toLocaleString('en-IN')}`,
                          isPrice: true
                        }
                      ].map((d, i) => (
                        <div key={i}>
                          <div style={{
                            fontSize: 10,
                            color: 'rgba(255,255,255,0.3)',
                            marginBottom: 4,
                            letterSpacing: 1.5,
                            textTransform: 'uppercase',
                            fontWeight: 600
                          }}>
                            {d.label}
                          </div>

                          <div style={{
                            fontSize: d.isPrice ? 18 : 14,
                            fontWeight: 700,
                            ...(d.isPrice ? {
                              background: 'linear-gradient(135deg, #fbbf24, #f97316)',
                              WebkitBackgroundClip: 'text',
                              WebkitTextFillColor: 'transparent',
                              backgroundClip: 'text'
                            } : {})
                          }}>
                            {d.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Status Badge */}
                    <div style={{
                      padding: '8px 18px',
                      borderRadius: 50,
                      background: s.bg,
                      border: `1px solid ${s.border}`,
                      color: s.text,
                      fontSize: 12,
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7
                    }}>
                      {STATUS_ICONS[order.status]} {order.status}
                    </div>
                  </div>

                  {/* Progress Tracker */}
                  {!isCancelled && (
                    <div style={{
                      padding: '16px 28px',
                      borderBottom: '1px solid rgba(255,255,255,0.04)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 0,
                      overflowX: 'auto'
                    }}>
                      {STATUS_STEPS.map((st, i) => {
                        const isActive = i <= stepIdx;
                        const stColor = STATUS_COLORS[st];

                        return (
                          <div key={st} style={{
                            display: 'flex',
                            alignItems: 'center'
                          }}>
                            <div style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: 4
                            }}>
                              <div style={{
                                width: 24,
                                height: 24,
                                borderRadius: '50%',
                                background: isActive
                                  ? stColor.gradient
                                  : 'rgba(255,255,255,0.05)',
                                border: isActive
                                  ? 'none'
                                  : '1px solid rgba(255,255,255,0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 10,
                                color: 'white',
                                fontWeight: 700,
                                transition: 'all 0.4s',
                                boxShadow: isActive
                                  ? `0 2px 10px ${stColor.border}`
                                  : 'none'
                              }}>
                                {isActive ? '✓' : i + 1}
                              </div>

                              <span style={{
                                fontSize: 9,
                                color: isActive
                                  ? stColor.text
                                  : 'rgba(255,255,255,0.25)',
                                fontWeight: isActive ? 700 : 400,
                                letterSpacing: 0.5,
                                textTransform: 'uppercase'
                              }}>
                                {st}
                              </span>
                            </div>

                            {i < STATUS_STEPS.length - 1 && (
                              <div style={{
                                width: 50,
                                height: 2,
                                margin: '0 8px -14px',
                                background: i < stepIdx
                                  ? `linear-gradient(90deg, ${STATUS_COLORS[STATUS_STEPS[i]].text}, ${STATUS_COLORS[STATUS_STEPS[i + 1]].text})`
                                  : 'rgba(255,255,255,0.06)',
                                borderRadius: 1,
                                transition: 'all 0.4s'
                              }} />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Order Items */}
                  <div style={{ padding: '16px 28px' }}>
                    {(order.orderItems || []).map((item, i) => (
                      <div key={i} style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 0',
                        borderBottom:
                          i < (order.orderItems?.length - 1)
                            ? '1px solid rgba(255,255,255,0.03)'
                            : 'none'
                      }}>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 14
                        }}>
                          <div style={{
                            width: 44,
                            height: 44,
                            background: 'linear-gradient(135deg, rgba(168,85,247,0.08), rgba(236,72,153,0.05))',
                            borderRadius: 10,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 20,
                            flexShrink: 0
                          }}>
                            🛍️
                          </div>

                          <div>
                            <div style={{
                              fontSize: 14,
                              fontWeight: 600
                            }}>
                              {item.product?.name}
                            </div>

                            <div style={{
                              fontSize: 12,
                              color: 'rgba(255,255,255,0.3)'
                            }}>
                              Qty: {item.quantity} × ₹{item.price?.toLocaleString('en-IN')}
                            </div>
                          </div>
                        </div>

                        <div style={{
                          fontSize: 15,
                          fontWeight: 700,
                          background: 'linear-gradient(135deg, #fbbf24, #f97316)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          backgroundClip: 'text'
                        }}>
                          ₹{((item.price || 0) * (item.quantity || 1)).toLocaleString('en-IN')}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Cancel Order Button */}
                  {canCancel && (
                    <div style={{
                      padding: '0 28px 22px',
                      display: 'flex',
                      justifyContent: 'flex-end'
                    }}>
                      <button
                        onClick={() => handleCancelOrder(order.id)}
                        disabled={cancellingId === order.id}
                        style={{
                          background: cancellingId === order.id
                            ? 'rgba(239,68,68,0.08)'
                            : 'rgba(239,68,68,0.12)',
                          border: '1px solid rgba(239,68,68,0.35)',
                          color: '#f87171',
                          padding: '11px 22px',
                          borderRadius: 10,
                          fontSize: 13,
                          fontWeight: 700,
                          cursor: cancellingId === order.id
                            ? 'not-allowed'
                            : 'pointer',
                          opacity: cancellingId === order.id ? 0.6 : 1
                        }}
                      >
                        {cancellingId === order.id
                          ? 'Cancelling...'
                          : '✕ Cancel Order'}
                      </button>
                    </div>
                  )}

                  {isCancelled && (
                    <div style={{
                      padding: '0 28px 20px',
                      color: '#f87171',
                      fontSize: 13
                    }}>
                      This order has been cancelled.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Orders;
