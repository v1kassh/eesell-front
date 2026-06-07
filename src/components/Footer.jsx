import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer style={{
            padding: '3rem 0',
            backgroundColor: '#0a101f',
            color: 'white',
            marginTop: 'auto',
            borderTop: '1px solid rgba(255,255,255,0.05)'
        }}>
            <div className="container">
                <div className="footer-top">
                    {/* Logo */}
                    <div style={{ color: 'white', fontWeight: '900', fontSize: '1.25rem', letterSpacing: '-1.25px' }}>
                        Ee<span style={{ color: 'var(--secondary)' }}>sell</span>
                    </div>

                    {/* Navigation */}
                    <nav className="footer-nav">
                        <Link to="/shop" className="footer-link">STORE</Link>
                        <Link to="/privacy" className="footer-link">PRIVACY</Link>
                        <Link to="/terms" className="footer-link">TERMS</Link>
                        <Link to="/refund" className="footer-link">REFUNDS</Link>
                    </nav>

                    {/* Trust Indicators */}
                    <div className="trust-indicators-minimal">
                        <div className="trust-item-mini">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                            <span>SSL SECURED</span>
                        </div>
                        <div className="trust-item-mini">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M1 4h22M1 10h22M1 15h22M1 20h22"></path></svg>
                            <span>POWERED BY EESELL</span>
                        </div>
                    </div>
                </div>

                <div className="footer-copyright-minimal">
                    <div style={{ opacity: 0.3 }}>&copy; 2026 EESELL. ALL RIGHTS RESERVED.</div>
                    <div style={{ fontStyle: 'italic', opacity: 0.2, fontSize: '0.65rem' }}>Designed for Premium Digital Creators</div>
                </div>
            </div>

            <style>{`
                .footer-top {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding-bottom: 2.5rem;
                    border-bottom: 1px solid rgba(255,255,255,0.03);
                    margin-bottom: 1.5rem;
                    flex-wrap: wrap;
                    gap: 2rem;
                }
                .footer-nav {
                    display: flex;
                    gap: 2.5rem;
                    align-items: center;
                }
                .footer-link {
                    color: rgba(255,255,255,0.4);
                    text-decoration: none;
                    font-size: 0.7rem;
                    font-weight: 800;
                    letter-spacing: 1.5px;
                    transition: var(--transition);
                }
                .footer-link:hover {
                    color: var(--secondary);
                }
                .trust-indicators-minimal {
                    display: flex;
                    gap: 2rem;
                    opacity: 0.5;
                }
                .trust-item-mini {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    font-size: 0.6rem;
                    font-weight: 900;
                    letter-spacing: 0.5px;
                    color: rgba(255,255,255,0.5);
                }
                .footer-copyright-minimal {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    font-size: 0.65rem;
                    font-weight: 700;
                    letter-spacing: 0.5px;
                }

                @media (max-width: 1024px) {
                    .footer-top {
                        flex-direction: column;
                        text-align: center;
                        gap: 2.5rem;
                    }
                    .footer-nav {
                        display: grid;
                        grid-template-columns: repeat(2, 1fr);
                        gap: 1.25rem 2.5rem;
                        width: 100%;
                        max-width: 300px;
                        margin: 0 auto;
                    }
                    .footer-link {
                        padding: 0.5rem;
                    }
                    .trust-indicators-minimal {
                        justify-content: center;
                        gap: 1.5rem;
                        flex-direction: column;
                        align-items: center;
                    }
                    .footer-copyright-minimal {
                        flex-direction: column-reverse;
                        gap: 1rem;
                        text-align: center;
                        border-top: 1px solid rgba(255,255,255,0.03);
                        padding-top: 1.5rem;
                    }
                }
            `}</style>
        </footer>
    );
};

export default Footer;

