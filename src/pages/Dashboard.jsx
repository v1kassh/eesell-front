import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useLocation, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getImageUrl, getServerBaseUrl } from '../utils/serverConfig';

const MasteryCountdown = ({ createdAt, waitDays }) => {
    const [timeLeft, setTimeLeft] = useState(null);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            const purchaseDate = new Date(createdAt);
            const unlockDate = new Date(purchaseDate.getTime() + waitDays * 24 * 60 * 60 * 1000);
            const now = new Date();
            const diff = unlockDate - now;

            if (diff <= 0) {
                setTimeLeft(null);
                setProgress(100);
                clearInterval(interval);
                return;
            }

            const totalDuration = waitDays * 24 * 60 * 60 * 1000;
            const elapsed = totalDuration - diff;
            setProgress((elapsed / totalDuration) * 100);

            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);

            setTimeLeft({ days, hours, minutes, seconds });
        }, 1000);

        return () => clearInterval(interval);
    }, [createdAt, waitDays]);

    if (!timeLeft) return null;

    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', width: '220px' }}>
            <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.6rem', fontWeight: '900', color: '#64748b', textTransform: 'uppercase' }}>Locked for Study</span>
                    <span style={{ fontSize: '0.6rem', fontWeight: '900', color: 'var(--secondary)' }}>{Math.round(progress)}%</span>
                </div>
                <div style={{ height: '4px', backgroundColor: '#e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{ width: `${progress}%`, height: '100%', backgroundColor: 'var(--secondary)', transition: 'width 1s linear', boxShadow: '0 0 10px rgba(79, 70, 229, 0.3)' }}></div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem', alignItems: 'baseline' }}>
                    {timeLeft.days > 0 && <span><b style={{ color: 'var(--primary)' }}>{timeLeft.days}</b><small style={{ fontSize: '0.6rem', color: '#64748b', marginLeft: '2px' }}>D</small></span>}
                    <span><b style={{ color: 'var(--primary)' }}>{timeLeft.hours.toString().padStart(2, '0')}</b><small style={{ fontSize: '0.6rem', color: '#64748b', marginLeft: '2px' }}>H</small></span>
                    <span><b style={{ color: 'var(--primary)' }}>{timeLeft.minutes.toString().padStart(2, '0')}</b><small style={{ fontSize: '0.6rem', color: '#64748b', marginLeft: '2px' }}>M</small></span>
                    <span style={{ opacity: 0.6 }}><b style={{ color: 'var(--primary)' }}>{timeLeft.seconds.toString().padStart(2, '0')}</b><small style={{ fontSize: '0.6rem', color: '#64748b', marginLeft: '2px' }}>S</small></span>
                </div>
            </div>
            <div className="pulse-circle" style={{ width: '30px', height: '30px', borderRadius: '50%', border: '2px solid var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>
                📖
            </div>
        </div>
    );
};

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [orders, setOrders] = useState([]);
    const [waitDays, setWaitDays] = useState(7);
    const [loading, setLoading] = useState(true);
    const location = useLocation();
    const success = new URLSearchParams(location.search).get('success');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [ordersRes, waitDaysRes] = await Promise.all([
                    axios.get('/orders/my-orders'),
                    axios.get('/settings/exam_wait_days')
                ]);
                setOrders(ordersRes.data);
                setWaitDays(parseInt(waitDaysRes.data.value) || 7);
            } catch (err) {
                console.error("Error fetching library", err);
                toast.error("Failed to load your library.");
            } finally {
                setLoading(false);
            }
        };
        if (user) fetchData();
    }, [user]);

    const handleDownload = async (orderId, title) => {
        try {
            const baseUrl = getServerBaseUrl();
            const res = await axios({
                url: `${baseUrl}/api/orders/download/${orderId}`,
                method: 'GET',
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${title}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            toast.success(`Started downloading ${title}`);
        } catch (err) {
            console.error("Download failed", err);
            toast.error("Error downloading ebook or unauthorized access.");
        }
    };

    const handleViewInvoice = (invoicePath) => {
        if (!invoicePath) return toast.error("Invoice not available.");
        // Append a timestamp to bypass browser cache (important after upgrades)
        const url = `${getImageUrl(invoicePath)}?t=${new Date().getTime()}`;
        window.open(url, '_blank');
    };


    return (
        <div className="container" style={{ padding: '2rem 15px', maxWidth: '1000px' }}>
            {success && (
                <div style={{ backgroundColor: 'var(--secondary)', color: 'white', padding: '1.25rem', borderRadius: '12px', marginBottom: '2.5rem', textAlign: 'center', fontWeight: '500' }}>
                    Payment Successful. Your ebook is now available in your personal library.
                </div>
            )}

            <div style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem' }} className="flex-mobile-wrap">
                <div>
                    <h1 style={{ fontSize: 'clamp(1.75rem, 5vw, 2.5rem)', fontWeight: '900', letterSpacing: '-1px' }}>Personal <span style={{ color: 'var(--secondary)' }}>Library</span></h1>
                    <p style={{ color: 'var(--gray)', fontSize: '0.9rem', marginTop: '0.25rem' }}>Your premium assets and mastery rewards.</p>
                </div>
                <div style={{ textAlign: 'left' }} className="mobile-hide-text-right">
                    <div style={{ fontSize: '0.65rem', fontWeight: '900', color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Policy</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--gray)' }}>{waitDays} day study mandatory</div>
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '6rem 0', color: 'var(--gray)' }}>Synchronizing your assets...</div>
            ) : orders.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '6rem 0', backgroundColor: '#fcfcfc', borderRadius: '16px', border: '1px solid var(--border)' }}>
                    <h3 style={{ marginBottom: '0.5rem' }}>Your Library is Empty</h3>
                    <p style={{ color: 'var(--gray)', marginBottom: '2.5rem' }}>You haven't acquired any premium ebooks yet.</p>
                    <Link to="/shop" className="btn btn-primary" style={{ padding: '0.75rem 2.5rem' }}>Go to Ebook Shop</Link>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {orders.map(order => {
                        const isPdfPlan = order.purchaseType === 'pdf';
                        
                        return (
                            <div key={order._id} style={{ display: 'flex', flexDirection: 'column', backgroundColor: 'white', borderRadius: '24px', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                                <div className="dashboard-card-row" style={{ display: 'flex', padding: '2rem', alignItems: 'center', gap: '2.5rem' }}>
                                    <img 
                                        src={getImageUrl(order.product?.coverImage)} 
                                        style={{ width: '100px', height: '140px', objectFit: 'cover', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }} 
                                        alt={order.product?.title}
                                    />
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.6rem' }}>
                                            <span style={{ fontSize: '0.6rem', backgroundColor: isPdfPlan ? '#f0f9ff' : '#f0fdf4', color: isPdfPlan ? '#0284c7' : '#166534', padding: '0.25rem 0.75rem', borderRadius: '100px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                {isPdfPlan ? 'Direct PDF Access' : 'Interactive Subscription'}
                                            </span>
                                            <span style={{ fontSize: '0.7rem', color: 'var(--gray)', fontWeight: 'bold' }}>ORD: {order._id.slice(-8).toUpperCase()}</span>
                                        </div>
                                        <h3 style={{ margin: 0, fontSize: '1.6rem', fontWeight: '900', color: 'var(--primary)', letterSpacing: '-0.5px' }}>{order.product?.title || 'Premium Ebook'}</h3>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginTop: '0.75rem' }}>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>
                                                Purchased: <span style={{ color: 'var(--text)', fontWeight: '700' }}>{new Date(order.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <div style={{ width: '4px', height: '4px', backgroundColor: '#e2e8f0', borderRadius: '50%' }}></div>
                                            <button 
                                                onClick={() => handleViewInvoice(order.invoicePath)} 
                                                style={{ padding: 0, border: 'none', background: 'none', fontSize: '0.8rem', color: 'var(--secondary)', fontWeight: 'bold', textDecoration: 'none', cursor: 'pointer' }}
                                            >
                                                View Invoice &rarr;
                                            </button>
                                        </div>
                                    </div>

                                    <div className="min-width-180" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: '180px' }}>
                                        <Link to={`/reader/${order._id}`} className="btn btn-primary" style={{ textAlign: 'center', textDecoration: 'none', padding: '0.85rem', fontSize: '0.9rem', fontWeight: '900', borderRadius: '12px' }}>Read Everywhere</Link>
                                        
                                        {isPdfPlan && (
                                            <button onClick={() => handleDownload(order._id, order.product?.title)} className="btn btn-outline" style={{ padding: '0.85rem', fontSize: '0.9rem', fontWeight: 'bold', borderRadius: '12px' }}>Download File</button>
                                        )}
                                    </div>
                                </div>

                                {/* Examination / Refund Status Bar */}
                                {!isPdfPlan && (
                                    <div style={{ borderTop: '1px solid #f1f5f9', padding: '1.25rem 2rem', backgroundColor: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }} className="flex-mobile-stack">
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <div style={{ fontSize: '1rem' }}>🎓</div>
                                            <div>
                                                <div style={{ fontSize: '0.8rem', fontWeight: '800', color: 'var(--primary)' }}>Mastery Examination</div>
                                                <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Complete reading to unlock refund.</div>
                                            </div>
                                        </div>
                                        {(() => {
                                            const isUnlocked = new Date(new Date(order.createdAt).getTime() + waitDays * 24 * 60 * 60 * 1000) <= new Date();
                                            
                                            if (order.examStatus === 'completed') {
                                                return (
                                                    <div style={{ backgroundColor: '#f0fdf4', color: '#166534', padding: '0.5rem 1.25rem', borderRadius: '100px', fontSize: '0.8rem', fontWeight: '900' }}>
                                                        ✓ EXAM PASSED: {order.refundStatus === 'processed' ? 'Refund Credited' : 'Refund Pending'}
                                                    </div>
                                                );
                                            }

                                            return isUnlocked ? (
                                                <Link to={`/exam/${order._id}`} className="btn btn-secondary" style={{ padding: '0.6rem 2rem', fontSize: '0.85rem', borderRadius: '100px', fontWeight: '900', textDecoration: 'none', boxShadow: '0 4px 10px rgba(79, 70, 229, 0.2)' }}>
                                                    Take Mastery Exam &rarr;
                                                </Link>
                                            ) : (
                                                <MasteryCountdown createdAt={order.createdAt} waitDays={waitDays} />
                                            );
                                        })()}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            )}
            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes spin { to { transform: rotate(360deg); } }
                @keyframes pulse { 
                    0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(79, 70, 229, 0.4); }
                    70% { transform: scale(1.05); box-shadow: 0 0 0 10px rgba(79, 70, 229, 0); }
                    100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(79, 70, 229, 0); }
                }
                .pulse-circle {
                    animation: pulse 2s infinite;
                }
            ` }} />
        </div>
    );
};

export default Dashboard;
