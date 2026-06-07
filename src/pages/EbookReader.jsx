import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';

const EbookReader = () => {
    const { orderId } = useParams();
    const { token } = useContext(AuthContext);
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isMobileDevice, setIsMobileDevice] = useState(false);

    const [blobUrl, setBlobUrl] = useState(null);
    const [upgradePrice, setUpgradePrice] = useState(0);
    const [markupPercent, setMarkupPercent] = useState(20);
    const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
    const [isUpgrading, setIsUpgrading] = useState(false);
    const [pdfPages, setPdfPages] = useState([]);
    const [pdfLoading, setPdfLoading] = useState(false);

    const initializeReader = async () => {
        try {
            // Fetch live settings for markup
            const settingsRes = await axios.get('/settings/pdf_markup_percent');
            if (settingsRes.data?.value) setMarkupPercent(parseFloat(settingsRes.data.value));

            const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
            setIsMobileDevice(isMobile);
            
            const ordersRes = await axios.get('/orders/my-orders');
            const found = ordersRes.data.find(o => o._id === orderId);
            
            if (!found) {
                toast.error("Ebook not found in library.");
                return navigate('/dashboard');
            }
            setOrder(found);

            const ebookRes = await axios({
                url: `/orders/view/${orderId}`,
                method: 'GET',
                responseType: 'blob',
            });

            const url = URL.createObjectURL(new Blob([ebookRes.data], { type: 'application/pdf' }));
            
            // Mobile devices often fail to render with #toolbar=0. For mobile, we send pure blob.
            const isMob = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
            const toolbarSuffix = (found.purchaseType === 'pdf' || isMob) ? '' : '#toolbar=0&navpanes=0&scrollbar=0';
            setBlobUrl(`${url}${toolbarSuffix}`);
        } catch (err) {
            console.error("Reader Error:", err);
            toast.error("Access denied or session expired.");
            navigate('/dashboard');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        initializeReader();
        return () => { if (blobUrl) URL.revokeObjectURL(blobUrl); };
    }, [orderId, navigate]);

    useEffect(() => {
        if (isMobileDevice && blobUrl && !pdfPages.length && !pdfLoading) {
            loadPdfOnCanvas();
        }
    }, [isMobileDevice, blobUrl]);

    const loadPdfOnCanvas = async () => {
        setPdfLoading(true);
        try {
            if (!window.pdfjsLib) {
                const script = document.createElement('script');
                script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.min.js';
                document.head.appendChild(script);
                await new Promise(r => script.onload = r);
            }
            
            const pdfjsLib = window.pdfjsLib;
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';

            // Extract the actual URL before any parameters
            const url = blobUrl.split('#')[0];
            const loadingTask = pdfjsLib.getDocument(url);
            const pdf = await loadingTask.promise;
            
            const pages = [];
            for (let i = 1; i <= pdf.numPages; i++) {
                pages.push(i);
            }
            setPdfPages(pages);

            const renderPage = async (num) => {
                const page = await pdf.getPage(num);
                const viewport = page.getViewport({ scale: 1.5 });
                const canvas = document.getElementById(`pdf-page-${num}`);
                if (!canvas) return;
                const context = canvas.getContext('2d');
                canvas.height = viewport.height;
                canvas.width = viewport.width;
                await page.render({ canvasContext: context, viewport }).promise;
            };

            // Sequential render for stability
            for (let i = 1; i <= pdf.numPages; i++) {
                await renderPage(i);
                // Yield to main thread
                await new Promise(r => setTimeout(r, 0));
            }
        } catch (err) {
            console.error("PDF Render Error:", err);
            toast.error("Failed to render high-security view.");
        } finally {
            setPdfLoading(false);
        }
    };

    const handleStartUpgrade = async () => {
        setIsUpgrading(true);
        try {
            const res = await axios.post(`/orders/upgrade-pdf/${orderId}`);
            setUpgradePrice(res.data.upgradePrice);
            setMarkupPercent(res.data.markupPercent);
            
            const options = {
                key: res.data.razorpayKeyId || import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_your_key',
                amount: res.data.amount,
                currency: "INR",
                name: "Eesell",
                description: `Unlock PDF Download for ${order.product.title}`,
                order_id: res.data.razorOrderId,
                handler: async (response) => {
                    try {
                        await axios.post('/orders/verify-upgrade', {
                            ...response,
                            orderId,
                            upgradeAmount: res.data.upgradePrice
                        });
                        toast.success("Upgrade Complete! PDF Unlocked.");
                        setIsUpgradeModalOpen(false);
                        initializeReader(); // Refresh for toolbar
                    } catch (e) {
                        toast.error("Verification failed.");
                    }
                },
                prefill: { email: order.user?.email },
                theme: { color: "#10b981" }
            };

            const rzp = new window.Razorpay(options);
            
            if (res.data.isSimulation) {
                 toast.success("SIMULATION MODE: Auto-verifying upgrade...");
                  await axios.post('/orders/verify-upgrade', {
                    razorpay_order_id: res.data.razorOrderId,
                    razorpay_payment_id: "mock_pay_upgrade",
                    razorpay_signature: "simulation_pass", // Special bypass
                    orderId,
                    upgradeAmount: res.data.upgradePrice
                  });
                  toast.success("Upgrade Complete! PDF Unlocked.");
                  setIsUpgradeModalOpen(false);
                  initializeReader();
                  return;
            }

            rzp.open();
        } catch (err) {
            console.error("UPGRADE ERROR:", err);
            const msg = err.response?.data?.message || err.response?.data?.detail || "Internal Upgrade Failure";
            toast.error(msg);
        } finally {
            setIsUpgrading(false);
        }
    };

    if (loading) return (
        <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1a1a1a', color: 'white' }}>
            <div style={{ textAlign: 'center' }}>
                <div className="spinner" style={{ marginBottom: '1rem' }}></div>
                <p style={{ fontWeight: '500', letterSpacing: '0.5px' }}>Establishing Secure Stream...</p>
            </div>
        </div>
    );

    return (
        <div 
            style={{ height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#1a1a1a', overflow: 'hidden' }}
            onContextMenu={(e) => order?.purchaseType === 'subscription' && e.preventDefault()} 
        >
            <header style={{ 
                height: '70px', 
                backgroundColor: '#262626', 
                display: 'flex', 
                alignItems: 'center', 
                padding: '0 2rem', 
                justifyContent: 'space-between',
                borderBottom: '1px solid #333',
                zIndex: 10
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', color: 'white', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '600', opacity: 0.8 }}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}>
                            <line x1="19" y1="12" x2="5" y2="12"></line>
                            <polyline points="12 19 5 12 12 5"></polyline>
                        </svg>
                        Back
                    </Link>
                    <div style={{ width: '1px', height: '24px', backgroundColor: '#444' }}></div>
                    <div style={{ color: '#eee', fontWeight: '700', fontSize: '1rem', letterSpacing: '0.3px', maxWidth: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {order?.product?.title}
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    {order?.purchaseType === 'subscription' ? (
                        <button 
                            onClick={() => setIsUpgradeModalOpen(true)}
                            style={{ 
                                backgroundColor: '#f59e0b', 
                                color: 'white', 
                                border: 'none', 
                                padding: '0.6rem 1.25rem', 
                                borderRadius: '8px', 
                                fontWeight: '800', 
                                fontSize: '0.75rem', 
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
                            }}
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                            Upgrade to PDF Download
                        </button>
                    ) : (
                        <div style={{ fontSize: '0.65rem', backgroundColor: '#10b981', color: 'white', padding: '6px 14px', borderRadius: '100px', fontWeight: '800', letterSpacing: '0.5px' }}>OWNED: FULL PDF ACCESS</div>
                    )}
                </div>
            </header>

            <main style={{ flex: 1, position: 'relative', backgroundColor: '#1a1a1a', overflowY: 'auto' }}>
                {blobUrl ? (
                    isMobileDevice ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1rem', backgroundColor: '#1a1a1a', minHeight: '100%' }}>
                            {pdfLoading && (
                                <div style={{ position: 'sticky', top: '10px', backgroundColor: 'rgba(0,0,0,0.8)', color: 'white', padding: '10px 20px', borderRadius: '100px', fontSize: '0.75rem', zIndex: 100, marginBottom: '1rem' }}>
                                    🔒 Securing content... {pdfPages.length > 0 ? 'Rendering pages' : 'Fetching'}
                                </div>
                            )}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%', maxWidth: '100%' }}>
                                {pdfPages.map(num => (
                                    <div key={num} style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.5)', width: '100%', display: 'flex', justifyContent: 'center', backgroundColor: '#000' }}>
                                        <canvas id={`pdf-page-${num}`} style={{ width: '100%', height: 'auto', display: 'block' }} />
                                    </div>
                                ))}
                            </div>
                            
                            {!pdfLoading && pdfPages.length === 0 && (
                                <button 
                                    onClick={loadPdfOnCanvas}
                                    style={{ backgroundColor: 'var(--secondary)', color: 'white', border: 'none', padding: '1rem 2rem', borderRadius: '100px', fontWeight: '900', marginTop: '2rem' }}
                                >
                                    Start Secure Reading
                                </button>
                            )}
                        </div>
                    ) : (
                        <iframe 
                            title="Secure Ebook Reader"
                            src={blobUrl} 
                            style={{ width: '100%', height: '100%', border: 'none' }}
                            key={blobUrl}
                            allowFullScreen
                            webkitallowfullscreen="true"
                        />
                    )
                ) : (
                    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#666', gap: '1.25rem', padding: '2rem', textAlign: 'center' }}>
                         <div style={{ fontSize: '0.9rem' }}>Preparing your secure reading environment...</div>
                         <button 
                             onClick={() => { setLoading(true); initializeReader(); }}
                             style={{ background: 'none', border: '1px solid #444', color: '#999', padding: '0.6rem 1.25rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.75rem' }}
                         >
                             Book not loading? Tap to Retry
                         </button>
                    </div>
                )}
            </main>

            {/* Upgrade Premium Modal */}
            {isUpgradeModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div style={{ backgroundColor: 'white', padding: '3rem', borderRadius: '24px', maxWidth: '450px', width: '100%', textAlign: 'center', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}>
                        <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>📑</div>
                        <h2 style={{ fontSize: '1.8rem', fontWeight: '900', color: '#111827', marginBottom: '1rem' }}>Unlock PDF Download</h2>
                        <p style={{ color: '#64748b', lineHeight: '1.6', marginBottom: '2.5rem', fontSize: '0.95rem' }}>
                            You currently have online reading access. Upgrade to permanent ownership to download the high-quality PDF and read offline on any device.
                        </p>
                        
                        <div style={{ backgroundColor: '#f8fafc', padding: '1.5rem', borderRadius: '16px', marginBottom: '2.5rem', border: '1px solid #e2e8f0' }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Upgrade Fee ({markupPercent}%)</div>
                            <div style={{ fontSize: '2.5rem', fontWeight: '900', color: '#10b981' }}>₹{parseFloat(order?.product?.price * markupPercent / 100).toFixed(2)}</div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button onClick={() => setIsUpgradeModalOpen(false)} style={{ flex: 1, padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0', backgroundColor: 'white', fontWeight: '700', cursor: 'pointer' }}>Maybe Later</button>
                            <button 
                                onClick={handleStartUpgrade} 
                                disabled={isUpgrading}
                                style={{ flex: 2, padding: '1rem', borderRadius: '12px', border: 'none', backgroundColor: '#10b981', color: 'white', fontWeight: '800', cursor: 'pointer' }}
                            >
                                {isUpgrading ? 'Redirecting...' : 'Unlock Now'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style dangerouslySetInnerHTML={{ __html: `
                .spinner { width: 40px; height: 40px; border: 4px solid rgba(255, 255, 255, 0.1); border-top-color: var(--secondary); border-radius: 50%; animation: spin 1s infinite linear; }
                @keyframes spin { to { transform: rotate(360deg); } }
            `}} />
        </div>
    );
};

export default EbookReader;
