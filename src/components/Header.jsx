import React, { useContext, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Header = () => {
    const { user, logout, isAdmin } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    
    const isActive = (path) => location.pathname === path;
    
    // Prevent scroll when menu is open
    React.useEffect(() => {
        if (isMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [isMenuOpen]);

    const handleLogout = () => {
        logout();
        toast.success("Successfully logged out. Bye!");
        navigate('/');
        setIsMenuOpen(false);
    };

    return (
        <header style={{
            padding: '0.75rem 0',
            backgroundColor: 'rgba(255, 255, 255, 0.85)',
            backdropFilter: 'blur(20px) saturate(180%)',
            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
            borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
            position: 'sticky',
            top: 0,
            zIndex: isMenuOpen ? 9999 : 1000,
            transition: 'var(--transition)'
        }}>
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to="/" onClick={() => setIsMenuOpen(false)} style={{ 
                    fontSize: '1.75rem', 
                    fontWeight: '900', 
                    color: 'var(--primary)', 
                    textDecoration: 'none',
                    letterSpacing: '-1.5px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    zIndex: 1001
                }}>
                    <img src="/logo.png" alt="Logo" className="header-logo" style={{ 
                        height: '32px', 
                        width: 'auto', 
                        objectFit: 'contain',
                        filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.08))'
                    }} />
                    <span style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        lineHeight: '1',
                        paddingTop: '2px', // Visual offset for baseline alignment
                        filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.02))'
                    }}>
                        Ee<span style={{ color: 'var(--secondary)', fontWeight: '800' }}>sell</span>
                    </span>
                </Link>
                
                {/* Mobile Overlay - Viewport Backdrop */}
                {isMenuOpen && (
                    <div 
                        className="nav-overlay" 
                        onClick={() => setIsMenuOpen(false)}
                        style={{
                            position: 'fixed',
                            top: 0,
                            left: 0,
                            width: '100vw',
                            height: '100vh',
                            background: 'rgba(0, 0, 0, 0.5)',
                            backdropFilter: 'blur(8px)',
                            zIndex: 1500,
                            cursor: 'pointer'
                        }}
                    ></div>
                )}

                {/* Mobile Menu Button */}
                <button 
                    className="mobile-menu-btn" 
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    style={{ zIndex: 1001, fontSize: '1.5rem', alignItems: 'center' }}
                >
                    {isMenuOpen ? '✕' : '☰'}
                </button>

                {/* Navigation Links */}
                <nav className={`nav-menu ${isMenuOpen ? 'open' : ''}`}>
                    {/* Close Button Inside Drawer */}
                    {isMenuOpen && (
                        <button 
                            className="drawer-close" 
                            onClick={() => setIsMenuOpen(false)}
                            style={{
                                position: 'absolute',
                                top: '1.25rem',
                                right: '1.25rem',
                                background: 'var(--muted)',
                                border: 'none',
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                fontSize: '1.2rem',
                                color: 'var(--primary)',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                boxShadow: 'var(--shadow-sm)'
                            }}
                        >
                            ✕
                        </button>
                    )}

                    <Link to="/shop" onClick={() => setIsMenuOpen(false)} style={{ textDecoration: 'none', color: 'var(--text)', fontWeight: '600', fontSize: '1rem' }} className={`nav-link ${isActive('/shop') ? 'active' : ''}`}>Shop</Link>
                    
                    {(!user || user.role === 'user') && (
                        <Link to="/start-sell" onClick={() => setIsMenuOpen(false)} style={{ textDecoration: 'none', color: 'var(--primary)', fontWeight: '700', fontSize: '0.95rem' }} className={`nav-link ${isActive('/start-sell') ? 'active' : ''}`}>Start Selling</Link>
                    )}

                    {user ? (
                        <>
                            <Link to="/dashboard" onClick={() => setIsMenuOpen(false)} style={{ textDecoration: 'none', color: 'var(--text)', fontWeight: '600', fontSize: '0.95rem' }} className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}>My Library</Link>
                            {isAdmin() && <Link to="/admin" onClick={() => setIsMenuOpen(false)} style={{ textDecoration: 'none', color: isActive('/admin') ? 'var(--white)' : 'var(--secondary)', fontWeight: '700', fontSize: '0.95rem', backgroundColor: isActive('/admin') ? 'var(--secondary)' : 'rgba(47, 183, 99, 0.1)', padding: '0.5rem 1rem', borderRadius: ' var(--radius-sm)', border: isActive('/admin') ? '1px solid var(--secondary)' : '1px solid transparent' }}>Admin Portal</Link>}
                            <div className="nav-divider"></div>
                            <Link to="/profile" onClick={() => setIsMenuOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: 'var(--primary)', fontWeight: '700', padding: '0.35rem 0.75rem', backgroundColor: isActive('/profile') ? 'rgba(47, 183, 99, 0.1)' : 'rgba(30, 46, 79, 0.05)', borderRadius: '100px', border: isActive('/profile') ? '1px solid var(--secondary)' : '1px solid var(--border)', transition: 'var(--transition)' }}>
                                <div style={{ 
                                    width: '38px', 
                                    height: '38px', 
                                    backgroundColor: isActive('/profile') ? 'var(--secondary)' : 'var(--primary)', 
                                    color: 'white', 
                                    borderRadius: '50%', 
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '0.9rem',
                                    boxShadow: 'var(--shadow-sm)'
                                }}>{user?.name?.charAt(0).toUpperCase() || 'U'}</div>
                                <span className="profile-name" style={{ color: isActive('/profile') ? 'var(--secondary)' : 'inherit' }}>{user?.name || 'Profile'}</span>
                            </Link>
                             <button onClick={handleLogout} className="logout-btn" style={{ 
                                 display: 'flex', 
                                 alignItems: 'center', 
                                 gap: '6px',
                                 padding: '0.5rem 1.25rem',
                                 borderRadius: '100px',
                                 border: '1.5px solid var(--border)',
                                 backgroundColor: 'transparent',
                                 color: 'var(--text-muted)',
                                 fontSize: '0.85rem',
                                 fontWeight: '700',
                                 cursor: 'pointer',
                                 transition: 'all 0.3s ease'
                             }}>
                                 <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                                 Sign Out
                             </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" onClick={() => setIsMenuOpen(false)} style={{ textDecoration: 'none', color: 'var(--text)', fontWeight: '600', fontSize: '0.95rem' }} className={`nav-link ${isActive('/login') ? 'active' : ''}`}>Log In</Link>
                            <Link to="/register" onClick={() => setIsMenuOpen(false)} className={`btn btn-primary nav-cta ${isActive('/register') ? 'active-cta' : ''}`}>Get Started</Link>
                        </>
                    )}
                </nav>
            </div>
            
                <style>{`
                    @media (min-width: 768px) {
                        .header-logo { height: 42px !important; }
                    }
                    .nav-link:hover { color: var(--secondary) !important; transform: translateY(-1px); }
                .nav-link { position: relative; padding: 0.5rem 0; }
                .nav-link::after {
                    content: '';
                    position: absolute;
                    width: 0;
                    height: 2px;
                    bottom: -4px;
                    left: 0;
                    background-color: var(--secondary);
                    transition: var(--transition);
                }
                .nav-link:hover::after, .nav-link.active::after { width: 100%; }
                .nav-link.active { color: var(--secondary) !important; font-weight: 800 !important; }

                .nav-menu {
                    display: flex;
                    gap: 2.5rem;
                    align-items: center;
                }
                .drawer-close { display: none; }

                .logout-btn:hover {
                    border-color: #ef4444 !important;
                    color: #ef4444 !important;
                    background: rgba(239, 68, 68, 0.05) !important;
                }

                @media (max-width: 1024px) {
                    .nav-menu {
                        position: fixed;
                        top: 0;
                        right: 0;
                        width: 85%;
                        max-width: 300px;
                        height: 100vh;
                        background: white;
                        flex-direction: column;
                        padding: 6rem 1.5rem 2rem;
                        box-shadow: -10px 0 30px rgba(0,0,0,0.15);
                        transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                        transform: translateX(105%);
                        visibility: hidden;
                        align-items: stretch;
                        gap: 1.25rem;
                        z-index: 2000;
                    }
                    .nav-link { 
                        width: 100%; 
                        padding: 0.8rem 1rem !important;
                        display: block;
                        border-bottom: 1px solid rgba(0,0,0,0.03);
                    }
                    .nav-link::after { display: none; }
                    .drawer-close { display: flex !important; }
                    .nav-menu.open {
                        transform: translateX(0);
                        visibility: visible;
                    }
                    .nav-divider { display: none; }
                    .nav-cta { width: 100%; }
                    .logout-btn { width: 100% !important; justify-content: center; margin-top: 1rem; }
                }

                .nav-divider {
                    height: 24px;
                    width: 1px;
                    background-color: var(--border);
                }

                .nav-overlay {
                    position: fixed;
                    top: 0;
                    right: 0;
                    bottom: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.5);
                    backdrop-filter: blur(6px);
                    z-index: 1500;
                    cursor: pointer;
                    animation: fadeIn 0.3s ease-out;
                }

                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
            `}</style>
        </header>
    );
};

export default Header;
