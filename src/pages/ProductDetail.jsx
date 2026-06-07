import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { trackEvent } from '../utils/tracker';
import { getImageUrl } from '../utils/serverConfig';

const ProductDetail = () => {
    const { id } = useParams();
    const location = useLocation();
    const { user } = useContext(AuthContext);
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [imgError, setImgError] = useState(false);

    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const ref = queryParams.get('ref');
        if (ref) {
            sessionStorage.setItem(`ref_${id}`, ref);
        }
    }, [location, id]);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await axios.get(`/products/${id}`);
                setProduct(res.data);
            } catch (err) {
                console.error("Error fetching product", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    if (loading) return (
        <div style={{ textAlign: 'center', padding: '10rem 0' }} className="fade-in">
            <div style={{ width: '40px', height: '40px', border: '3px solid var(--muted)', borderTopColor: 'var(--secondary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 2rem' }}></div>
            <p style={{ color: 'var(--text-muted)' }}>Fetching premium content details...</p>
        </div>
    );
    if (!product) return <div style={{ textAlign: 'center', padding: '10rem 0' }} className="fade-in"><h3>Product not found.</h3><Link to="/shop" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Back to Shop</Link></div>;

    return (
        <div className="product-page-container fade-in">
            {/* Top Navigation Bar */}
            <div style={{ position: 'sticky', top: 0, zIndex: 900, backgroundColor: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', borderBottom: '1px solid var(--border)', padding: '0.75rem 1.25rem' }}>
                <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Link to="/shop" style={{ color: 'var(--primary)', fontWeight: 'bold', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                        Back to Store
                    </Link>
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: '800', letterSpacing: '1px' }}>ITEM_ID: {product._id.slice(-6).toUpperCase()}</div>
                </div>
            </div>

            <div className="container" style={{ padding: '2rem 1.25rem 6rem' }}>
                <div className="product-layout-main">
                    {/* Visual Media Showcase */}
                    <div className="product-media-section">
                        <div className="product-image-wrapper">
                            {imgError ? (
                                <div style={{ width: '100%', aspectRatio: '3/4.5', backgroundColor: '#ffffff', border: '1px dashed var(--border)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontWeight: 'bold', fontSize: '0.9rem' }}>
                                    Cover page
                                </div>
                            ) : (
                                <img 
                                    src={getImageUrl(product.coverImage)} 
                                    alt={product.title} 
                                    className="main-product-image"
                                    onError={() => setImgError(true)}
                                />
                            )}
                        </div>
                    </div>

                    {/* Info Section */}
                    <div className="product-info-section">
                        <div className="product-meta-header" style={{ marginBottom: '1.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                                <span className="category-tag" style={{ margin: 0 }}>{product.category}</span>
                                {product.trustScore >= 7 && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', backgroundColor: '#ecfdf5', color: '#059669', fontSize: '0.6rem', fontWeight: '900', padding: '0.2rem 0.6rem', borderRadius: '100px', border: '1px solid #bbf7d0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                        Verified
                                    </div>
                                )}
                            </div>
                            <h1 className="main-item-title" style={{ marginBottom: product.ratingCount > 0 ? '0.5rem' : '0' }}>{product.title}</h1>
                            {product.ratingCount > 0 && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.5rem', fontSize: '1rem', color: '#f59e0b', fontWeight: '900' }}>
                                    {[...Array(5)].map((_, i) => (
                                        <span key={i} style={{ color: i < Math.round(product.averageRating) ? '#f59e0b' : '#e2e8f0' }}>★</span>
                                    ))}
                                    <span style={{ color: 'var(--primary)', marginLeft: '0.5rem' }}>{product.averageRating}</span> 
                                    <span style={{ color: '#64748b', fontWeight: '600', fontSize: '0.85rem', marginLeft: '0.25rem' }}>({product.ratingCount} reviews)</span>
                                </div>
                            )}
                        </div>

                        {/* Author Authority Block */}
                        <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '12px', borderLeft: '4px solid var(--secondary)' }}>
                            <div style={{ fontSize: '0.6rem', fontWeight: '900', color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.25rem' }}>Expert Author</div>
                            <div style={{ fontSize: '1rem', fontWeight: '900', color: 'var(--primary)' }}>{product.author || "Certified Expert"}</div>
                            <p style={{ margin: '0.25rem 0 0', fontSize: '0.75rem', color: '#64748b' }}>{product.authorEligibility}</p>
                        </div>

                        {/* Pricing Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '2rem' }}>
                            <div style={{ padding: '0.75rem', border: '1.5px solid #e2e8f0', borderRadius: '12px', backgroundColor: 'white' }}>
                                <div style={{ fontSize: '0.6rem', fontWeight: '900', color: '#64748b', textTransform: 'uppercase' }}>Basic Access</div>
                                <div style={{ fontSize: '1.25rem', fontWeight: '900', color: 'var(--primary)' }}>₹{product.price}</div>
                            </div>
                            <div style={{ padding: '0.75rem', border: '1.5px solid #e2e8f0', borderRadius: '12px', backgroundColor: '#f0fdf4' }}>
                                <div style={{ fontSize: '0.6rem', fontWeight: '900', color: '#059669', textTransform: 'uppercase' }}>PDF Unlock</div>
                                <div style={{ fontSize: '1.25rem', fontWeight: '900', color: '#047857' }}>₹{product.pdfPrice || Math.round(product.price * 1.2)}</div>
                            </div>
                        </div>

                        {/* Exclusive Benefits */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '2rem' }}>
                             <div style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '10px' }}>
                                <div style={{ fontSize: '0.65rem', fontWeight: '900', color: 'var(--primary)' }}>SECURE DOCS</div>
                                <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Bank-grade encryption</div>
                             </div>
                             <div style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '10px' }}>
                                <div style={{ fontSize: '0.65rem', fontWeight: '900', color: 'var(--primary)' }}>REFUND READY</div>
                                <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Pass exam, get reward</div>
                             </div>
                        </div>

                        {/* Desktop CTA */}
                        <div className="desktop-cta-box">
                             <button 
                                onClick={() => {
                                    trackEvent('buyClicks', product._id);
                                    window.location.href = user ? `/checkout/${product._id}` : `/login?redirect=/checkout/${product._id}`;
                                }}
                                className="btn btn-primary"
                                style={{ width: '100%', padding: '1rem', borderRadius: '100px', fontWeight: '900' }}
                            >
                                {user ? 'Proceed to pay' : 'Sign In to Buy'}
                            </button>
                        </div>

                        {/* Description */}
                        <div className="description-section">
                            <h3 className="section-title">Overview</h3>
                            <div className="description-content">
                                {product.description}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Sticky Bar */}
            <div className="mobile-sticky-action">
                <div>
                    <span className="sticky-price">₹{product.price}</span>
                    <span className="sticky-meta">SECURE ACCESS</span>
                </div>
                <button 
                    onClick={() => {
                        trackEvent('buyClicks', product._id);
                        window.location.href = user ? `/checkout/${product._id}` : `/login?redirect=/checkout/${product._id}`;
                    }}
                    className="sticky-buy-btn"
                >
                    {user ? 'Get Access' : 'Sign In'}
                </button>
            </div>

            <style>{`
                .product-page-container { background-color: #ffffff; min-height: 100vh; }
                .product-layout-main { display: grid; grid-template-columns: 350px 1fr; gap: 4rem; align-items: start; }
                .product-image-wrapper { position: sticky; top: 6rem; background: white; border: 1px solid var(--border); border-radius: 12px; padding: 1rem; box-shadow: var(--shadow-sm); }
                .main-product-image { width: 100%; height: auto; border-radius: 6px; display: block; }
                .main-item-title { font-size: 2.25rem; font-weight: 900; color: var(--primary); letter-spacing: -1.5px; line-height: 1.1; }
                .section-title { font-size: 0.85rem; font-weight: 800; color: var(--primary); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 1rem; padding-bottom: 0.5rem; border-bottom: 1px solid var(--border); display: block; }
                .description-content { line-height: 1.7; color: var(--text); font-size: 0.95rem; white-space: pre-wrap; }
                
                .mobile-sticky-action { display: none; position: fixed; bottom: 0; left: 0; right: 0; background: white; padding: 1rem 1.5rem; border-top: 1px solid var(--border); justify-content: space-between; align-items: center; z-index: 1000; box-shadow: 0 -10px 30px rgba(0,0,0,0.05); }
                .sticky-price { font-size: 1.5rem; font-weight: 900; color: var(--primary); display: block; line-height: 1; }
                .sticky-meta { font-size: 0.6rem; color: var(--secondary); font-weight: 800; }
                .sticky-buy-btn { background: var(--primary); color: white; border: none; padding: 0.8rem 1.75rem; border-radius: 100px; font-weight: 800; font-size: 0.9rem; }

                @media (max-width: 1024px) {
                    .product-layout-main { grid-template-columns: 1fr; gap: 2rem; }
                    .product-image-wrapper { position: relative; top: 0; maxWidth: 320px; margin: 0 auto; }
                    .desktop-cta-box { display: none; }
                    .mobile-sticky-action { display: flex; }
                    .main-item-title { font-size: 1.75rem; text-align: center; }
                    .product-meta-header { text-align: center; }
                    .product-meta-header > div { justify-content: center; }
                }
            `}</style>
        </div>
    );
};

export default ProductDetail;
