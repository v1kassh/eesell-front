import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { getImageUrl } from '../utils/serverConfig';

const Home = () => {
    const { user } = useContext(AuthContext);
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showPopup, setShowPopup] = useState(false);

    useEffect(() => {
        const hasSeen = localStorage.getItem('hasSeenSellPopup');
        if (!hasSeen) {
            const timer = setTimeout(() => setShowPopup(true), 2000);
            return () => clearTimeout(timer);
        }
    }, []);

    const closePopup = () => {
        localStorage.setItem('hasSeenSellPopup', 'true');
        setShowPopup(false);
    };

    useEffect(() => {
        const fetchFeatured = async () => {
            try {
                const res = await axios.get('/products/featured');
                setFeaturedProducts(res.data);
            } catch (err) {
                console.error("Error fetching featured products", err);
            } finally {
                setLoading(false);
            }
        };
        fetchFeatured();
    }, []);

    return (
        <div className="fade-in">
            {/* Seller Onboarding Popup */}
            {showPopup && (
                <div style={{ position: 'fixed', bottom: '30px', right: '30px', zIndex: 9999, animation: 'slideIn 0.5s cubic-bezier(0.4, 0, 0.2, 1)' }}>
                    <div style={{ width: '320px', backgroundColor: 'var(--white)', padding: '1.75rem', borderRadius: '16px', boxShadow: '0 20px 50px rgba(0,0,0,0.15)', border: '1px solid var(--border)', position: 'relative' }}>
                        <button onClick={closePopup} style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray)' }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </button>
                        <span style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--primary)', letterSpacing: '1px', textTransform: 'uppercase' }}>Limited Opportunity</span>
                        <h3 style={{ fontSize: '1.4rem', margin: '0.75rem 0' }}>Earn for free.</h3>
                        <p style={{ color: 'var(--gray)', fontSize: '0.9rem', lineHeight: '1.5', marginBottom: '1.5rem' }}>List your ebooks or courses and start earning from home today. Zero upfront fees.</p>
                        <Link to="/start-sell" onClick={closePopup} className="btn btn-primary" style={{ width: '100%', borderRadius: '100px', padding: '0.75rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', textDecoration: 'none' }}>
                            Start Selling Now
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                        </Link>
                    </div>
                    <style>{`
                        @keyframes slideIn {
                            from { transform: translateY(100px) scale(0.9); opacity: 0; }
                            to { transform: translateY(0) scale(1); opacity: 1; }
                        }
                    `}</style>
                </div>
            )}

            {/* Hero Section */}
            <section className="hero section-padding" style={{ textAlign: 'center', background: 'radial-gradient(circle at center, #ffffff 0%, #f1f4f9 100%)' }}>
                <div className="container">
                    <span className="book-card-badge badge-fluid">Premium Ebook Store</span>
                    <h1 style={{ marginBottom: '1.5rem' }}>
                        Elevate Your Skills with <br/> 
                        <span style={{ 
                            background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent'
                        }}>eesell</span>
                    </h1>
                    <p style={{ fontSize: '1rem', color: 'var(--text-muted)', maxWidth: '700px', margin: '0 auto 2rem', lineHeight: '1.4' }}>
                        Join thousands mastering skills with our professional digital assets library.
                    </p>
                    <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <Link to="/shop" className="btn btn-primary" style={{ padding: '0.85rem 1.5rem', minWidth: '160px' }}>Start Exploring</Link>
                        {!user && <Link to="/register" className="btn btn-outline" style={{ padding: '0.85rem 1.5rem', minWidth: '160px' }}>Join Now</Link>}
                    </div>
                </div>
            </section>

            {/* Featured Section */}
            <section style={{ padding: '3rem 0', backgroundColor: 'var(--white)' }}>
                <div className="container">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div>
                            <div className="book-card-badge" style={{ marginBottom: '0.5rem' }}>Best Sellers</div>
                            <h2 style={{ marginBottom: '0.25rem' }}>Featured Ebooks</h2>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Handpicked masterclasses.</p>
                        </div>
                        <Link to="/shop" style={{ color: 'var(--primary)', fontWeight: '700', textDecoration: 'none', borderBottom: '2px solid var(--secondary)', paddingBottom: '2px', fontSize: '0.85rem' }}>View All</Link>
                    </div>

                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '5rem', fontSize: '1.2rem', color: 'var(--text-muted)' }}>Curating the best library for you...</div>
                    ) : (
                        <div className="grid">
                            {featuredProducts.map(product => (
                                <Link to={`/product/${product._id}`} key={product._id} className="book-card">
                                    <div className="book-card-image-wrapper">
                                        <img 
                                            src={getImageUrl(product.coverImage)} 
                                            alt={product.title} 
                                            className="book-card-image"
                                            onError={(e) => { e.target.style.opacity = 0; }}
                                        />
                                    </div>
                                    <div className="book-card-content">
                                        <span className="book-card-badge">{product.category}</span>
                                        <h3 className="book-card-title" style={{ marginBottom: product.ratingCount > 0 ? '0.25rem' : 'auto' }}>{product.title}</h3>
                                        {product.ratingCount > 0 && (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: '#f59e0b', fontWeight: 'bold', marginBottom: '0.75rem' }}>
                                                ⭐ {product.averageRating} <span style={{ color: 'var(--text-muted)', fontWeight: 'normal', fontSize: '0.75rem' }}>({product.ratingCount})</span>
                                            </div>
                                        )}
                                        <div className="book-card-footer">
                                            <div className="book-card-price-container">
                                                <div className="book-card-price">₹{product.price}</div>
                                                {product.originalPrice && (
                                                    <div className="book-card-original-price">₹{product.originalPrice}</div>
                                                )}
                                            </div>
                                            <div className="btn btn-primary" style={{ padding: '0.6rem 1.25rem', borderRadius: '4px', fontSize: '0.85rem' }}>Buy Now</div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Trust Section - Responsive Enhancement */}
            <section style={{ backgroundColor: '#fcfdfe', borderTop: '1px solid var(--border)' }} className="section-padding">
                <div className="container">
                    <div className="features-grid">
                        <div className="feature-item">
                            <div className="feature-icon-box">
                                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                            </div>
                            <h3 style={{ marginBottom: '1rem', fontSize: '1.15rem', fontWeight: '800' }}>Instant Access</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6' }}>Streamlined automated delivery. Get your assets the millisecond your transaction completes.</p>
                        </div>
                        <div className="feature-item">
                            <div className="feature-icon-box">
                                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                            </div>
                            <h3 style={{ marginBottom: '1rem', fontSize: '1.15rem', fontWeight: '800' }}>Secure Checkout</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6' }}>Bank-grade encryption by Razorpay. Your payment information never touches our servers.</p>
                        </div>
                        <div className="feature-item">
                            <div className="feature-icon-box">
                                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                            </div>
                            <h3 style={{ marginBottom: '1rem', fontSize: '1.15rem', fontWeight: '800' }}>Smart Invoices</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6' }}>GST-compliant digital invoices automatically generated and emailed for every purchase.</p>
                        </div>
                    </div>
                </div>

                <style>{`
                    .features-grid {
                        display: grid;
                        grid-template-columns: repeat(3, 1fr);
                        gap: 2.5rem;
                    }
                    .feature-item {
                        padding: 2.5rem 1.5rem;
                        text-align: center;
                        background: white;
                        border-radius: var(--radius-lg);
                        border: 1px solid var(--border);
                        transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                    }
                    .feature-item:hover {
                        transform: translateY(-10px);
                        box-shadow: 0 20px 40px rgba(0,0,0,0.06);
                        border-color: var(--secondary);
                    }
                    .feature-icon-box {
                        width: 64px;
                        height: 64px;
                        background-color: var(--secondary-soft);
                        color: var(--secondary);
                        border-radius: 18px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        margin: 0 auto 1.75rem;
                        transition: all 0.4s ease;
                        box-shadow: 0 8px 16px rgba(47, 183, 99, 0.1);
                    }
                    .feature-item:hover .feature-icon-box {
                        background-color: var(--secondary);
                        color: white;
                        transform: scale(1.1) rotate(5deg);
                        box-shadow: 0 12px 24px rgba(47, 183, 99, 0.2);
                    }

                    @media (max-width: 1024px) {
                        .features-grid {
                            grid-template-columns: repeat(2, 1fr);
                            gap: 2rem;
                        }
                    }
                    @media (max-width: 768px) {
                        .features-grid {
                            grid-template-columns: 1fr;
                            gap: 1.5rem;
                        }
                        .feature-item {
                            padding: 2rem 1.25rem;
                        }
                    }
                `}</style>
            </section>
        </div>
    );
};

export default Home;
