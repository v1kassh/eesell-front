import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { getImageUrl } from '../utils/serverConfig';
import { AuthContext } from '../context/AuthContext';
import { trackEvent } from '../utils/tracker';
import toast from 'react-hot-toast';

const Checkout = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [product, setProduct] = useState(null);
    const [settings, setSettings] = useState({ exam_refund_percent: 50 });
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [purchaseType, setPurchaseType] = useState('subscription'); // Default to interaction plan
    const [couponCode, setCouponCode] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [discount, setDiscount] = useState(0);
    const [imgError, setImgError] = useState(false);

    // Rating Enforcement State
    const [pendingRatingOrder, setPendingRatingOrder] = useState(null);
    const [ratingScore, setRatingScore] = useState(0);

    const basePrice = purchaseType === 'pdf' ? (product?.pdfPrice || 0) : (product?.price || 0);

    const handleApplyCoupon = async () => {
        if (!couponCode) return;
        try {
            const res = await axios.post('/coupons/validate', { code: couponCode, productId: product._id });
            const coupon = res.data;
            let disc = 0;
            if (coupon.type === 'percent') {
                disc = (basePrice * coupon.value) / 100;
            } else {
                disc = coupon.value;
            }
            setAppliedCoupon(coupon);
            setDiscount(Math.min(disc, basePrice));
            toast.success("Coupon applied!");
        } catch (err) {
            toast.error(err.response?.data?.error || "Invalid coupon");
            setAppliedCoupon(null);
            setDiscount(0);
        }
    };

    const finalPrice = Math.max(0, basePrice - discount);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [productRes, refundRes] = await Promise.all([
                    axios.get(`/products/${id}`),
                    axios.get('/settings/exam_refund_percent')
                ]);
                setProduct(productRes.data);
                setSettings({
                    exam_refund_percent: refundRes.data.value || 50
                });
            } catch (err) {
                console.error("Error fetching data", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const handlePayment = async () => {
        if (!user) {
            toast.error("Please login to continue.");
            navigate(`/login?redirect=/checkout/${id}`);
            return;
        }
        setProcessing(true);
        try {
            const referralCode = sessionStorage.getItem(`ref_${id}`);
            const res = await axios.post('/orders/create-order', { 
                productId: product._id,
                purchaseType: purchaseType,
                couponCode: appliedCoupon?.code,
                referralCode: referralCode
            });
            const { orderId, amount, currency, isSimulation, razorpayKeyId } = res.data;

            if (isSimulation) {
                const verifyRes = await axios.post('/orders/verify-payment', {
                    razorpay_order_id: orderId,
                    isSimulation: true
                });
                if (verifyRes.data.orderId) {
                    navigate('/dashboard?success=true');
                    return;
                }
            }

            const options = {
                key: razorpayKeyId, 
                amount: amount,
                currency: currency,
                name: 'Eesell',
                description: `${purchaseType === 'pdf' ? 'PDF Download' : 'Interactive Subscription'} of ${product.title}`,
                order_id: orderId,
                handler: async function (response) {
                    try {
                        const verifyRes = await axios.post('/orders/verify-payment', {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature
                        });
                        if (verifyRes.data.orderId) {
                            navigate('/dashboard?success=true');
                        }
                    } catch (err) {
                        trackEvent('failedPayments', product._id);
                        toast.error("Payment verification failed!");
                    }
                },
                prefill: { name: user?.name, email: user?.email },
                theme: { color: '#1e2e4f' }
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (err) {
            if (err.response?.status === 403 && err.response?.data?.requiresRating) {
                setPendingRatingOrder(err.response.data.unratedOrder);
                toast.error("You must rate your previous purchase before buying another item.", { duration: 4000 });
                return;
            }
            trackEvent('failedPayments', product._id);
            toast.error("Payment failed: " + (err.response?.data?.message || err.response?.data?.error || err.message));
        } finally {
            setProcessing(false);
        }
    };

    const handleRatingSubmit = async () => {
        if (ratingScore < 1 || ratingScore > 5) {
            return toast.error("Please select a rating between 1 and 5.");
        }
        try {
            await axios.post(`/orders/${pendingRatingOrder._id}/rate`, { rating: ratingScore });
            toast.success("Thank you for your feedback! You can now complete your new purchase.");
            setPendingRatingOrder(null);
            setRatingScore(0);
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to submit rating.");
        }
    };

    if (loading) return <div style={{ textAlign: 'center', padding: '10rem' }}>Preparing Checkout...</div>;
    if (!product) return <div style={{ textAlign: 'center', padding: '10rem' }}>Product unavailable.</div>;

    return (
        <div className="container" style={{ padding: '2rem 1rem 6rem', maxWidth: '1050px' }}>
            <div className="checkout-grid">
                
                {/* Left Side: Product Selection */}
                <div className="selection-area">
                    <h2 className="checkout-title">Choose your <span style={{ color: 'var(--secondary)' }}>Access Plan</span></h2>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div 
                            className={`product-option-card ${purchaseType === 'subscription' ? 'active' : ''}`}
                            onClick={() => setPurchaseType('subscription')}
                            style={{ 
                                padding: '1.5rem', 
                                border: `2px solid ${purchaseType === 'subscription' ? 'var(--primary)' : 'var(--border)'}`, 
                                borderRadius: '16px', 
                                cursor: 'pointer',
                                backgroundColor: purchaseType === 'subscription' ? 'rgba(7, 31, 64, 0.02)' : 'white',
                                transition: 'all 0.2s ease',
                                position: 'relative'
                            }}
                        >
                            {purchaseType === 'subscription' && <div style={{ position: 'absolute', top: '-10px', right: '20px', backgroundColor: 'var(--secondary)', color: 'white', fontSize: '0.6rem', padding: '2px 10px', borderRadius: '100px', fontWeight: '900', letterSpacing: '1px' }}>MOST POPULAR</div>}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800' }}>Mastery Subscription</h4>
                                <span style={{ fontSize: '1.25rem', fontWeight: '900', color: 'var(--primary)' }}>₹{product.price}</span>
                            </div>
                            <ul style={{ padding: 0, margin: 0, listStyle: 'none', fontSize: '0.8rem', color: '#64748b' }}>
                                <li style={{ marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ color: '#10b981', fontWeight: 'bold' }}>✓</span> Interactive reading on portal
                                </li>
                                <li style={{ fontWeight: '700', color: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ color: '#10b981', fontWeight: 'bold' }}>✓</span> Get {settings.exam_refund_percent}% Money Back on Passing Exam
                                </li>
                            </ul>
                        </div>

                        <div 
                            className={`product-option-card ${purchaseType === 'pdf' ? 'active' : ''}`}
                            onClick={() => setPurchaseType('pdf')}
                            style={{ 
                                padding: '1.5rem', 
                                border: `2px solid ${purchaseType === 'pdf' ? 'var(--primary)' : 'var(--border)'}`, 
                                borderRadius: '16px', 
                                cursor: 'pointer',
                                backgroundColor: purchaseType === 'pdf' ? 'rgba(7, 31, 64, 0.02)' : 'white',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800' }}>Direct PDF Download</h4>
                                <span style={{ fontSize: '1.25rem', fontWeight: '900', color: 'var(--primary)' }}>₹{product.pdfPrice}</span>
                            </div>
                            <ul style={{ padding: 0, margin: 0, listStyle: 'none', fontSize: '0.8rem', color: '#64748b' }}>
                                <li style={{ marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ color: '#10b981', fontWeight: 'bold' }}>✓</span> Personal copy for offline reading
                                </li>
                                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ color: '#ef4444', fontWeight: 'bold' }}>✕</span> No Exam / No Refund available
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Right Side: Order Summary */}
                <div className="summary-area">
                    <div className="checkout-summary-card">
                        {/* Summary Header - Mobile Friendly */}
                        <div className="summary-header">
                            <div className="summary-thumb" style={{ width: '60px', height: '80px', borderRadius: '4px', overflow: 'hidden', boxShadow: 'var(--shadow-sm)', flexShrink: 0, border: '1px solid var(--border)' }}>
                                {imgError ? (
                                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', background: '#f8fafc' }}>Cover</div>
                                ) : (
                                    <img src={getImageUrl(product.coverImage)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" onError={() => setImgError(true)} />
                                )}
                            </div>
                            <div>
                                <h3 style={{ fontSize: '0.9rem', fontWeight: '800', margin: '0 0 0.2rem' }}>{product.title}</h3>
                                <div style={{ fontSize: '0.6rem', fontWeight: '900', color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{purchaseType === 'pdf' ? 'Permanent Asset' : 'Mastery Route'}</div>
                            </div>
                        </div>

                        <div className="coupon-section" style={{ marginBottom: '1.25rem' }}>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <input 
                                    type="text" 
                                    placeholder="COUPON CODE" 
                                    style={{ flex: 1, padding: '0.75rem', border: '1.5px solid var(--border)', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '600' }}
                                    value={couponCode}
                                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                />
                                <button onClick={handleApplyCoupon} style={{ padding: '0 1rem', borderRadius: '8px', border: 'none', backgroundColor: 'var(--primary)', color: 'white', cursor: 'pointer', fontWeight: '800', fontSize: '0.75rem' }}>Apply</button>
                            </div>
                        </div>

                        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                                <span style={{ color: '#64748b' }}>Item Total</span>
                                <span style={{ fontWeight: '700' }}>₹{basePrice.toFixed(2)}</span>
                            </div>
                            {discount > 0 && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#10b981', fontWeight: 'bold' }}>
                                    <span>Discount</span>
                                    <span>-₹{discount.toFixed(2)}</span>
                                </div>
                            )}
                            <div className="desktop-total" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.35rem', fontWeight: '900', marginTop: '0.5rem', color: 'var(--primary)', letterSpacing: '-1px' }}>
                                <span>Total</span>
                                <span>₹{finalPrice.toFixed(2)}</span>
                            </div>
                        </div>

                        <button 
                            disabled={processing} 
                            onClick={handlePayment} 
                            className="desktop-pay-btn"
                            style={{ 
                                width: '100%', 
                                marginTop: '1.5rem', 
                                padding: '1.15rem', 
                                backgroundColor: 'var(--primary)', 
                                color: 'white', 
                                border: 'none', 
                                borderRadius: '100px', 
                                fontWeight: '900', 
                                cursor: 'pointer', 
                                fontSize: '1rem', 
                                boxShadow: '0 10px 20px rgba(30, 46, 79, 0.2)',
                                transition: 'transform 0.2s ease'
                            }}>
                            {processing ? 'Processing...' : `Pay ₹${finalPrice.toFixed(2)} Now`}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Sticky CTA Bar */}
            <div className="mobile-checkout-sticky">
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.6rem', fontWeight: '800', color: 'var(--secondary)', textTransform: 'uppercase' }}>Total Amount</span>
                    <span style={{ fontSize: '1.3rem', fontWeight: '900', color: 'var(--primary)', lineHeight: 1 }}>₹{finalPrice.toFixed(2)}</span>
                </div>
                <button 
                    disabled={processing}
                    onClick={handlePayment}
                    className="mobile-complete-btn"
                >
                    {processing ? '...' : 'Complete Purchase'}
                </button>
            </div>

            {/* ENFORCED RATING MODAL */}
            {pendingRatingOrder && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3000, padding: '20px' }}>
                    <div style={{ backgroundColor: 'white', padding: '2.5rem', borderRadius: '24px', width: '100%', maxWidth: '450px', textAlign: 'center', boxShadow: '0 25px 50px rgba(0,0,0,0.3)' }} className="fade-in">
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⭐</div>
                        <h3 style={{ fontSize: '1.4rem', fontWeight: '900', color: 'var(--primary)', marginBottom: '0.5rem' }}>Rate Previous Purchase</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
                            Before you can buy this ebook, please let us know your experience with <br/><strong>{pendingRatingOrder?.product?.title}</strong>
                        </p>
                        
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
                            {[1,2,3,4,5].map(star => (
                                <button 
                                    key={star}
                                    onClick={() => setRatingScore(star)}
                                    style={{ 
                                        background: 'none', 
                                        border: 'none', 
                                        cursor: 'pointer', 
                                        fontSize: '2.5rem', 
                                        lineHeight: 1, 
                                        color: ratingScore >= star ? '#f59e0b' : '#e2e8f0',
                                        transition: 'transform 0.15s ease'
                                    }}
                                    onMouseOver={(e) => e.target.style.transform = 'scale(1.2)'}
                                    onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
                                >
                                    ★
                                </button>
                            ))}
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                            <button onClick={() => setPendingRatingOrder(null)} className="btn btn-outline" style={{ borderRadius: '100px', flex: 1, fontWeight: '700' }}>Cancel Buy</button>
                            <button onClick={handleRatingSubmit} disabled={!ratingScore} className="btn btn-primary" style={{ borderRadius: '100px', flex: 1, fontWeight: '800', opacity: ratingScore ? 1 : 0.5 }}>Submit Rating</button>
                        </div>
                    </div>
                </div>
            )}

             <style>{`
                .checkout-grid { display: grid; grid-template-columns: 1fr 400px; gap: 3rem; align-items: start; }
                .checkout-title { font-size: 2rem; font-weight: 900; margin-bottom: 2.5rem; letter-spacing: -1px; }
                .summary-area { position: sticky; top: 120px; }
                .checkout-summary-card { padding: 2.5rem; background: white; border-radius: 24px; border: 1px solid var(--border); box-shadow: 0 20px 40px rgba(0,0,0,0.04); }
                .summary-header { display: flex; gap: 1.25rem; margin-bottom: 1.5rem; align-items: center; }
                .mobile-checkout-sticky { display: none; }

                @media (max-width: 1024px) {
                    .checkout-grid { grid-template-columns: 1fr; gap: 2rem; }
                    .checkout-title { font-size: 1.6rem; text-align: center; margin-bottom: 2rem; }
                    .summary-area { position: relative; top: 0; }
                    .checkout-summary-card { padding: 1.25rem; margin-bottom: 2rem; }
                    .container { padding: 1.5rem 1rem 8rem !important; }
                    .desktop-pay-btn, .desktop-total { display: none !important; }
                    
                    .mobile-checkout-sticky { 
                        display: flex; 
                        position: fixed; 
                        bottom: 0; 
                        left: 0; 
                        right: 0; 
                        background: white; 
                        padding: 1rem 1.5rem; 
                        border-top: 1px solid var(--border); 
                        justify-content: space-between; 
                        align-items: center; 
                        z-index: 1000; 
                        box-shadow: 0 -10px 30px rgba(0,0,0,0.05); 
                    }
                    .mobile-complete-btn { 
                        background: var(--primary); 
                        color: white; 
                        border: none; 
                        padding: 0.9rem 1.5rem; 
                        border-radius: 100px; 
                        font-weight: 900; 
                        font-size: 0.9rem;
                        box-shadow: 0 4px 12px rgba(30, 46, 79, 0.2);
                    }
                }

                @media (max-width: 640px) {
                    .checkout-title { font-size: 1.35rem; }
                    .product-option-card { padding: 1.25rem !important; border-radius: 12px !important; }
                    .product-option-card h4 { font-size: 1rem !important; }
                }
            `}</style>
        </div>
    );
};

export default Checkout;
