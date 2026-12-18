
import { useEffect, useState } from 'react';
import API from '../api';

const statuses = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED'
];

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await API.get('/orders/all');
      setOrders(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load orders.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      setUpdatingId(orderId);
      setError('');

      const response = await API.put(
        `/orders/${orderId}/status`,
        { status }
      );

      setOrders(previous =>
        previous.map(order =>
          order.id === orderId ? response.data : order
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update order status.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    });

  const getStatusColor = (status) => {
    switch (status) {
      case 'CONFIRMED':
        return '#3b82f6';
      case 'SHIPPED':
        return '#a855f7';
      case 'DELIVERED':
        return '#22c55e';
      case 'CANCELLED':
        return '#ef4444';
      default:
        return '#f59e0b';
    }
  };

  if (loading) {
    return (
      <div style={styles.page}>
        <h2>Loading orders...</h2>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1>Order Management</h1>
          <p style={{ color: '#aaa' }}>
            Manage all customer orders and deliveries.
          </p>
        </div>

        <button style={styles.button} onClick={fetchOrders}>
          Refresh Orders
        </button>
      </div>

      {error && (
        <div style={styles.error}>
          {error}
        </div>
      )}

      <div style={styles.summary}>
        <div style={styles.summaryCard}>
          <h2>{orders.length}</h2>
          <p>Total Orders</p>
        </div>

        <div style={styles.summaryCard}>
          <h2>{orders.filter(o => o.status === 'PENDING').length}</h2>
          <p>Pending</p>
        </div>

        <div style={styles.summaryCard}>
          <h2>{orders.filter(o => o.status === 'SHIPPED').length}</h2>
          <p>Shipped</p>
        </div>

        <div style={styles.summaryCard}>
          <h2>{orders.filter(o => o.status === 'DELIVERED').length}</h2>
          <p>Delivered</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div style={styles.card}>
          <h3>No orders found.</h3>
        </div>
      ) : (
        orders.map(order => (
          <div key={order.id} style={styles.card}>
            <div style={styles.orderHeader}>
              <div>
                <h2>Order #{order.id}</h2>
                <p style={{ color: '#aaa' }}>
                  {order.createdAt
                    ? new Date(order.createdAt).toLocaleString('en-IN')
                    : 'Date unavailable'}
                </p>
              </div>

              <span style={{
                ...styles.status,
                color: getStatusColor(order.status),
                borderColor: getStatusColor(order.status)
              }}>
                {order.status}
              </span>
            </div>

            <div style={styles.details}>
              <div>
                <h3 style={styles.sectionTitle}>
                  Customer Details
                </h3>

                <p>
                  <strong>Name:</strong>{' '}
                  {order.user?.name || 'N/A'}
                </p>

                <p>
                  <strong>Email:</strong>{' '}
                  {order.user?.email || 'N/A'}
                </p>

                <p>
                  <strong>Delivery Address:</strong>
                </p>

                <p style={{
                  color: '#bbb',
                  whiteSpace: 'pre-line'
                }}>
                  {order.deliveryAddress || 'Not available'}
                </p>
              </div>

              <div>
                <h3 style={styles.sectionTitle}>
                  Ordered Products
                </h3>

                {order.orderItems?.map(item => (
                  <div key={item.id} style={styles.item}>
                    <p>
                      <strong>
                        {item.product?.name || 'Product unavailable'}
                      </strong>
                    </p>

                    <p>Quantity: {item.quantity}</p>

                    <p>
                      Price: {formatPrice(item.price)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div style={styles.footer}>
              <h3>
                Total: {formatPrice(order.totalAmount)}
              </h3>

              <div>
                <label style={{
                  display: 'block',
                  marginBottom: 8,
                  color: '#bbb'
                }}>
                  Update Order Status
                </label>

                <select
                  style={styles.select}
                  value={order.status}
                  disabled={updatingId === order.id}
                  onChange={e =>
                    updateStatus(order.id, e.target.value)
                  }
                >
                  {statuses.map(status => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                {updatingId === order.id && (
                  <p style={{ color: '#c084fc' }}>
                    Updating...
                  </p>
                )}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    padding: '110px 5% 50px',
    color: '#fff'
  },

  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 20,
    marginBottom: 30
  },

  button: {
    background: 'linear-gradient(135deg, #9333ea, #ec4899)',
    color: '#fff',
    border: 'none',
    padding: '12px 20px',
    borderRadius: 10,
    cursor: 'pointer',
    fontWeight: 600
  },

  summary: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: 15,
    marginBottom: 30
  },

  summaryCard: {
    background: 'rgba(30,30,50,0.85)',
    border: '1px solid rgba(168,85,247,0.3)',
    borderRadius: 14,
    padding: 18,
    textAlign: 'center'
  },

  card: {
    background: 'rgba(30,30,50,0.85)',
    border: '1px solid rgba(168,85,247,0.3)',
    borderRadius: 16,
    padding: 22,
    marginBottom: 20
  },

  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 15,
    marginBottom: 20
  },

  status: {
    border: '1px solid',
    padding: '8px 14px',
    borderRadius: 20,
    fontWeight: 600
  },

  details: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: 25
  },

  sectionTitle: {
    color: '#c084fc'
  },

  item: {
    borderBottom: '1px solid #444',
    paddingBottom: 10,
    marginBottom: 10,
    color: '#bbb'
  },

  footer: {
    borderTop: '1px solid #444',
    paddingTop: 16,
    marginTop: 15,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 15
  },

  select: {
    background: '#24243a',
    color: '#fff',
    border: '1px solid #9333ea',
    borderRadius: 8,
    padding: '10px 14px',
    minWidth: 160,
    cursor: 'pointer'
  },

  error: {
    background: 'rgba(239,68,68,0.15)',
    border: '1px solid #ef4444',
    color: '#fca5a5',
    padding: 14,
    borderRadius: 10,
    marginBottom: 20
  }
};

export default AdminOrders;
