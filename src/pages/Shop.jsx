import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { getImageUrl } from '../utils/serverConfig';

const Shop = () => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await axios.get('/products');
                setProducts(res.data);
                setFilteredProducts(res.data);
            } catch (err) {
                console.error("Error fetching products", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    useEffect(() => {
        let result = products;
        if (category !== 'All') {
            result = result.filter(p => p.category === category);
        }
        if (search) {
            result = result.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));
        }
        setFilteredProducts(result);
    }, [search, category, products]);

    const categories = ['All', ...new Set(products.map(p => p.category))].filter(Boolean);

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '2.5rem' }} className="fade-in">
                <span className="book-card-badge">Full Library</span>
                <h1 style={{ marginBottom: '1rem' }}>Explore Our <span style={{ color: 'var(--secondary)' }}>Catalog</span></h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '600px', margin: '0 auto' }}>Quality ebooks curated for your continuous growth and professional learning.</p>
            </div>

            {/* Filter Section */}
            <div className="fade-in" style={{ 
                marginBottom: '4rem', 
            }}>
                {/* Search Bar - Full Width & Modern */}
                <div style={{ position: 'relative', marginBottom: '2rem' }}>
                    <div style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    </div>
                    <input 
                        type="text" 
                        placeholder="Search for your next skill..." 
                        style={{ width: '100%', padding: '0.85rem 1rem 0.85rem 3.5rem', borderRadius: '50px', border: '1px solid var(--border)', outline: 'none', backgroundColor: 'var(--white)', fontSize: '0.95rem', boxShadow: 'var(--shadow-sm)', transition: 'all 0.3s ease' }}
                        onFocus={(e) => e.target.style.borderColor = 'var(--secondary)'}
                        onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {/* Horizontal Category Chips (Premium Amazon/Play Store style) */}
                <div className="chip-wrapper" style={{ position: 'relative' }}>
                    <div className="chip-container hide-scrollbar" id="categoryContainer" style={{ 
                        display: 'flex', 
                        gap: '0.5rem', 
                        overflowX: 'auto', 
                        padding: '0.25rem 0 1rem 0', 
                        scrollBehavior: 'smooth',
                    }}>
                        <style>{`
                            .chip-container::-webkit-scrollbar { display: none; }
                            .chip { 
                                padding: 0.7rem 1.65rem; 
                                background: white; 
                                border: 1px solid var(--border); 
                                border-radius: 50px; 
                                font-size: 0.9rem; 
                                font-weight: 700; 
                                color: var(--primary); 
                                white-space: nowrap; 
                                cursor: pointer; 
                                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                                user-select: none;
                                flex-shrink: 0;
                            }
                            .chip.active { 
                                background: var(--primary); 
                                color: white; 
                                border-color: var(--primary);
                                box-shadow: 0 4px 12px rgba(30, 46, 79, 0.25);
                                transform: translateY(-1px);
                            }
                            .chip:hover:not(.active) { 
                                background: #f8fafc; 
                                border-color: var(--secondary); 
                                color: var(--secondary);
                                transform: translateY(-1px);
                            }
                            
                            /* Gradient indicator desktop */
                            @media (min-width: 1024px) {
                                .chip-wrapper::after {
                                    content: '';
                                    position: absolute;
                                    top: 0;
                                    right: 0;
                                    width: 80px;
                                    height: calc(100% - 15px);
                                    background: linear-gradient(to right, transparent, var(--background));
                                    pointer-events: none;
                                    z-index: 2;
                                }
                            }
                        `}</style>
                        {categories.map(cat => (
                            <div 
                                key={cat} 
                                onClick={() => setCategory(cat)}
                                className={`chip ${category === cat ? 'active' : ''}`}
                            >
                                {cat}
                            </div>
                        ))}
                        
                        {/* Scalability: More genres placeholder/button */}
                        {categories.length > 8 && (
                           <div className="chip" style={{ borderStyle: 'dashed', color: 'var(--text-muted)' }}>
                                Explore More Genres +
                           </div>
                        )}
                    </div>
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '10rem 0', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ width: '40px', height: '40px', border: '3px solid var(--muted)', borderTopColor: 'var(--secondary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                    <p style={{ marginTop: '1.5rem', color: 'var(--text-muted)' }}>Loading our collection...</p>
                </div>
            ) : filteredProducts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '10rem 0', background: 'var(--white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>📚</div>
                    <h3>No Books Found Matching Your Filter</h3>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Try using different search terms or browsing through all our categories.</p>
                </div>
            ) : (
                <div className="grid fade-in">
                    {filteredProducts.map(product => (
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
            
            <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default Shop;
