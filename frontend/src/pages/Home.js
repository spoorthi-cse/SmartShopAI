
import { Link } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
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

const CATEGORIES = [
  { name: 'Electronics', emoji: '📱', color: '#6366f1' },
  { name: 'Fashion', emoji: '👗', color: '#ec4899' },
  { name: 'Books', emoji: '📚', color: '#eab308' },
  { name: 'Sports', emoji: '⚽', color: '#22c55e' },
  { name: 'Food', emoji: '🍕', color: '#f97316' },
  { name: 'Beauty', emoji: '💄', color: '#a855f7' },
  { name: 'Home', emoji: '🏠', color: '#06b6d4' }
];

function AnimatedCounter({ target, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let timer;
    let started = false;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || started) return;

      started = true;
      const end = Math.max(0, Number(target) || 0);
      const duration = 1200;
      const startTime = Date.now();

      timer = setInterval(() => {
        const progress = Math.min(
          (Date.now() - startTime) / duration,
          1
        );

        setCount(Math.floor(end * progress));

        if (progress >= 1) {
          setCount(end);
          clearInterval(timer);
        }
      }, 16);

      observer.disconnect();
    }, { threshold: 0.3 });

    observer.observe(element);

    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [target]);

  return <span ref={ref}>{count}{suffix}</span>;
}

