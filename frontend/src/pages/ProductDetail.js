
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../api';

const EMOJIS = {
  Electronics: '📱',
  Fashion: '👗',
  Food: '🍕',
  Books: '📚',
  Sports: '⚽',
  Beauty: '💄',
  Home: '🏠'
};

function ProductDetail({ setCartCount, showToast }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [activeTab, setActiveTab] = useState('description');

  useEffect(() => {
    let cancelled = false;

    const loadProduct = async () => {
      setLoading(true);
      setProduct(null);
      setRelated([]);
      setQuantity(1);
      setImgFailed(false);
      setActiveTab('description');

      try {
        const response = await API.get(`/products/${id}`);
        if (cancelled) return;

        const currentProduct = response.data;
        setProduct(currentProduct);

        try {
          const allProducts = await API.get('/products');

          if (!cancelled) {
            setRelated(
              allProducts.data
                .filter(p =>
                  String(p.id) !== String(currentProduct.id) &&
                  p.category?.toLowerCase() ===
                    currentProduct.category?.toLowerCase()
                )
                .slice(0, 4)
            );
          }
        } catch {
          if (!cancelled) setRelated([]);
        }
      } catch {
        if (!cancelled) setProduct(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadProduct();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const inStock = Number(product?.stock || 0) > 0;
  const stock = Number(product?.stock || 0);
  const rating = Number(product?.rating || 0);
  const reviewCount = Number(product?.reviewCount || 0);
  const hasReviews = rating > 0 && reviewCount > 0;

  const formatPrice = price =>
    Number(price || 0).toLocaleString('en-IN');

  const addToCart = async (buyNow = false) => {
    if (!product || !inStock || adding) return;

    const token = localStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    setAdding(true);

    try {
      await API.post(
        `/cart/add?productId=${product.id}&quantity=${quantity}`
      );

      setCartCount(count => count + quantity);

      if (buyNow) {
        navigate('/cart');
      } else if (showToast) {
        showToast(`${product.name} added to cart!`);
      }
    } catch (error) {
      showToast?.(
        error.response?.data?.message ||
        'Error adding product to cart'
      );
    } finally {
      setAdding(false);
    }
  };

  const panel = {
    background: 'rgba(255,255,255,0.035)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 18,
    backdropFilter: 'blur(14px)'
  };

  const muted = 'rgba(255,255,255,0.48)';

  if (loading) {
    return (
      <div className="pd-page pd-loading">
        <div className="spinner" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="pd-page pd-not-found">
        <div style={{ fontSize: 70 }}>😕</div>
        <h2>Product Not Found</h2>
        <p>This product doesn't exist or may have been removed.</p>
        <Link to="/products" className="pd-primary-btn">
          Browse Products
        </Link>
      </div>
    );
  }

  const stars = Math.min(5, Math.max(0, Math.round(rating)));

  return (
    <div className="pd-page">

      <style>{`
        .pd-page {
          min-height: 100vh;
          padding-top: 80px;
          background: var(--bg-main, #050509);
          color: #fff;
          font-family: Inter, sans-serif;
          overflow: hidden;
        }

        .pd-breadcrumb {
          padding: 17px 5%;
          border-bottom: 1px solid rgba(255,255,255,.06);
          color: rgba(255,255,255,.45);
          font-size: 12px;
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
        }

        .pd-breadcrumb a {
          color: rgba(255,255,255,.5);
          text-decoration: none;
          transition: color .2s;
        }

        .pd-breadcrumb a:hover {
          color: #c084fc;
        }

        .pd-main {
          max-width: 1250px;
          margin: auto;
          padding: 48px 5%;
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 55px;
          align-items: start;
        }

        .pd-image-box {
          position: relative;
          min-height: 470px;
          aspect-ratio: 1 / 1;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background:
            radial-gradient(circle at 50% 45%,
              rgba(168,85,247,.17),
              transparent 65%),
            linear-gradient(135deg,
              rgba(168,85,247,.07),
              rgba(236,72,153,.035));
          border: 1px solid rgba(168,85,247,.17);
          border-radius: 24px;
          box-shadow: 0 20px 70px rgba(0,0,0,.22);
        }

        .pd-image-box img {
          width: 100%;
          height: 100%;
          max-height: 540px;
          object-fit: contain;
          padding: 35px;
          transition: transform .5s ease;
        }

        .pd-image-box:hover img {
          transform: scale(1.06);
        }

        .pd-featured {
          position: absolute;
          top: 20px;
          left: 20px;
          z-index: 2;
          padding: 8px 15px;
          border-radius: 30px;
          background: linear-gradient(135deg,#a855f7,#ec4899);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1px;
          box-shadow: 0 5px 20px rgba(168,85,247,.25);
        }

        .pd-info {
          min-width: 0;
        }

        .pd-category {
          color: #c084fc;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 13px;
        }

        .pd-title {
          font-family: Outfit, sans-serif;
          font-size: clamp(30px, 4vw, 43px);
          line-height: 1.15;
          font-weight: 800;
          margin: 0 0 17px;
        }

        .pd-rating {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 25px;
          font-size: 13px;
          color: ${muted};
        }

        .pd-rating-badge {
          padding: 7px 11px;
          border-radius: 8px;
          background: rgba(34,197,94,.12);
          color: #4ade80;
          font-weight: 800;
        }

        .pd-price-box {
          padding: 24px;
          margin-bottom: 18px;
          background: linear-gradient(
            135deg,
            rgba(168,85,247,.10),
            rgba(236,72,153,.045)
          );
          border: 1px solid rgba(168,85,247,.19);
          border-radius: 17px;
        }

        .pd-price {
          font-family: Outfit, sans-serif;
          font-size: 39px;
          font-weight: 900;
          background: linear-gradient(135deg,#fbbf24,#f97316);
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .pd-price-note {
          color: ${muted};
          font-size: 12px;
          margin-top: 8px;
          line-height: 1.6;
        }

        .pd-meta-grid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 12px;
          margin-bottom: 24px;
        }

        .pd-meta {
          padding: 17px;
          background: rgba(255,255,255,.025);
          border: 1px solid rgba(255,255,255,.07);
          border-radius: 14px;
        }

        .pd-meta-label {
          font-size: 10px;
          color: ${muted};
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 9px;
        }

        .pd-meta-value {
          font-size: 13px;
          font-weight: 700;
        }

        .pd-quantity-label {
          font-size: 12px;
          color: ${muted};
          font-weight: 700;
          margin-bottom: 12px;
        }

        .pd-quantity {
          display: flex;
          align-items: center;
          margin-bottom: 25px;
        }

        .pd-quantity button {
          width: 44px;
          height: 44px;
          border: 1px solid rgba(255,255,255,.1);
          background: rgba(255,255,255,.06);
          color: white;
          font-size: 20px;
          cursor: pointer;
          transition: background .2s;
        }

        .pd-quantity button:hover:not(:disabled) {
          background: rgba(168,85,247,.25);
        }

        .pd-quantity button:disabled {
          opacity: .35;
          cursor: not-allowed;
        }

        .pd-quantity-value {
          width: 60px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255,255,255,.035);
          border-top: 1px solid rgba(255,255,255,.1);
          border-bottom: 1px solid rgba(255,255,255,.1);
          font-weight: 800;
        }

        .pd-action-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 24px;
        }

        .pd-primary-btn,
        .pd-secondary-btn {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 52px;
          padding: 14px;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
          text-decoration: none;
          transition: transform .2s, box-shadow .2s, opacity .2s;
        }

        .pd-primary-btn {
          color: white;
          border: none;
          background: linear-gradient(135deg,#9333ea,#db2777);
          box-shadow: 0 7px 22px rgba(168,85,247,.20);
        }

        .pd-secondary-btn {
          color: white;
          border: 1px solid rgba(255,255,255,.13);
          background: rgba(255,255,255,.05);
        }

        .pd-primary-btn:hover:not(:disabled),
        .pd-secondary-btn:hover:not(:disabled) {
          transform: translateY(-3px);
        }

        .pd-primary-btn:disabled,
        .pd-secondary-btn:disabled {
          opacity: .45;
          cursor: not-allowed;
        }

        .pd-trust-grid {
          display: grid;
          grid-template-columns: repeat(2,1fr);
          gap: 10px;
        }

        .pd-trust {
          padding: 13px;
          border: 1px solid rgba(255,255,255,.06);
          background: rgba(255,255,255,.025);
          border-radius: 11px;
          color: ${muted};
          font-size: 11px;
        }

        .pd-section {
          max-width: 1250px;
          margin: auto;
          padding: 0 5% 55px;
        }

        .pd-tabs {
          display: flex;
          gap: 28px;
          border-bottom: 1px solid rgba(255,255,255,.09);
          margin-bottom: 20px;
          overflow-x: auto;
        }

        .pd-tab {
          padding: 15px 4px;
          background: none;
          border: none;
          border-bottom: 2px solid transparent;
          color: ${muted};
          font-size: 12px;
          font-weight: 800;
          text-transform: capitalize;
          cursor: pointer;
          white-space: nowrap;
        }

        .pd-tab.active {
          color: #c084fc;
          border-bottom-color: #a855f7;
        }

        .pd-tab-content {
          padding: 27px;
          min-height: 125px;
          color: ${muted};
          line-height: 1.8;
          font-size: 13px;
          background: rgba(255,255,255,.025);
          border: 1px solid rgba(255,255,255,.07);
          border-radius: 17px;
        }

        .pd-spec-row {
          display: grid;
          grid-template-columns: minmax(120px,180px) 1fr;
          gap: 15px;
          padding: 12px 0;
          border-bottom: 1px solid rgba(255,255,255,.06);
        }

        .pd-related {
          max-width: 1250px;
          margin: auto;
          padding: 10px 5% 75px;
        }

        .pd-related-title {
          font-family: Outfit,sans-serif;
          font-size: 29px;
          font-weight: 800;
          margin: 0 0 25px;
        }

        .pd-related-grid {
          display: grid;
          grid-template-columns: repeat(4,minmax(0,1fr));
          gap: 18px;
        }

        .pd-related-card {
          overflow: hidden;
          color: white;
          text-decoration: none;
          background: rgba(255,255,255,.035);
          border: 1px solid rgba(255,255,255,.07);
          border-radius: 16px;
          transition: transform .25s,border-color .25s,box-shadow .25s;
        }

        .pd-related-card:hover {
          transform: translateY(-6px);
          border-color: rgba(168,85,247,.55);
          box-shadow: 0 12px 30px rgba(0,0,0,.2);
        }

        .pd-related-image {
          height: 180px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: rgba(168,85,247,.055);
        }

        .pd-related-image img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 15px;
          transition: transform .3s;
        }

        .pd-related-card:hover .pd-related-image img {
          transform: scale(1.07);
        }

        .pd-related-info {
          padding: 16px;
        }

        .pd-related-category {
          color: #c084fc;
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          margin-bottom: 8px;
        }

        .pd-related-name {
          font-size: 13px;
          font-weight: 700;
          margin-bottom: 10px;
        }

        .pd-related-price {
          color: #fbbf24;
          font-size: 17px;
          font-weight: 900;
        }

        .pd-loading,
        .pd-not-found {
          min-height: 75vh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          padding: 30px 20px;
        }

        .pd-not-found h2 {
          font-family: Outfit,sans-serif;
          font-size: 30px;
          margin-bottom: 8px;
        }

        .pd-not-found p {
          color: ${muted};
          margin-bottom: 25px;
        }

        @media(max-width: 900px) {
          .pd-main {
            gap: 30px;
          }

          .pd-image-box {
            min-height: 350px;
          }

          .pd-related-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }
        }

        @media(max-width: 650px) {
          .pd-main {
            grid-template-columns: 1fr;
            padding-top: 25px;
            gap: 28px;
          }

          .pd-image-box {
            min-height: 300px;
          }

          .pd-title {
            font-size: 30px;
          }

          .pd-price {
            font-size: 33px;
          }

          .pd-action-grid {
            grid-template-columns: 1fr;
          }

          .pd-related-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
            gap: 11px;
          }

          .pd-related-image {
            height: 135px;
          }

          .pd-related-info {
            padding: 12px;
          }

          .pd-related-name {
            font-size: 12px;
          }

          .pd-section {
            padding-bottom: 40px;
          }
        }

        @media(max-width: 380px) {
          .pd-related-grid {
            grid-template-columns: 1fr;
          }

          .pd-meta-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* Breadcrumb */}
      <div className="pd-breadcrumb">
        <Link to="/">Home</Link>
        <span>›</span>
        <Link to="/products">Products</Link>
        <span>›</span>
        <span style={{ color: '#c084fc' }}>
          {product.category || 'Product'}
        </span>
        <span>›</span>
        <span style={{ color: 'white' }}>{product.name}</span>
      </div>

      {/* Main Product */}
      <div className="pd-main">

        {/* Image */}
        <div className="pd-image-box">
          {product.featured && (
            <span className="pd-featured">★ FEATURED</span>
          )}

          {product.imageUrl && !imgFailed ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div style={{ fontSize: 120 }}>
              {EMOJIS[product.category] || '🛍️'}
            </div>
          )}
        </div>

        {/* Information */}
        <div className="pd-info">

          <div className="pd-category">
            {EMOJIS[product.category] || '🛍️'} {product.category || 'Product'}
          </div>

          <h1 className="pd-title">{product.name}</h1>

          <div className="pd-rating">
            {hasReviews ? (
              <>
                <span className="pd-rating-badge">
                  {rating.toFixed(1)} ★
                </span>
                <span>{reviewCount} reviews</span>
              </>
            ) : (
              <span>No reviews yet</span>
            )}
          </div>

          {/* Price */}
          <div className="pd-price-box">
            <div className="pd-price">
              ₹{formatPrice(product.price)}
            </div>
            <div className="pd-price-note">
              Inclusive of all taxes.
              Free delivery on orders above ₹499.
            </div>
          </div>

          {/* Availability */}
          <div className="pd-meta-grid">
            <div className="pd-meta">
              <div className="pd-meta-label">Availability</div>
              <div
                className="pd-meta-value"
                style={{ color: inStock ? '#4ade80' : '#f87171' }}
              >
                {inStock ? `✓ In Stock (${stock} left)` : '✕ Out of Stock'}
              </div>
            </div>

            <div className="pd-meta">
              <div className="pd-meta-label">Delivery</div>
              <div className="pd-meta-value">🚚 3–5 business days</div>
            </div>
          </div>

          {/* Quantity */}
          <div className="pd-quantity-label">SELECT QUANTITY</div>

          <div className="pd-quantity">
            <button
              disabled={!inStock || quantity <= 1}
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
            >
              −
            </button>

            <div className="pd-quantity-value">{quantity}</div>

            <button
              disabled={!inStock || quantity >= stock}
              onClick={() => setQuantity(q => Math.min(stock, q + 1))}
            >
              +
            </button>
          </div>

          {inStock && quantity >= stock && (
            <p style={{
              color: '#fbbf24',
              fontSize: 11,
              marginTop: -15,
              marginBottom: 20
            }}>
              Maximum available quantity reached.
            </p>
          )}

          {/* Actions */}
          <div className="pd-action-grid">
            <button
              className="pd-primary-btn"
              onClick={() => addToCart(false)}
              disabled={adding || !inStock}
            >
              {adding ? 'Adding...' : '🛒 Add to Cart'}
            </button>

            <button
              className="pd-secondary-btn"
              onClick={() => addToCart(true)}
              disabled={adding || !inStock}
            >
              ⚡ Buy Now
            </button>
          </div>

          {/* Trust */}
          <div className="pd-trust-grid">
            <div className="pd-trust">🔒 Secure Payment</div>
            <div className="pd-trust">♻️ Easy Returns</div>
            <div className="pd-trust">✅ Quality Products</div>
            <div className="pd-trust">🚚 Free Shipping ₹499+</div>
          </div>
        </div>
      </div>

      {/* Details Tabs */}
      <section className="pd-section">
        <div className="pd-tabs">
          {['description', 'specifications', 'reviews'].map(tab => (
            <button
              key={tab}
              className={`pd-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="pd-tab-content">

          {activeTab === 'description' && (
            <p>
              {product.description || 'No product description available.'}
            </p>
          )}

          {activeTab === 'specifications' && (
            <div>
              {[
                ['Product Name', product.name],
                ['Category', product.category || 'Not specified'],
                ['Price', `₹${formatPrice(product.price)}`],
                ['Availability', inStock ? 'In Stock' : 'Out of Stock'],
                ['Stock', `${stock} units`]
              ].map(([label, value]) => (
                <div className="pd-spec-row" key={label}>
                  <strong style={{ color: 'white' }}>{label}</strong>
                  <span>{value}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div style={{ textAlign: 'center', padding: 15 }}>
              {hasReviews ? (
                <>
                  <div style={{
                    fontSize: 38,
                    color: '#fbbf24',
                    fontWeight: 900
                  }}>
                    {rating.toFixed(1)} ★
                  </div>

                  <div style={{ color: '#fbbf24', fontSize: 22 }}>
                    {'★'.repeat(stars)}{'☆'.repeat(5 - stars)}
                  </div>

                  <p>Based on {reviewCount} reviews.</p>
                </>
              ) : (
                <>
                  <div style={{ fontSize: 38 }}>⭐</div>
                  <h3 style={{ color: 'white' }}>No reviews yet</h3>
                  <p>Be the first to review this product!</p>
                </>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="pd-related">
          <h2 className="pd-related-title">
            You May Also <span style={{ color: '#c084fc' }}>Like</span>
          </h2>

          <div className="pd-related-grid">
            {related.map(p => (
              <Link
                to={`/product/${p.id}`}
                key={p.id}
                className="pd-related-card"
              >
                <RelatedProductImage product={p} />

                <div className="pd-related-info">
                  <div className="pd-related-category">
                    {p.category}
                  </div>

                  <div className="pd-related-name">{p.name}</div>

                  <div className="pd-related-price">
                    ₹{formatPrice(p.price)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function RelatedProductImage({ product }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="pd-related-image">
      {product.imageUrl && !failed ? (
        <img
          src={product.imageUrl}
          alt={product.name}
          onError={() => setFailed(true)}
        />
      ) : (
        <span style={{ fontSize: 55 }}>
          {EMOJIS[product.category] || '🛍️'}
        </span>
      )}
    </div>
  );
}

export default ProductDetail;
