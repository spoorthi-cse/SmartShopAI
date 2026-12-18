
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api';

const EMOJIS = {
  Electronics: '📱',
  Fashion: '👗',
  Food: '🍕',
  Books: '📚',
  Sports: '⚽',
  Beauty: '💄',
  Home: '🏠',
  Default: '🛍️'
};

function Products({ setCartCount, showToast }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('default');
  const [view, setView] = useState('grid');

  // Wishlist stores both the wishlist entry ID and product ID.
  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [wishlistActionId, setWishlistActionId] = useState(null);

  const [addingId, setAddingId] = useState(null);

  const navigate = useNavigate();

  // LOAD PRODUCTS
  useEffect(() => {
    let mounted = true;

    const fetchProducts = async () => {
      try {
        const res = await API.get('/products');

        if (mounted) {
          setProducts(Array.isArray(res.data) ? res.data : []);
        }
      } catch (error) {
        console.error('Unable to load products:', error);

        if (mounted) {
          showToast?.('Unable to load products');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      mounted = false;
    };
  }, [showToast]);

  // LOAD SAVED WISHLIST FROM DATABASE
  useEffect(() => {
    let mounted = true;

    const fetchWishlist = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        if (mounted) {
          setWishlist([]);
        }
        return;
      }

      setWishlistLoading(true);

      try {
        const res = await API.get('/wishlist');

        if (mounted) {
          const items = Array.isArray(res.data) ? res.data : [];

          setWishlist(
            items
              .filter(item => item.product?.id != null)
              .map(item => ({
                wishlistId: item.id,
                productId: Number(item.product.id)
              }))
          );
        }
      } catch (error) {
        console.error('Unable to load wishlist:', error);

        if (mounted && error.response?.status !== 401) {
          showToast?.('Unable to load wishlist');
        }
      } finally {
        if (mounted) {
          setWishlistLoading(false);
        }
      }
    };

    fetchWishlist();

    return () => {
      mounted = false;
    };
  }, [showToast]);

  // CATEGORIES
  const categories = [
    'All',
    ...new Set(products.map(p => p.category).filter(Boolean))
  ];

  // SEARCH, FILTER AND SORT
  const filtered = products
    .filter(product => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        (product.name || '').toLowerCase().includes(query) ||
        (product.category || '').toLowerCase().includes(query) ||
        (product.description || '').toLowerCase().includes(query);

      const matchesCategory =
        category === 'All' || product.category === category;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sort === 'price-asc') {
        return Number(a.price || 0) - Number(b.price || 0);
      }

      if (sort === 'price-desc') {
        return Number(b.price || 0) - Number(a.price || 0);
      }

      if (sort === 'rating') {
        return Number(b.rating || 0) - Number(a.rating || 0);
      }

      return 0;
    });

  // REFRESH CART COUNT
  const refreshCartCount = async () => {
    try {
      const res = await API.get('/cart');
      const items = Array.isArray(res.data) ? res.data : [];

      const count = items.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
      );

      setCartCount?.(count);
    } catch (error) {
      console.error('Unable to refresh cart count:', error);
    }
  };

  // ADD PRODUCT TO CART
  const addToCart = async product => {
    const token = localStorage.getItem('token');

    if (!token) {
      showToast?.('Please login to add products to cart');
      navigate('/login');
      return;
    }

    if (Number(product.stock) <= 0) {
      showToast?.('This product is out of stock');
      return;
    }

    setAddingId(product.id);

    try {
      await API.post('/cart', {
        productId: Number(product.id),
        quantity: 1
      });

      await refreshCartCount();

      showToast?.(`${product.name} added to cart!`);
    } catch (error) {
      console.error('Error adding to cart:', error);

      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Error adding product to cart';

      showToast?.(message);
    } finally {
      setAddingId(null);
    }
  };

  // ADD OR REMOVE PRODUCT FROM DATABASE WISHLIST
  const toggleWishlist = async product => {
    const token = localStorage.getItem('token');

    if (!token) {
      showToast?.('Please login to use your wishlist');
      navigate('/login');
      return;
    }

    const productId = Number(product.id);

    if (wishlistActionId === productId) {
      return;
    }

    const existingItem = wishlist.find(
      item => item.productId === productId
    );

    setWishlistActionId(productId);

    try {
      if (existingItem) {
        // DELETE USING WISHLIST ENTRY ID
        await API.delete(`/wishlist/${existingItem.wishlistId}`);

        setWishlist(current =>
          current.filter(item => item.productId !== productId)
        );

        showToast?.(`${product.name} removed from wishlist`);
      } else {
        // POST USING PRODUCT ID
        const res = await API.post('/wishlist', {
          productId: productId
        });

        const savedItem = res.data;

        setWishlist(current => [
          ...current.filter(item => item.productId !== productId),
          {
            wishlistId: savedItem.id,
            productId: Number(savedItem.product?.id || productId)
          }
        ]);

        showToast?.(`${product.name} added to wishlist!`);
      }
    } catch (error) {
      console.error('Wishlist operation failed:', error);

      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Unable to update wishlist';

      showToast?.(message);
    } finally {
      setWishlistActionId(null);
    }
  };

  // CHECK WHETHER PRODUCT IS IN WISHLIST
  const isInWishlist = productId => {
    return wishlist.some(
      item => item.productId === Number(productId)
    );
  };

  // PRODUCT RATING
  const renderRating = product => {
    const rating = Number(product.rating);

    const validRating =
      Number.isFinite(rating) && rating > 0
        ? Math.min(5, rating)
        : 0;

    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        marginBottom: 10
      }}>
        <span style={{ color: '#fbbf24', fontSize: 12 }}>
          {validRating > 0
            ? '★'.repeat(Math.round(validRating)) +
              '☆'.repeat(5 - Math.round(validRating))
            : 'Not rated'}
        </span>

        <span style={{
          color: 'rgba(255,255,255,0.4)',
          fontSize: 11
        }}>
          ({product.reviewCount || product.review_count || 0} reviews)
        </span>
      </div>
    );
  };

  // PRODUCT IMAGE
  const renderImage = (product, height = 210) => (
    <div style={{
      height,
      width: '100%',
      overflow: 'hidden',
      background: 'linear-gradient(135deg, rgba(168,85,247,0.08), rgba(236,72,153,0.05))',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      {product.imageUrl || product.image_url ? (
        <img
          src={product.imageUrl || product.image_url}
          alt={product.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            transition: 'transform 0.3s ease'
          }}
          onError={e => {
            e.currentTarget.style.display = 'none';

            const fallback =
              e.currentTarget.parentElement.querySelector('.product-fallback');

            if (fallback) {
              fallback.style.display = 'flex';
            }
          }}
        />
      ) : null}

      <div
        className="product-fallback"
        style={{
          display: (product.imageUrl || product.image_url) ? 'none' : 'flex',
          height: '100%',
          width: '100%',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 60
        }}
      >
        {EMOJIS[product.category] || EMOJIS.Default}
      </div>
    </div>
  );

  // PRODUCT IMAGE LINK
  const ProductImage = ({ product, height = 210 }) => (
    <Link
      to={`/product/${product.id}`}
      aria-label={`View ${product.name}`}
      style={{
        display: 'block',
        textDecoration: 'none',
        overflow: 'hidden'
      }}
      className="product-image-link"
    >
      {renderImage(product, height)}
    </Link>
  );

  // PRODUCT NAME LINK
  const ProductName = ({ product }) => (
    <Link
      to={`/product/${product.id}`}
      className="product-title-link"
      style={{
        color: 'white',
        textDecoration: 'none',
        transition: 'color 0.3s ease'
      }}
    >
      {product.name}
    </Link>
  );

  // WISHLIST HEART BUTTON
  const renderWishlistButton = product => {
    const saved = isInWishlist(product.id);
    const busy = wishlistActionId === Number(product.id);

    return (
      <button
        onClick={() => toggleWishlist(product)}
        disabled={busy || wishlistLoading}
        aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
        title={saved ? 'Remove from wishlist' : 'Add to wishlist'}
        style={{
          position: 'absolute',
          top: 48,
          right: 12,
          zIndex: 3,
          border: 'none',
          borderRadius: '50%',
          width: 34,
          height: 34,
          cursor: busy || wishlistLoading ? 'wait' : 'pointer',
          background: 'rgba(0,0,0,0.55)',
          color: saved ? '#ec4899' : 'white',
          fontSize: 18,
          opacity: busy ? 0.5 : 1,
          transition: 'all 0.2s ease'
        }}
      >
        {busy ? '…' : saved ? '♥' : '♡'}
      </button>
    );
  };

  // PRODUCT CARD
  const renderCard = product => {
    const isAdding = addingId === product.id;
    const inStock = Number(product.stock) > 0;

    return (
      <div
        key={product.id}
        style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: 18,
          overflow: 'hidden',
          position: 'relative',
          transition: 'all 0.3s ease'
        }}
        className="premium-product-card"
      >
        {product.featured && (
          <span style={{
            position: 'absolute',
            top: 12,
            left: 12,
            zIndex: 2,
            background: 'linear-gradient(135deg,#a855f7,#ec4899)',
            padding: '5px 10px',
            borderRadius: 20,
            fontSize: 10,
            fontWeight: 700
          }}>
            ★ Featured
          </span>
        )}

        <span style={{
          position: 'absolute',
          top: 12,
          right: 12,
          zIndex: 2,
          background: inStock
            ? 'rgba(34,197,94,0.15)'
            : 'rgba(239,68,68,0.15)',
          color: inStock ? '#22c55e' : '#ef4444',
          padding: '5px 10px',
          borderRadius: 20,
          fontSize: 10,
          fontWeight: 700
        }}>
          {inStock ? 'In Stock' : 'Out of Stock'}
        </span>

        {renderWishlistButton(product)}

        <ProductImage product={product} />

        <div style={{ padding: 18 }}>
          <div style={{
            color: '#a855f7',
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: 1.5,
            textTransform: 'uppercase',
            marginBottom: 7
          }}>
            {product.category || 'Uncategorized'}
          </div>

          <h3 style={{
            fontSize: 15,
            margin: '0 0 10px',
            minHeight: 38
          }}>
            <ProductName product={product} />
          </h3>

          {renderRating(product)}

          <div style={{
            color: '#fbbf24',
            fontSize: 20,
            fontWeight: 800,
            marginBottom: 14
          }}>
            ₹{Number(product.price || 0).toLocaleString('en-IN')}
          </div>

          <button
            onClick={() => addToCart(product)}
            disabled={!inStock || isAdding}
            style={{
              width: '100%',
              padding: 12,
              background: !inStock
                ? '#555'
                : isAdding
                  ? '#16a34a'
                  : 'linear-gradient(135deg,#a855f7,#ec4899)',
              color: 'white',
              border: 'none',
              borderRadius: 12,
              fontWeight: 700,
              cursor: !inStock || isAdding ? 'not-allowed' : 'pointer',
              opacity: !inStock ? 0.7 : 1
            }}
          >
            {!inStock
              ? 'Out of Stock'
              : isAdding
                ? 'Adding...'
                : '🛒 Add to Cart'}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div style={{
      background: 'var(--bg-primary)',
      minHeight: '100vh',
      paddingTop: 70,
      fontFamily: 'Inter, sans-serif',
      color: 'white'
    }}>

      {/* TOP PROMOTIONAL BAR */}
      <div style={{
        padding: '12px 30px',
        display: 'flex',
        gap: 25,
        flexWrap: 'wrap',
        background: 'rgba(168,85,247,0.06)',
        borderBottom: '1px solid rgba(255,255,255,0.06)'
      }}>
        <span style={{ color: '#a855f7', fontSize: 12 }}>
          ⚡ Deal of the Day
        </span>

        <span style={{ color: '#f97316', fontSize: 12 }}>
          🔥 Trending Now
        </span>

        <span style={{ color: '#22c55e', fontSize: 12 }}>
          💚 Best Value
        </span>

        <span style={{
          marginLeft: 'auto',
          color: 'rgba(255,255,255,0.5)',
          fontSize: 12
        }}>
          🚚 Free delivery on orders above ₹499
        </span>
      </div>

      <div className="products-layout" style={{
        display: 'grid',
        gridTemplateColumns: '240px minmax(0,1fr)',
        gap: 0
      }}>

        {/* SIDEBAR */}
        <aside style={{
          padding: '30px 20px',
          background: 'rgba(255,255,255,0.02)',
          borderRight: '1px solid rgba(255,255,255,0.06)'
        }}>
          <h3>CATEGORIES</h3>

          {categories.map(cat => (
            <div
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                padding: 12,
                cursor: 'pointer',
                borderRadius: 10,
                marginBottom: 5,
                background: category === cat
                  ? 'rgba(168,85,247,0.18)'
                  : 'transparent',
                color: category === cat ? 'white' : '#aaa'
              }}
            >
              {EMOJIS[cat] || '🛍️'} {cat}

              <span style={{ float: 'right' }}>
                {cat === 'All'
                  ? products.length
                  : products.filter(p => p.category === cat).length}
              </span>
            </div>
          ))}

          <h3 style={{ marginTop: 35 }}>SORT BY</h3>

          {[
            ['default', 'Relevance'],
            ['price-asc', 'Price: Low → High'],
            ['price-desc', 'Price: High → Low'],
            ['rating', 'Top Rated']
          ].map(([value, label]) => (
            <div
              key={value}
              onClick={() => setSort(value)}
              style={{
                padding: 11,
                cursor: 'pointer',
                color: sort === value ? '#ec4899' : '#aaa'
              }}
            >
              {label}
            </div>
          ))}
        </aside>

        {/* PRODUCTS SECTION */}
        <main style={{
          padding: '25px 30px',
          minWidth: 0
        }}>

          <div style={{
            display: 'flex',
            gap: 12,
            marginBottom: 22,
            flexWrap: 'wrap'
          }}>
            <input
              className="search-input"
              placeholder="Search products, brands and more..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                flex: 1,
                minWidth: 180,
                padding: 14,
                borderRadius: 12
              }}
            />

            <button
              onClick={() => setView('grid')}
              style={{
                padding: '10px 16px',
                borderRadius: 10,
                cursor: 'pointer',
                background: view === 'grid'
                  ? 'linear-gradient(135deg,#a855f7,#ec4899)'
                  : 'rgba(255,255,255,0.06)',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.1)'
              }}
            >
              ⊞ Grid
            </button>

            <button
              onClick={() => setView('list')}
              style={{
                padding: '10px 16px',
                borderRadius: 10,
                cursor: 'pointer',
                background: view === 'list'
                  ? 'linear-gradient(135deg,#a855f7,#ec4899)'
                  : 'rgba(255,255,255,0.06)',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.1)'
              }}
            >
              ☰ List
            </button>
          </div>

          <p style={{ color: '#aaa', fontSize: 13, marginBottom: 18 }}>
            Showing <strong style={{ color: 'white' }}>
              {filtered.length}
            </strong> results
          </p>

          {loading ? (
            <p>Loading products...</p>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 70 }}>
              <div style={{ fontSize: 50 }}>🔍</div>
              <h2>No Products Found</h2>
              <p>Try another search or category.</p>

              <button onClick={() => {
                setSearch('');
                setCategory('All');
              }}>
                Clear Filters
              </button>
            </div>
          ) : view === 'grid' ? (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))',
              gap: 18
            }}>
              {filtered.map(renderCard)}
            </div>
          ) : (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 15
            }}>
              {filtered.map(product => (
                <div
                  key={product.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 20,
                    padding: 18,
                    background: 'rgba(255,255,255,0.04)',
                    borderRadius: 16,
                    flexWrap: 'wrap'
                  }}
                >
                  <div style={{
                    width: 120,
                    height: 120,
                    flexShrink: 0
                  }}>
                    <ProductImage product={product} height={120} />
                  </div>

                  <div style={{ flex: 1, minWidth: 160 }}>
                    <p style={{ color: '#a855f7' }}>
                      {product.category || 'Uncategorized'}
                    </p>

                    <h3>
                      <ProductName product={product} />
                    </h3>

                    <p style={{ color: '#aaa' }}>
                      {product.description}
                    </p>

                    {renderRating(product)}

                    <p>
                      {Number(product.stock) > 0
                        ? 'In Stock'
                        : 'Out of Stock'}
                    </p>
                  </div>

                  <div>
                    <h2 style={{ color: '#fbbf24' }}>
                      ₹{Number(product.price || 0).toLocaleString('en-IN')}
                    </h2>

                    {renderWishlistButton(product)}

                    <button
                      disabled={
                        Number(product.stock) <= 0 ||
                        addingId === product.id
                      }
                      onClick={() => addToCart(product)}
                    >
                      {addingId === product.id
                        ? 'Adding...'
                        : Number(product.stock) <= 0
                          ? 'Out of Stock'
                          : '🛒 Add to Cart'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* RESPONSIVE STYLING */}
      <style>{`
        .product-image-link {
          cursor: pointer;
        }

        .product-image-link:hover img {
          transform: scale(1.06);
        }

        .product-title-link:hover {
          color: #c084fc !important;
        }

        .premium-product-card:hover {
          transform: translateY(-6px);
          border-color: rgba(168,85,247,0.4) !important;
          box-shadow: 0 12px 35px rgba(168,85,247,0.15);
        }

        @media (max-width: 900px) {
          .products-layout {
            grid-template-columns: 190px minmax(0,1fr) !important;
          }
        }

        @media (max-width: 650px) {
          .products-layout {
            grid-template-columns: 1fr !important;
          }

          .products-layout aside {
            border-right: none !important;
            border-bottom: 1px solid rgba(255,255,255,0.08);
            padding: 18px !important;
          }

          .products-layout main {
            padding: 20px 14px !important;
          }
        }
      `}</style>
    </div>
  );
}

export default Products;