function Home() {
  const [featured, setFeatured] = useState([]);
  const [productCount, setProductCount] = useState(0);
  const [categoryCount, setCategoryCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const marquee =
    '★ DISCOVER GREAT PRODUCTS ★ AI-POWERED SHOPPING ★ EXPLORE NEW CATEGORIES ★ SHOP SMARTER ★ ';

  useEffect(() => {
    let cancelled = false;

    const loadHomeData = async () => {
      try {
        const [productsResult, featuredResult] = await Promise.allSettled([
          API.get('/products'),
          API.get('/products/featured')
        ]);

        if (cancelled) return;

        const allProducts =
          productsResult.status === 'fulfilled' &&
          Array.isArray(productsResult.value.data)
            ? productsResult.value.data
            : [];

        const featuredProducts =
          featuredResult.status === 'fulfilled' &&
          Array.isArray(featuredResult.value.data)
            ? featuredResult.value.data
            : allProducts.filter(p => p.featured);

        setProductCount(allProducts.length);

        setCategoryCount(
          new Set(
            allProducts
              .map(p => p.category)
              .filter(Boolean)
              .map(c => c.toLowerCase())
          ).size
        );

        setFeatured(featuredProducts.slice(0, 4));
      } catch (error) {
        console.error('Unable to load home page data:', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadHomeData();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <style>{`
        .home-page {
          background: var(--bg-main, #050509);
          color: white;
          overflow: hidden;
        }

        .home-hero {
          position: relative;
          min-height: 690px;
          display: flex;
          align-items: center;
          padding: 90px 5%;
          isolation: isolate;
        }

        .home-hero-content {
          display: grid;
          grid-template-columns: 1.1fr .9fr;
          gap: 65px;
          align-items: center;
          max-width: 1300px;
          width: 100%;
          margin: auto;
          position: relative;
          z-index: 2;
        }

        .home-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(90px);
          opacity: .16;
          pointer-events: none;
          z-index: -1;
        }

        .home-orb.one {
          width: 380px;
          height: 380px;
          background: #9333ea;
          top: 5%;
          left: -130px;
        }

        .home-orb.two {
          width: 320px;
          height: 320px;
          background: #ec4899;
          right: 5%;
          bottom: 0;
        }

        .home-orb.three {
          width: 230px;
          height: 230px;
          background: #f97316;
          right: 38%;
          top: 10%;
          opacity: .08;
        }

        .home-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 9px 17px;
          border: 1px solid rgba(168,85,247,.25);
          border-radius: 40px;
          background: rgba(168,85,247,.09);
          color: #c084fc;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.7px;
          text-transform: uppercase;
          margin-bottom: 27px;
        }

        .home-hero-title {
          font-family: Outfit, sans-serif;
          font-size: clamp(48px, 6.5vw, 82px);
          line-height: .99;
          letter-spacing: -2px;
          font-weight: 900;
          margin: 0 0 25px;
        }

        .home-outline-text {
          display: block;
          color: transparent;
          -webkit-text-stroke: 1.5px rgba(255,255,255,.25);
        }

        .home-gradient-text {
          display: block;
          background: linear-gradient(120deg,#a855f7,#ec4899,#f97316);
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .home-hero-description {
          max-width: 470px;
          color: rgba(255,255,255,.48);
          font-size: 15px;
          line-height: 1.9;
          margin-bottom: 32px;
        }

        .home-hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 13px;
          margin-bottom: 50px;
        }

        .home-button {
          display: inline-flex;
          justify-content: center;
          align-items: center;
          gap: 9px;
          padding: 15px 27px;
          border-radius: 12px;
          text-decoration: none;
          font-size: 13px;
          font-weight: 800;
          transition: transform .25s, box-shadow .25s;
        }

        .home-button:hover {
          transform: translateY(-3px);
        }

        .home-button.primary {
          color: white;
          background: linear-gradient(135deg,#9333ea,#db2777);
          box-shadow: 0 8px 25px rgba(168,85,247,.22);
        }

        .home-button.primary:hover {
          box-shadow: 0 12px 32px rgba(168,85,247,.35);
        }

        .home-button.outline {
          color: white;
          border: 1px solid rgba(255,255,255,.15);
          background: rgba(255,255,255,.035);
        }

        .home-stats {
          display: flex;
          flex-wrap: wrap;
          gap: 42px;
        }

        .home-stat-number {
          font-family: Outfit, sans-serif;
          font-size: 38px;
          line-height: 1.1;
          font-weight: 900;
          background: linear-gradient(135deg,#a855f7,#ec4899);
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .home-stat-label {
          margin-top: 7px;
          color: rgba(255,255,255,.38);
          font-size: 10px;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .home-featured-grid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 15px;
        }

        .home-featured-card {
          display: block;
          overflow: hidden;
          color: white;
          text-decoration: none;
          border: 1px solid rgba(255,255,255,.075);
          border-radius: 17px;
          background: rgba(255,255,255,.035);
          backdrop-filter: blur(12px);
          transition: transform .3s,border-color .3s,box-shadow .3s;
        }

        .home-featured-card:nth-child(even) {
          transform: translateY(25px);
        }

        .home-featured-card:hover {
          transform: translateY(-7px);
          border-color: rgba(168,85,247,.45);
          box-shadow: 0 18px 45px rgba(168,85,247,.12);
        }

        .home-featured-image {
          height: 155px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: linear-gradient(135deg,rgba(168,85,247,.1),rgba(236,72,153,.045));
        }

        .home-featured-image img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 12px;
          transition: transform .4s;
        }

        .home-featured-card:hover img {
          transform: scale(1.07);
        }

        .home-featured-info {
          padding: 15px;
        }

        .home-featured-category {
          color: #c084fc;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.4px;
          text-transform: uppercase;
          margin-bottom: 7px;
        }

        .home-featured-name {
          font-size: 13px;
          font-weight: 700;
          line-height: 1.4;
          margin-bottom: 9px;
        }

        .home-featured-price {
          color: #fbbf24;
          font-family: Outfit,sans-serif;
          font-size: 18px;
          font-weight: 900;
        }

        .home-skeleton {
          min-height: 240px;
          border-radius: 17px;
          background: linear-gradient(100deg,rgba(255,255,255,.025) 25%,rgba(255,255,255,.07) 50%,rgba(255,255,255,.025) 75%);
          background-size: 200% 100%;
          animation: homeShimmer 1.5s infinite;
        }

        @keyframes homeShimmer {
          to { background-position: -200% 0; }
        }

        .home-marquee {
          overflow: hidden;
          padding: 15px 0;
          white-space: nowrap;
          background: linear-gradient(110deg,#9333ea,#db2777,#f97316);
        }

        .home-marquee-track {
          display: inline-block;
          min-width: max-content;
          animation: homeMarquee 32s linear infinite;
          color: white;
          font-family: Outfit,sans-serif;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 2.5px;
        }

        @keyframes homeMarquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }

        .home-section {
          padding: 90px 5%;
          background: var(--bg-primary,#080811);
        }

        .home-section-heading {
          text-align: center;
          margin-bottom: 48px;
        }

        .home-section-heading h2,
        .home-cta h2 {
          font-family: Outfit,sans-serif;
          font-size: clamp(30px,4.5vw,48px);
          font-weight: 900;
          margin: 0 0 12px;
        }

        .home-section-heading p {
          max-width: 520px;
          margin: auto;
          color: rgba(255,255,255,.42);
          font-size: 14px;
          line-height: 1.8;
        }

        .home-category-grid {
          display: grid;
          grid-template-columns: repeat(7,minmax(0,1fr));
          gap: 14px;
          max-width: 1200px;
          margin: auto;
        }

        .home-category-card {
          padding: 27px 10px;
          text-align: center;
          color: white;
          text-decoration: none;
          border: 1px solid rgba(255,255,255,.07);
          border-radius: 17px;
          background: linear-gradient(145deg,var(--category-bg),rgba(255,255,255,.015));
          transition: transform .25s,border-color .25s,box-shadow .25s;
        }

        .home-category-card:hover {
          transform: translateY(-7px);
          border-color: var(--category-color);
          box-shadow: 0 12px 30px rgba(168,85,247,.1);
        }

        .home-category-emoji {
          display: block;
          font-size: 37px;
          margin-bottom: 13px;
          transition: transform .25s;
        }

        .home-category-card:hover .home-category-emoji {
          transform: scale(1.13);
        }

        .home-category-name {
          font-size: 12px;
          font-weight: 800;
        }

        .home-features-section {
          padding: 75px 5%;
          background: linear-gradient(180deg,var(--bg-primary,#080811),var(--bg-secondary,#0d0d15));
        }

        .home-features-grid {
          display: grid;
          grid-template-columns: repeat(4,minmax(0,1fr));
          gap: 17px;
          max-width: 1200px;
          margin: auto;
        }

        .home-feature-card {
          padding: 29px 20px;
          text-align: center;
          background: rgba(255,255,255,.03);
          border: 1px solid rgba(255,255,255,.07);
          border-radius: 17px;
          transition: transform .25s,border-color .25s;
        }

        .home-feature-card:hover {
          transform: translateY(-5px);
          border-color: var(--feature-color);
        }

        .home-feature-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 55px;
          height: 55px;
          margin: 0 auto 17px;
          border-radius: 15px;
          background: var(--feature-bg);
          font-size: 26px;
        }

        .home-feature-title {
          font-size: 14px;
          font-weight: 800;
          margin-bottom: 8px;
        }

        .home-feature-description {
          color: rgba(255,255,255,.4);
          font-size: 12px;
          line-height: 1.6;
        }

        .home-cta-section {
          padding: 85px 5%;
          background: var(--bg-secondary,#0d0d15);
        }

        .home-cta {
          position: relative;
          max-width: 950px;
          margin: auto;
          padding: 60px 25px;
          overflow: hidden;
          text-align: center;
          border: 1px solid rgba(168,85,247,.18);
          border-radius: 24px;
          background: linear-gradient(135deg,rgba(168,85,247,.1),rgba(236,72,153,.045));
        }

        .home-cta p {
          max-width: 520px;
          margin: 0 auto 27px;
          color: rgba(255,255,255,.48);
          font-size: 14px;
          line-height: 1.8;
        }

        .home-footer {
          padding: 55px 5% 25px;
          background: var(--bg-main,#050509);
          border-top: 1px solid rgba(255,255,255,.06);
        }

        .home-footer-grid {
          display: grid;
          grid-template-columns: 1.5fr 1fr 1fr 1fr;
          gap: 40px;
          max-width: 1200px;
          margin: auto;
        }

        .home-footer-logo {
          display: inline-block;
          margin-bottom: 13px;
          font-family: Outfit,sans-serif;
          font-size: 27px;
          font-weight: 900;
          background: linear-gradient(135deg,#a855f7,#ec4899,#f97316);
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .home-footer-description {
          max-width: 270px;
          color: rgba(255,255,255,.36);
          font-size: 12px;
          line-height: 1.9;
        }

        .home-footer-heading {
          margin-bottom: 17px;
          color: white;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .home-footer-link {
          display: block;
          width: fit-content;
          margin-bottom: 12px;
          color: rgba(255,255,255,.4);
          font-size: 12px;
          text-decoration: none;
          transition: color .2s;
        }

        .home-footer-link:hover {
          color: #c084fc;
        }

        .home-footer-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          max-width: 1200px;
          margin: 38px auto 0;
          padding-top: 22px;
          border-top: 1px solid rgba(255,255,255,.06);
        }

        .home-footer-bottom p {
          margin: 0;
          color: rgba(255,255,255,.3);
          font-size: 11px;
        }

        @media(max-width: 1050px) {
          .home-hero-content {
            gap: 35px;
          }

          .home-category-grid {
            grid-template-columns: repeat(4,minmax(0,1fr));
          }

          .home-features-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }
        }

        @media(max-width: 760px) {
          .home-hero {
            padding: 75px 6% 65px;
          }

          .home-hero-content {
            grid-template-columns: 1fr;
            gap: 45px;
          }

          .home-hero-title {
            font-size: clamp(45px,11vw,68px);
          }

          .home-stats {
            gap: 28px;
          }

          .home-stat-number {
            font-size: 31px;
          }

          .home-featured-grid {
            max-width: 520px;
            margin: auto;
          }

          .home-featured-card:nth-child(even) {
            transform: none;
          }

          .home-section {
            padding: 70px 5%;
          }

          .home-footer-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
            gap: 30px;
          }
        }

        @media(max-width: 480px) {
          .home-hero {
            padding-top: 55px;
          }

          .home-hero-title {
            letter-spacing: -1.5px;
          }

          .home-hero-description {
            font-size: 13px;
          }

          .home-hero-actions {
            margin-bottom: 35px;
          }

          .home-button {
            padding: 14px 18px;
            font-size: 12px;
          }

          .home-stats {
            justify-content: space-between;
            gap: 12px;
          }

          .home-stat-number {
            font-size: 27px;
          }

          .home-stat-label {
            font-size: 8px;
            letter-spacing: 1px;
          }

          .home-featured-image {
            height: 125px;
          }

          .home-featured-info {
            padding: 11px;
          }

          .home-featured-name {
            font-size: 11px;
          }

          .home-featured-price {
            font-size: 15px;
          }

          .home-category-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }

          .home-features-grid {
            grid-template-columns: 1fr 1fr;
            gap: 11px;
          }

          .home-feature-card {
            padding: 22px 12px;
          }

          .home-feature-title {
            font-size: 12px;
          }

          .home-feature-description {
            font-size: 11px;
          }

          .home-cta {
            padding: 45px 18px;
          }

          .home-cta h2 {
            font-size: 31px;
          }

          .home-footer-grid {
            grid-template-columns: 1fr 1fr;
            gap: 25px 15px;
          }

          .home-footer-logo {
            font-size: 23px;
          }

          .home-footer-bottom {
            align-items: flex-start;
            flex-direction: column;
          }
        }

        @media(prefers-reduced-motion: reduce) {
          .home-marquee-track,
          .home-skeleton {
            animation: none;
          }

          .home-page * {
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <main className="home-page">

        {/* HERO */}
        <section className="home-hero">
          <div className="home-orb one" />
          <div className="home-orb two" />
          <div className="home-orb three" />

          <div className="home-hero-content">

            <div>
              <div className="home-eyebrow">
                <span>⚡</span> AI-Powered Shopping
              </div>

              <h1 className="home-hero-title">
                <span className="home-outline-text">DISCOVER</span>
                <span>THE FUTURE</span>
                <span className="home-gradient-text">
                  OF SHOPPING.
                </span>
              </h1>

              <p className="home-hero-description">
                Discover products across your favourite categories.
                Enjoy a smarter shopping experience with AI-powered
                assistance and a curated product collection.
              </p>

              <div className="home-hero-actions">
                <Link to="/products" className="home-button primary">
                  Explore Products <span>→</span>
                </Link>

                <Link to="/register" className="home-button outline">
                  Join SmartShop
                </Link>
              </div>

              <div className="home-stats">
                <div>
                  <div className="home-stat-number">
                    <AnimatedCounter target={productCount} suffix="+" />
                  </div>
                  <div className="home-stat-label">Products</div>
                </div>

                <div>
                  <div className="home-stat-number">
                    <AnimatedCounter target={categoryCount} />
                  </div>
                  <div className="home-stat-label">Categories</div>
                </div>

                <div>
                  <div className="home-stat-number">AI</div>
                  <div className="home-stat-label">Shopping Assistant</div>
                </div>
              </div>
            </div>

            {/* FEATURED PRODUCTS */}
            <div className="home-featured-grid">
              {loading ? (
                [1, 2, 3, 4].map(i => (
                  <div className="home-skeleton" key={i} />
                ))
              ) : featured.length > 0 ? (
                featured.map(p => (
                  <Link
                    to={`/product/${p.id}`}
                    key={p.id}
                    className="home-featured-card"
                  >
                    <div className="home-featured-image">
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          onError={e => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.parentElement.textContent =
                              EMOJIS[p.category] || '🛍️';
                          }}
                        />
                      ) : (
                        <span style={{ fontSize: 52 }}>
                          {EMOJIS[p.category] || '🛍️'}
                        </span>
                      )}
                    </div>

                    <div className="home-featured-info">
                      <div className="home-featured-category">
                        {p.category || 'Product'}
                      </div>

                      <div className="home-featured-name">
                        {p.name}
                      </div>

                      <div className="home-featured-price">
                        ₹{Number(p.price || 0).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <div style={{
                  gridColumn: '1 / -1',
                  padding: 35,
                  textAlign: 'center',
                  color: 'rgba(255,255,255,.45)',
                  border: '1px solid rgba(255,255,255,.07)',
                  borderRadius: 17
                }}>
                  Explore our product collection.
                  <br />
                  <Link
                    to="/products"
                    style={{ color: '#c084fc', display: 'inline-block', marginTop: 12 }}
                  >
                    View Products →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* MARQUEE */}
        <div className="home-marquee">
          <div className="home-marquee-track">
            {marquee}{marquee}
          </div>
        </div>

        {/* CATEGORIES */}
        <section className="home-section">
          <div className="home-section-heading">
            <h2>
              Shop by{' '}
              <span className="home-gradient-text" style={{ display: 'inline' }}>
                Category
              </span>
            </h2>

            <p>
              Explore collections across the categories you love.
              Find something new every time you visit.
            </p>
          </div>

          <div className="home-category-grid">
            {CATEGORIES.map(cat => (
              <Link
                key={cat.name}
                to="/products"
                className="home-category-card"
                style={{
                  '--category-color': cat.color,
                  '--category-bg': `${cat.color}18`
                }}
              >
                <span className="home-category-emoji">
                  {cat.emoji}
                </span>

                <span className="home-category-name">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* FEATURES */}
        <section className="home-features-section">
          <div className="home-section-heading">
            <h2>
              A Smarter Way to{' '}
              <span className="home-gradient-text" style={{ display: 'inline' }}>
                Shop
              </span>
            </h2>

            <p>
              Everything you need for a convenient online shopping experience.
            </p>
          </div>

          <div className="home-features-grid">
            {[
              {
                icon: '🤖',
                title: 'AI Shopping Assistant',
                desc: 'Get help discovering products with AI-powered assistance.',
                color: '#a855f7'
              },
              {
                icon: '🛍️',
                title: 'Curated Collection',
                desc: 'Explore products across multiple shopping categories.',
                color: '#ec4899'
              },
              {
                icon: '🛒',
                title: 'Easy Shopping',
                desc: 'Add products to your cart and manage your orders.',
                color: '#22c55e'
              },
              {
                icon: '📦',
                title: 'Order Management',
                desc: 'View and keep track of your shopping orders.',
                color: '#f97316'
              }
            ].map(feature => (
              <div
                className="home-feature-card"
                key={feature.title}
                style={{
                  '--feature-color': `${feature.color}70`,
                  '--feature-bg': `${feature.color}18`
                }}
              >
                <div className="home-feature-icon">
                  {feature.icon}
                </div>

                <div className="home-feature-title">
                  {feature.title}
                </div>

                <div className="home-feature-description">
                  {feature.desc}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CALL TO ACTION */}
        <section className="home-cta-section">
          <div className="home-cta">
            <div style={{
              fontSize: 38,
              marginBottom: 15
            }}>
              ✨
            </div>

            <h2>
              Ready to Shop{' '}
              <span className="home-gradient-text" style={{ display: 'inline' }}>
                Smarter?
              </span>
            </h2>

            <p>
              Explore the SmartShopAI collection and discover
              a more convenient way to shop.
            </p>

            <Link to="/products" className="home-button primary">
              Start Shopping <span>→</span>
            </Link>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="home-footer">
          <div className="home-footer-grid">

            <div>
              <Link
                to="/"
                className="home-footer-logo"
                style={{ textDecoration: 'none' }}
              >
                SMARTSHOP AI
              </Link>

              <p className="home-footer-description">
                Your AI-powered shopping destination.
                Explore products, discover categories,
                and enjoy a smarter shopping experience.
              </p>
            </div>

            <div>
              <div className="home-footer-heading">Explore</div>
              <Link to="/products" className="home-footer-link">
                All Products
              </Link>
              <Link to="/products" className="home-footer-link">
                Categories
              </Link>
              <Link to="/products" className="home-footer-link">
                Featured Products
              </Link>
            </div>

            <div>
              <div className="home-footer-heading">Account</div>
              <Link to="/login" className="home-footer-link">
                Login
              </Link>
              <Link to="/register" className="home-footer-link">
                Create Account
              </Link>
              <Link to="/cart" className="home-footer-link">
                My Cart
              </Link>
            </div>

            <div>
              <div className="home-footer-heading">Shopping</div>
              <Link to="/products" className="home-footer-link">
                Browse Products
              </Link>
              <Link to="/cart" className="home-footer-link">
                Checkout
              </Link>
              <Link to="/" className="home-footer-link">
                Home
              </Link>
            </div>

          </div>

          <div className="home-footer-bottom">
            <p>© 2026 SmartShopAI. Built with ❤️ and AI.</p>
            <p>Discover. Shop. Experience.</p>
          </div>
        </footer>

      </main>
    </>
  );
}

export default Home;
