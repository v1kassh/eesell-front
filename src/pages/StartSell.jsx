import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const StartSell = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    
    // Admin Managed Content
    const [pageContent, setPageContent] = useState({
        title: 'Earn for free by sharing your knowledge.',
        subtitle: 'Join 1000+ authors selling their ebooks and courses on Eesell. We handle payments, security, and distribution while you focus on creating.',
        learnMore: `
            <div style="max-width: 800px; margin: 0 auto;">
                <div style="margin-bottom: 3rem;">
                    <h3 style="font-size: 1.5rem; color: #1e293b; margin-bottom: 1rem;">1. Simple 3-Step Creator Journey</h3>
                    <p style="color: #64748b;">Getting started is easy and transparent. First, submit your basic details and complete a one-time KYC verification. Once approved, upload your premium PDF or EPUB assets. Finally, share your unique product links and start earning from total sales.</p>
                </div>
                <div style="margin-bottom: 3rem;">
                    <h3 style="font-size: 1.5rem; color: #1e293b; margin-bottom: 1rem;">2. Global Payments & Security</h3>
                    <p style="color: #64748b;">We use industry-standard encryption for all transactions. Our global payment gateway supports credit cards, UPI, and digital wallets. Your earnings are calculated automatically and are ready to withdraw after a short verification cycle.</p>
                </div>
                <div style="margin-bottom: 3rem;">
                    <h3 style="font-size: 1.5rem; color: #1e293b; margin-bottom: 1rem;">3. Content Protection (DRM)</h3>
                    <p style="color: #64748b;">Your intellectual property is safe with us. We use secure servers to deliver your content directly to the buyer's dashboard after purchase, preventing unauthorized sharing and ensuring you receive your fair commission.</p>
                </div>
            </div>
        `
    });

    useEffect(() => {
        const fetchContent = async () => {
            try {
                const [titleRes, subRes, learnRes] = await Promise.all([
                    axios.get('/settings/start_sell_title'),
                    axios.get('/settings/start_sell_subtitle'),
                    axios.get('/settings/start_sell_learn_more')
                ]);
                setPageContent({
                    title: titleRes.data.value || 'Earn for free by sharing your knowledge.',
                    subtitle: subRes.data.value || 'Join 1000+ authors selling their ebooks and courses on Eesell.',
                    learnMore: learnRes.data.value || pageContent.learnMore
                });
            } catch (err) {
                console.error("Failed to fetch page content", err);
            }
        };
        fetchContent();
    }, []);

    const handleStartClick = () => {
        if (!user) {
            navigate('/login?redirect=/kyc-verification');
        } else if (user.role === 'seller') {
            navigate('/seller/dashboard');
        } else {
            navigate('/kyc-verification');
        }
    };

    const scrollToLearnMore = () => {
        document.getElementById('learn-more-section')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="container" style={{ padding: '3rem 15px', minHeight: '80vh' }}>
            <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
                <span style={{ 
                    color: 'var(--primary)', 
                    fontWeight: '800', 
                    textTransform: 'uppercase', 
                    letterSpacing: '2px', 
                    fontSize: '0.8rem',
                    backgroundColor: 'rgba(79, 70, 229, 0.1)',
                    padding: '0.6rem 1.2rem',
                    borderRadius: '100px'
                }}>
                    Become a Creator
                </span>
                
                <h1 style={{ fontSize: 'clamp(2rem, 8vw, 4rem)', marginBottom: '1.5rem', marginTop: '1.5rem', lineHeight: '1.1', fontWeight: '900' }}>
                    {pageContent.title}
                </h1>
                
                <p style={{ fontSize: 'clamp(1rem, 3vw, 1.25rem)', color: 'var(--gray)', marginBottom: '2.5rem', maxWidth: '700px', margin: '0 auto 2.5rem', lineHeight: '1.5' }}>
                    {pageContent.subtitle}
                </p>

                <div className="flex-mobile-stack" style={{ display: 'flex', gap: '1.25rem', justifyContent: 'center', marginBottom: '4rem' }}>
                    <button 
                        onClick={handleStartClick}
                        className="btn btn-primary" 
                        style={{ padding: '0.85rem 2.5rem', fontSize: '1.05rem', minWidth: '220px', borderRadius: '100px', fontWeight: 'bold', boxShadow: '0 10px 15px -3px rgba(79, 70, 229, 0.3)' }}
                    >
                        Start Selling Now
                    </button>
                    <button 
                        onClick={scrollToLearnMore}
                        className="btn btn-glass" 
                        style={{ padding: '0.85rem 2.5rem', fontSize: '1.05rem', minWidth: '220px', borderRadius: '100px', fontWeight: 'bold', cursor: 'pointer' }}
                    >
                        Learn More
                    </button>
                </div>

                {/* Fixed Features Section */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', marginBottom: '4rem' }}>
                    <div className="card" style={{ padding: '2.5rem', textAlign: 'left', border: '1px solid var(--border)', borderRadius: '20px' }}>
                        <div style={{ width: '50px', height: '50px', backgroundColor: 'var(--secondary-soft)', color: 'var(--secondary)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
                        </div>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', fontWeight: '800' }}>0% Upfront Fees</h3>
                        <p style={{ color: 'var(--gray)', fontSize: '1rem', lineHeight: '1.5' }}>No listing fees. No monthly subscriptions. No hidden charges. We only win when you sell.</p>
                    </div>
                    <div className="card" style={{ padding: '2.5rem', textAlign: 'left', border: '1px solid var(--border)', borderRadius: '20px' }}>
                        <div style={{ width: '50px', height: '50px', backgroundColor: '#f1f5f9', color: '#64748b', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
                        </div>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', fontWeight: '800' }}>Global Reach</h3>
                        <p style={{ color: 'var(--gray)', fontSize: '1rem', lineHeight: '1.5' }}>Sell to customers globally with built-in multicurrency support and high-speed DRM protected delivery.</p>
                    </div>
                    <div className="card" style={{ padding: '2.5rem', textAlign: 'left', border: '1px solid var(--border)', borderRadius: '20px' }}>
                        <div style={{ width: '50px', height: '50px', backgroundColor: '#ecfdf5', color: '#10b981', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                        </div>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', fontWeight: '800' }}>Secure Infrastructure</h3>
                        <p style={{ color: 'var(--gray)', fontSize: '1rem', lineHeight: '1.5' }}>Your content is encrypted and delivered securely. Receive payouts directly to your bank account.</p>
                    </div>
                </div>

                {/* DYNAMIC LEARN MORE SECTION */}
                {pageContent.learnMore && (
                    <div id="learn-more-section" style={{ textAlign: 'left', backgroundColor: 'var(--white)', padding: '2.5rem 1.5rem', borderRadius: '24px', border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }}>
                        <h2 style={{ fontSize: 'clamp(1.5rem, 6vw, 2rem)', marginBottom: '2rem', fontWeight: '900', textAlign: 'center' }}>Knowledge <span style={{ color: 'var(--secondary)' }}>Base</span></h2>
                        <div 
                            className="mobile-content-fix"
                            style={{ fontSize: '0.95rem', lineHeight: '1.6', color: 'var(--text)', whiteSpace: 'pre-wrap' }}
                            dangerouslySetInnerHTML={{ __html: pageContent.learnMore }} 
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default StartSell;
