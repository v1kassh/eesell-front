import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const CountdownTimer = ({ targetDate, label }) => {
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        const calculate = () => {
            const now = new Date();
            const target = new Date(targetDate);
            const diff = target - now;

            if (diff <= 0) return 'Immediate';

            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

            return `${days}d ${hours}h ${mins}m remaining`;
        };

        setTimeLeft(calculate());
        const timer = setInterval(() => setTimeLeft(calculate()), 60000);
        return () => clearInterval(timer);
    }, [targetDate]);

    return (
        <span style={{ fontWeight: '800', backgroundColor: 'rgba(0,0,0,0.1)', padding: '2px 8px', borderRadius: '4px', marginLeft: '8px' }}>
            {label}: {timeLeft}
        </span>
    );
};

const SellerDashboard = () => {
    const { user } = useContext(AuthContext);
    const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
    const defaultPolicy = `
        <h3>Account Activation Policy</h3>
        <p>Your seller account operates on a strict compliance timeline to ensure platform integrity:</p>
        <ul>
            <li><strong>Day 1-14:</strong> Normal operations and features.</li>
            <li><strong>Day 15:</strong> Mandatory payment warning issued.</li>
            <li><strong>Day 18 (The Freeze):</strong> Account is frozen. All book management and affiliate links are disabled. Only revenue views and payment buttons remain active.</li>
            <li><strong>Day 30+:</strong> Final delisting warning issued.</li>
            <li><strong>Day 37:</strong> All ebooks are automatically removed from the marketplace if debt is unpaid.</li>
        </ul>
        <p>Settling your onboarding fee restores all features immediately.</p>
    `;

    const [data, setData] = useState({
        products: [],
        payouts: [],
        stats: { totalEarnings: 0, availableBalance: 0, pendingBalance: 0, onboardingFeeDebt: 0 },
        isRestricted: false,
        showRevenueOnly: false,
        warning: 'none'
    });
    const [loading, setLoading] = useState(true);
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);
    const [messages, setMessages] = useState([]);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [targetProduct, setTargetProduct] = useState(null);
    const [editReason, setEditReason] = useState('');
    const [proposedTitle, setProposedTitle] = useState('');
    const [proposedPrice, setProposedPrice] = useState('');
    const [auditLogs, setAuditLogs] = useState([]);
    const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
    const [affiliateLinks, setAffiliateLinks] = useState([]);
    const [isAffiliateModalOpen, setIsAffiliateModalOpen] = useState(false);
    const [newLinkLabel, setNewLinkLabel] = useState('');
    const [selectedAffProduct, setSelectedAffProduct] = useState('');

    const fetchDashboardData = async () => {
        try {
            const [dashRes, auditRes, affiliateRes] = await Promise.all([
                axios.get('/seller/dashboard'),
                axios.get('/seller/audit-logs'),
                axios.get('/seller/affiliate-links')
            ]);
            setData(dashRes.data);
            setAuditLogs(auditRes.data);
            setAffiliateLinks(affiliateRes.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchMessages = async () => {
        try {
            const res = await axios.get('/seller/messages');
            setMessages(res.data);
        } catch (err) {
            console.error("Msg sync failed.");
        }
    };

    const handleAcknowledge = async (id) => {
        try {
            await axios.put(`/seller/messages/${id}/acknowledge`);
            toast.success("Acknowledgement filed.");
            fetchMessages();
        } catch (err) {
            toast.error("Failed to ACK.");
        }
    };

    const handleRequestEdit = async () => {
        if (!editReason || !proposedTitle) return toast.error("Provide reason and proposed title.");
        try {
            await axios.post(`/seller/products/${targetProduct._id}/request-edit`, {
                reason: editReason,
                changes: { title: proposedTitle, price: proposedPrice }
            });
            toast.success("Revision request dispatched.");
            setIsEditModalOpen(false);
            setEditReason('');
        } catch (err) {
            toast.error(err.response?.data?.message || "Revision request failed.");
        }
    };

    const handleCreateAffiliateLink = async () => {
        if (!selectedAffProduct || !newLinkLabel) return toast.error("Select a book and provide a campaign name.");
        try {
            await axios.post('/seller/affiliate-links', {
                productId: selectedAffProduct,
                label: newLinkLabel
            });
            toast.success("Affiliate link generated.");
            setNewLinkLabel('');
            setSelectedAffProduct('');
            setIsAffiliateModalOpen(false);
            fetchDashboardData();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to generate link.");
        }
    };

    useEffect(() => {
        fetchDashboardData();
        fetchMessages();
    }, []);

    const handlePayDebt = async () => {
        setIsProcessingPayment(true);
        try {
            const paymentInit = await axios.post('/seller/create-onboarding-order');
            
            if (paymentInit.data.skipPayment) {
                await axios.post('/seller/verify-onboarding-payment', { isSimulation: true });
                toast.success("Payment completed.");
                fetchDashboardData();
                setIsProcessingPayment(false);
                return;
            }

            const options = {
                key: paymentInit.data.razorpayKeyId || 'rzp_test_simulation',
                amount: paymentInit.data.amount,
                currency: "INR",
                name: "Simple Payment",
                description: "Onboarding Fee",
                handler: async (response) => {
                    try {
                        await axios.post('/seller/verify-onboarding-payment', { 
                            isSimulation: paymentInit.data.isSimulation,
                            razorpay_id: response?.razorpay_payment_id 
                        });
                        toast.success("Payment received! Account unlocked.");
                        fetchDashboardData();
                    } catch (err) {
                        toast.error("Error verifying payment.");
                    } finally {
                        setIsProcessingPayment(false);
                    }
                },
                prefill: { name: user?.name, email: user?.email },
                modal: { ondismiss: () => setIsProcessingPayment(false) }
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (err) {
            toast.error("Could not start payment.");
            setIsProcessingPayment(false);
        }
    };

    const handleDownloadCustomers = async (productId, productTitle) => {
        try {
            const res = await axios.get(`/seller/products/${productId}/customers/export`);
            const { customers } = res.data;
            
            const doc = new jsPDF();
            doc.setFontSize(18);
            doc.text("Audience Analysis Ledger", 14, 22);
            doc.setFontSize(10);
            doc.setTextColor(100);
            doc.text(`Resource: ${productTitle}`, 14, 30);
            doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 35);
            
            const tableRows = customers && customers.length > 0 
                ? customers.map(c => [c.name, c.email, c.date])
                : [["No acquisitions recorded yet", "-", "-"]];

            autoTable(doc, {
                startY: 45,
                head: [['Customer Name', 'Email Address', 'Purchase Date']],
                body: tableRows,
                headStyles: { fillColor: [30, 41, 59], fontWeight: 'bold' },
                alternateRowStyles: { fillColor: [248, 250, 252] },
            });

            doc.save(`audience_${productTitle.replace(/\s+/g, '_')}.pdf`);
            toast.success("PDF Ledger Generated.");
        } catch (err) {
            console.error(err);
            toast.error(`Extraction failure: ${err.response?.data?.message || err.message}`);
        }
    };

    const handleDownloadAffiliateCustomers = async (linkId, label) => {
        try {
            const res = await axios.get(`/seller/affiliate-links/${linkId}/customers/export`);
            const { totalClicks, totalSales } = res.data;
            
            const doc = new jsPDF();
            // Header
            doc.setFillColor(29, 78, 216);
            doc.rect(0, 0, 210, 40, 'F');
            doc.setTextColor(255);
            doc.setFontSize(22);
            doc.text("Campaign Analytics Summary", 14, 25);
            
            // Body
            doc.setTextColor(30);
            doc.setFontSize(14);
            doc.text(`Campaign Track: ${label}`, 14, 55);
            
            doc.setDrawColor(226, 232, 240);
            doc.line(14, 62, 196, 62);

            doc.setFontSize(12);
            doc.text("PERFORMANCE METRICS", 14, 75);
            
            autoTable(doc, {
                startY: 80,
                head: [['Tactical Metric', 'Volume']],
                body: [
                    ['Total Clicks (Reach)', `${totalClicks}`],
                    ['Total Acquisitions (Sales)', `${totalSales}`]
                ],
                headStyles: { fillColor: [30, 41, 59], fontWeight: 'bold' },
                columnStyles: { 1: { halign: 'right', fontStyle: 'bold' } },
                theme: 'striped'
            });

            doc.setFontSize(9);
            doc.setTextColor(150);
            doc.text(`Strategic Report Generated: ${new Date().toLocaleString()}`, 14, 280);

            doc.save(`analytics_${label.replace(/\s+/g, '_')}.pdf`);
            toast.success("Analytical Summary Exported.");
        } catch (err) {
            console.error(err);
            toast.error(`Extraction failure: ${err.response?.data?.message || err.message}`);
        }
    };

    if (loading) return <div style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>Loading dashboard...</div>;

    return (
        <div className="container" style={{ padding: '3rem 20px', maxWidth: '1100px' }}>
            
            {data?.stats?.onboardingFeeDebt > 0 && (
                <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fee2e2', padding: '1rem', borderRadius: '12px', color: '#991b1b', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 10px rgba(239, 68, 68, 0.08)', borderLeft: '6px solid #ef4444', gap: '1rem' }} className="flex-mobile-stack">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                        <div 
                            onClick={() => setIsPolicyModalOpen(true)}
                            title="Click to view policy"
                            style={{ backgroundColor: '#ef4444', color: 'white', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '1.2rem', cursor: 'pointer', boxShadow: '0 2px 4px rgba(239, 68, 68, 0.3)' }}>!</div>
                        <div>
                            <strong style={{ textTransform: 'uppercase', fontSize: '0.7rem', display: 'block', marginBottom: '0.25rem', letterSpacing: '0.05em' }}>Account Activation Required</strong>
                            <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: '500' }}>
                                Outstanding balance: <strong style={{ fontSize: '1.1rem' }}>₹{data.stats.onboardingFeeDebt?.toFixed(2)}</strong>. 
                                <span onClick={() => setIsPolicyModalOpen(true)} style={{ color: '#ef4444', textDecoration: 'underline', cursor: 'pointer', marginLeft: '8px', fontSize: '0.8rem', fontWeight: '700' }}>Know more</span>
                            </p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <div style={{ textAlign: 'right', color: '#ef4444' }}>
                            <div style={{ fontSize: '0.6rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Deadline Countdown</div>
                            <div style={{ fontSize: '0.85rem', fontWeight: '800' }}>
                            <div style={{ fontSize: '0.85rem', fontWeight: '800' }}>
                                {data.warning === 'listings_removed' ? (
                                    <span style={{ color: '#7f1d1d' }}>Status: DELISTED</span>
                                ) : (
                                    <CountdownTimer targetDate={data.warning === 'delisting_imminent_7d' ? data.delistingDate : data.freezeDate} label={data.warning === 'delisting_imminent_7d' ? "Delisting" : "Safe Period"} />
                                )}
                            </div>
                            </div>
                        </div>
                        <button 
                            onClick={handlePayDebt} 
                            disabled={isProcessingPayment}
                            style={{ backgroundColor: '#ef4444', color: 'white', padding: '0.75rem 1.75rem', border: 'none', borderRadius: '8px', fontSize: '0.85rem', fontWeight: '800', cursor: 'pointer', boxShadow: '0 4px 10px rgba(239, 68, 68, 0.2)', transition: 'all 0.2s' }}>
                            {isProcessingPayment ? 'Processing...' : 'Pay Now: Activation Fee'}
                        </button>
                    </div>
                </div>
            )}

            {/* Platform Messages */}
            {messages.filter(m => !m.isAcknowledged).length > 0 && (
                <div style={{ marginBottom: '3rem' }}>
                    <h3 style={{ fontSize: '0.75rem', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', marginBottom: '1.25rem', letterSpacing: '1px' }}>Messages from Admin</h3>
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {messages.filter(m => !m.isAcknowledged).map(m => (
                            <div key={m._id} style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', position: 'relative' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                                    <div>
                                        <span style={{ fontSize: '0.6rem', fontWeight: '900', color: 'var(--secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '0.25rem' }}>MESSAGE FROM ADMIN: {m.topic}</span>
                                        <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: '800', color: '#0f172a' }}>{new Date(m.createdAt).toLocaleDateString()}</h4>
                                    </div>
                                    <button onClick={() => handleAcknowledge(m._id)} style={{ padding: '0.5rem 1rem', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer' }}>Acknowledge</button>
                                </div>
                                <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: '1.6', margin: 0 }}>{m.content}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem', gap: '1rem' }} className="flex-mobile-wrap">
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1e293b', margin: 0 }}>Seller Dashboard</h1>
                        <span style={{ fontSize: '0.6rem', padding: '0.2rem 0.6rem', backgroundColor: data.warning === 'listings_removed' ? '#450a0a' : ((data.isRestricted || data.warning === 'delisting_imminent_7d') ? '#fef2f2' : '#f0fdf4'), color: data.warning === 'listings_removed' ? 'white' : ((data.isRestricted || data.warning === 'delisting_imminent_7d') ? '#ef4444' : '#10b981'), borderRadius: '100px', fontWeight: '800', textTransform: 'uppercase', border: data.warning === 'listings_removed' ? '1px solid #7f1d1d' : ((data.isRestricted || data.warning === 'delisting_imminent_7d') ? '1px solid #fee2e2' : '1px solid #dcfce7') }}>
                            {data.warning === 'listings_removed' ? 'Account Terminated' : (data.isRestricted ? 'Account Frozen' : (data.warning === 'delisting_imminent_7d' ? 'Delisting Imminent' : 'Good Standing'))}
                        </span>
                    </div>
                    <p style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '0.25rem' }}>Welcome back, {user?.name}</p>
                </div>
                {!data.isRestricted && (
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <button onClick={() => setIsAffiliateModalOpen(true)} className="btn-sm-mobile" style={{ padding: '0.5rem 1rem', backgroundColor: '#eff6ff', color: '#1d4ed8', border: '1px solid #dbeafe', borderRadius: '6px', fontWeight: '800', fontSize: '0.75rem', cursor: 'pointer' }}>Affiliate</button>
                        <button onClick={() => setIsHistoryModalOpen(true)} className="btn-sm-mobile" style={{ padding: '0.5rem 1rem', backgroundColor: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0', borderRadius: '6px', fontWeight: '700', fontSize: '0.75rem', cursor: 'pointer' }}>History</button>
                        <Link to="/admin/upload" className="btn-sm-mobile" style={{ padding: '0.55rem 1rem', backgroundColor: '#1e293b', color: 'white', borderRadius: '6px', textDecoration: 'none', fontSize: '0.75rem', fontWeight: '600' }}>Add Book</Link>
                    </div>
                )}
            </div>

            {/* ENFORCEMENT MESSAGES */}
            {data.warning === 'payment_pending_15d' && (
                <div style={{ backgroundColor: '#fffbeb', border: '1px solid #fde68a', padding: '1.25rem', borderRadius: '8px', color: '#92400e', marginBottom: '2rem', fontSize: '0.85rem', fontWeight: '500', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <strong>⚠️ Payment Cycle Warning:</strong> Your onboarding fee is due. Please settle it soon to avoid an automatic account freeze.
                    </div>
                    <CountdownTimer targetDate={data.freezeDate} label="Freeze In" />
                </div>
            )}

            {data.isRestricted && data.warning !== 'delisting_imminent_7d' && (
                <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fee2e2', padding: '1.25rem', borderRadius: '8px', color: '#991b1b', marginBottom: '2rem', fontSize: '0.85rem', fontWeight: '600', textAlign: 'center' }}>
                    🚨 Your account is currently <strong>FROZEN</strong> due to unpaid activation charges. All listing features and marketing links have been deactivated. Please settle your balance to restore full access.
                </div>
            )}

            {data.warning === 'delisting_imminent_7d' && (
                <div style={{ backgroundColor: '#7f1d1d', color: 'white', padding: '1.25rem', borderRadius: '8px', marginBottom: '2rem', fontSize: '0.85rem', fontWeight: '700', border: '2px solid #ef4444', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        🛑 FINAL WARNING: Your account is in the second payment cycle. Settle your fee to prevent permanent data removal.
                    </div>
                    <CountdownTimer targetDate={data.delistingDate} label="Delisting In" />
                </div>
            )}

            {data.warning === 'listings_removed' && (
                <div style={{ backgroundColor: '#450a0a', color: 'white', padding: '1.25rem', borderRadius: '8px', marginBottom: '2rem', fontSize: '0.85rem', fontWeight: '700' }}>
                    ❌ ACCOUNT TERMINATED: Your ebooks have been delisted due to non-payment of activation charges across multiple cycles.
                </div>
            )}

            {/* Simple Money Stats */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }} className="flex-mobile-stack">
                <div style={{ padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '12px', flex: 1, backgroundColor: 'white' }}>
                    <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#64748b', fontWeight: '700', marginBottom: '0.5rem' }}>Ready to Withdraw</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1e293b' }}>₹{data.stats?.availableBalance?.toFixed(2) || '0.00'}</div>
                </div>
                <div style={{ padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '12px', flex: 1, backgroundColor: 'white' }}>
                    <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#64748b', fontWeight: '700', marginBottom: '0.5rem' }}>Coming Soon (Pending)</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#64748b' }}>₹{data.stats?.pendingBalance?.toFixed(2) || '0.00'}</div>
                </div>
                <div style={{ padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '12px', flex: 1, backgroundColor: 'white' }}>
                    <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: '#64748b', fontWeight: '700', marginBottom: '0.5rem' }}>Total Sales</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1e293b' }}>₹{data.stats?.totalEarnings?.toFixed(2) || '0.00'}</div>
                </div>
            </div>

            {data.onboardingFeeMethod === 'deduct_from_revenue' && !data.onboardingFeePaid && (
                <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '16px', border: '1px solid #e2e8f0', marginBottom: '2.5rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1rem' }}>
                        <div>
                            <div style={{ fontSize: '0.65rem', fontWeight: '900', color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Onboarding Balance Recovery</div>
                            <div style={{ fontSize: '1.25rem', fontWeight: '900', color: '#1e293b', marginTop: '0.25rem' }}>₹{data.onboardingFeeDeducted?.toFixed(2)} <span style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: '500' }}>of ₹{data.onboardingFeeAmount} Collected</span></div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#166534' }}>{((data.onboardingFeeDeducted / data.onboardingFeeAmount) * 100).toFixed(1)}% Paid</div>
                            <div style={{ fontSize: '0.65rem', color: '#64748b' }}>₹{(data.onboardingFeeAmount - data.onboardingFeeDeducted).toFixed(2)} To Go</div>
                        </div>
                    </div>
                    <div style={{ width: '100%', height: '12px', backgroundColor: '#f1f5f9', borderRadius: '100px', overflow: 'hidden' }}>
                        <div style={{ 
                            width: `${Math.min(100, (data.onboardingFeeDeducted / data.onboardingFeeAmount) * 100)}%`, 
                            height: '100%', 
                            backgroundColor: 'var(--secondary)', 
                            transition: 'width 1.2s cubic-bezier(0.4, 0, 0.2, 1)',
                            boxShadow: '0 0 15px rgba(79, 70, 229, 0.3)'
                        }}></div>
                    </div>
                    <div style={{ fontSize: '0.65rem', color: '#94a3b8', marginTop: '1rem', fontStyle: 'italic' }}>* Earnings are automatically being applied to your one-time onboarding balance.</div>
                </div>
            )}

            {/* Performance Insights */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }} className="flex-mobile-stack">
                <div style={{ padding: '1.25rem', border: '1px solid #e2e8f0', borderRadius: '12px', flex: 1, backgroundColor: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <div style={{ fontSize: '0.6rem', textTransform: 'uppercase', color: '#64748b', fontWeight: '800', marginBottom: '0.25rem' }}>Total Catalog Views</div>
                        <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#1e293b' }}>{data.stats?.totalViews || 0}</div>
                    </div>
                    <div style={{ fontSize: '1.5rem' }}>👁️‍🗨️</div>
                </div>
                <div style={{ padding: '1.25rem', border: '1px solid #e2e8f0', borderRadius: '12px', flex: 2, backgroundColor: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <div style={{ fontSize: '0.6rem', textTransform: 'uppercase', color: '#64748b', fontWeight: '800', marginBottom: '0.25rem' }}>Top Performing Asset</div>
                        <div style={{ fontSize: '0.9rem', fontWeight: '800', color: '#1e293b' }}>{data.stats?.topProduct?.title || 'None active'}</div>
                        <div style={{ fontSize: '0.65rem', color: '#64748b', marginTop: '0.2rem' }}>{data.stats?.topProduct?.views || 0} relative influence</div>
                    </div>
                    <div style={{ fontSize: '1.5rem' }}>🏆</div>
                </div>
            </div>

            {data.isRestricted ? (
                <div style={{ padding: '5rem 2rem', textAlign: 'center', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>❄️</div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#475569', margin: 0 }}>Dashboard Restricted</h3>
                    <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem' }}>Features are suspended until activation debt is settled via pending revenue or manual payment.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
                    {/* Listings Table */}
                    <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', backgroundColor: 'white' }}>
                        <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                            <h3 style={{ fontSize: '0.8rem', fontWeight: '700', color: '#1e293b' }}>My Books</h3>
                        </div>
                        <div className="table-responsive">
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                            <thead style={{ backgroundColor: '#f9fafb', textAlign: 'left' }}>
                                <tr>
                                    <th style={{ padding: '1rem', color: '#64748b', fontSize: '0.7rem' }}>TITLE</th>
                                    <th style={{ padding: '1rem', color: '#64748b', fontSize: '0.7rem' }}>VIEWS</th>
                                    <th style={{ padding: '1rem', color: '#64748b', fontSize: '0.7rem', textAlign: 'right' }}>STATUS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.products.map(p => (
                                    <tr key={p._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '1rem', fontWeight: '700', color: '#1e293b' }}>{p.title}</td>
                                        <td style={{ padding: '1rem', color: '#64748b' }}>{p.views || 0} Views</td>
                                        <td style={{ padding: '1.25rem 1rem', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '1.25rem', justifyContent: 'flex-end', alignItems: 'center' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                   <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: (p.isApproved && p.isPublished) ? '#10b981' : '#ef4444' }}></div>
                                                   <span style={{ fontSize: '0.7rem', fontWeight: '800', color: (p.isApproved && p.isPublished) ? '#15803d' : '#b91c1c', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                       {(p.isApproved && p.isPublished) ? 'Active' : 'Private'}
                                                   </span>
                                                </div>

                                                {p.hasPendingEdit && (
                                                    <div style={{ fontSize: '0.6rem', padding: '0.35rem 0.8rem', backgroundColor: '#fff7ed', color: '#c2410c', borderRadius: '100px', fontWeight: '900', textTransform: 'uppercase', border: '1px solid #ffedd5', boxShadow: '0 2px 4px -1px rgba(251, 146, 60, 0.1)' }}>Review Pending</div>
                                                )}

                                                {p.isApproved && !p.hasPendingEdit && (
                                                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                                                        <div style={{ padding: '0.4rem 0.75rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'baseline', gap: '0.4rem' }}>
                                                            <span style={{ fontSize: '0.55rem', fontWeight: '900', color: '#64748b', textTransform: 'uppercase' }}>Edit Slots:</span>
                                                            <span style={{ fontSize: '0.85rem', fontWeight: '900', color: p.editRequestsRemaining > 0 ? '#1e293b' : '#ef4444' }}>{p.editRequestsRemaining}</span>
                                                        </div>
                                                        
                                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                           <button 
                                                               onClick={() => handleDownloadCustomers(p._id, p.title)} 
                                                               title="Download Buyer List"
                                                               style={{ padding: '0.5rem 1rem', backgroundColor: '#ecfdf5', color: '#059669', border: '1px solid #d1fae5', borderRadius: '6px', fontWeight: '800', fontSize: '0.7rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                                                           >
                                                               Download Buyers
                                                           </button>

                                                           {p.editRequestsRemaining > 0 && (
                                                               <button 
                                                                   onClick={() => { setTargetProduct(p); setProposedTitle(p.title); setProposedPrice(p.price); setIsEditModalOpen(true); }} 
                                                                   style={{ padding: '0.5rem 1rem', backgroundColor: '#fdf2f2', color: '#b91c1c', border: '1px solid #fee2e2', borderRadius: '6px', fontWeight: '800', fontSize: '0.7rem', cursor: 'pointer' }}
                                                               >
                                                                   Request Edit
                                                               </button>
                                                           )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {data.products.length === 0 && <tr><td colSpan="3" style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>You haven't added any books yet.</td></tr>}
                            </tbody>
                        </table>
                        </div>
                    </div>

                    {/* Recent Sales Feed */}
                    <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', backgroundColor: 'white' }}>
                        <div style={{ padding: '1.25rem', backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                            <h3 style={{ fontSize: '0.85rem', fontWeight: '700', color: '#1e293b' }}>Recent Sales Feed</h3>
                        </div>
                        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                            {data.recentOrders?.map(order => (
                                <div key={order._id} style={{ padding: '1.25rem', borderBottom: '1px solid #f1f5f9' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                        <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#1e293b' }}>{order.productTitle}</div>
                                        <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#10b981' }}>+₹{order.sellerEarnings?.toFixed(2)}</div>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#64748b' }}>
                                        <div>Buyer: {order.customerDetails?.name || 'Anonymous'}</div>
                                        <div>{new Date(order.createdAt).toLocaleDateString()}</div>
                                    </div>
                                </div>
                            ))}
                            {(!data.recentOrders || data.recentOrders.length === 0) && (
                                <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>No recent sales to display.</div>
                            )}
                        </div>
                        <div style={{ padding: '1rem', backgroundColor: '#f9fafb', textAlign: 'center' }}>
                            <span style={{ fontSize: '0.65rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase' }}>Last 5 successful acquisitions</span>
                        </div>
                    </div>

                    {/* Payouts Table */}
                    <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', backgroundColor: 'white' }}>
                        <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                            <h3 style={{ fontSize: '0.8rem', fontWeight: '700', color: '#1e293b' }}>Previous Payments</h3>
                        </div>
                        <div className="table-responsive">
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                            <thead style={{ backgroundColor: '#f9fafb', textAlign: 'left' }}>
                                <tr>
                                    <th style={{ padding: '1rem', color: '#64748b', fontSize: '0.7rem' }}>DATE</th>
                                    <th style={{ padding: '1rem', color: '#64748b', fontSize: '0.7rem' }}>AMOUNT</th>
                                    <th style={{ padding: '1rem', color: '#64748b', fontSize: '0.7rem', textAlign: 'right' }}>STATUS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.payouts.map(p => (
                                    <tr key={p._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '1rem', color: '#64748b' }}>{new Date(p.createdAt).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                                        <td style={{ padding: '1rem', fontWeight: '700', color: '#1e293b' }}>₹{p.netPayout?.toFixed(2)}</td>
                                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                                            <span style={{ fontSize: '0.65rem', padding: '0.3rem 0.75rem', backgroundColor: '#f1f5f9', color: '#475569', borderRadius: '100px', fontWeight: '800', textTransform: 'uppercase' }}>
                                                {p.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {data.payouts.length === 0 && <tr><td colSpan="3" style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>No payments yet.</td></tr>}
                            </tbody>
                        </table>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Communication History */}
            {messages.filter(m => m.isAcknowledged).length > 0 && (
                <div style={{ marginTop: '4rem' }}>
                    <h3 style={{ fontSize: '0.75rem', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', marginBottom: '1.25rem', letterSpacing: '1px' }}>Directive History</h3>
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {messages.filter(m => m.isAcknowledged).map(m => (
                            <div key={m._id} style={{ backgroundColor: '#fcfcfc', padding: '1.25rem', borderRadius: '12px', border: '1px solid #f1f5f9', opacity: 0.8 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                    <span style={{ fontSize: '0.6rem', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>{m.topic} • Acknowledged {new Date(m.acknowledgedAt).toLocaleDateString()}</span>
                                    <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{new Date(m.createdAt).toLocaleDateString()}</div>
                                </div>
                                <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0 }}>{m.content}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            {isEditModalOpen && targetProduct && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.4)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <div style={{ backgroundColor: '#ffffff', width: '100%', maxWidth: '480px', padding: '2rem 1.5rem', borderRadius: '12px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', overflowY: 'auto', maxHeight: '90vh' }}>
                        <div style={{ marginBottom: '2rem' }}>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#111827', margin: 0 }}>Request Revision</h3>
                            <p style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: '0.5rem' }}>Adjusting details for <span style={{ color: '#111827', fontWeight: '600' }}>{targetProduct.title}</span></p>
                        </div>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>New Book Title</label>
                                <input value={proposedTitle} onChange={(e) => setProposedTitle(e.target.value)} style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.9rem', outline: 'none' }} />
                                <div style={{ fontSize: '0.7rem', color: '#9ca3af', marginTop: '0.4rem' }}>Original: {targetProduct.title}</div>
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>New Price (₹)</label>
                                <input type="number" value={proposedPrice} onChange={(e) => setProposedPrice(e.target.value)} style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.9rem', outline: 'none' }} />
                                <div style={{ fontSize: '0.7rem', color: '#9ca3af', marginTop: '0.4rem' }}>Original: ₹{targetProduct.price}</div>
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>Why are you changing this?</label>
                                <textarea value={editReason} onChange={(e) => setEditReason(e.target.value)} placeholder="Please explain the reason for this update..." style={{ width: '100%', height: '80px', padding: '0.75rem', border: '1px solid #d1fae5', borderRadius: '6px', fontSize: '0.9rem', outline: 'none', resize: 'none' }} />
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '2.5rem' }}>
                            <button onClick={handleRequestEdit} style={{ flex: 1, padding: '0.8rem', backgroundColor: '#111827', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '600', fontSize: '0.85rem', cursor: 'pointer' }}>Submit Request</button>
                            <button onClick={() => setIsEditModalOpen(false)} style={{ flex: 1, padding: '0.8rem', backgroundColor: '#f3f4f6', color: '#374151', border: 'none', borderRadius: '6px', fontWeight: '600', fontSize: '0.85rem', cursor: 'pointer' }}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}
            {/* Activity Log Modal */}
            {isHistoryModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.4)', backdropFilter: 'blur(8px)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <div style={{ backgroundColor: '#ffffff', width: '100%', maxWidth: '500px', borderRadius: '16px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', overflow: 'hidden' }}>
                        <div style={{ padding: '2rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0 }}>Action History</h3>
                            <button onClick={() => setIsHistoryModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#94a3b8' }}>&times;</button>
                        </div>
                        <div style={{ padding: '0', maxHeight: '50vh', overflowY: 'auto' }}>
                            {auditLogs.length === 0 ? (
                                <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>No historical entries found.</div>
                            ) : (
                                <div>
                                    {auditLogs.map((log, idx) => (
                                        <div key={log._id} style={{ padding: '1.25rem 2rem', borderBottom: idx === auditLogs.length - 1 ? 'none' : '1px solid #f8fafc', display: 'flex', gap: '1.25rem' }}>
                                            <div style={{ marginTop: '0.25rem' }}>
                                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: log.severity === 'success' ? '#10b981' : log.severity === 'warning' ? '#f59e0b' : '#3b82f6' }}></div>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#111827' }}>{log.title}</div>
                                                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }}>{log.description}</div>
                                                <div style={{ fontSize: '0.65rem', color: '#94a3b8', marginTop: '0.5rem' }}>{new Date(log.createdAt).toLocaleString()}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div style={{ padding: '1.5rem 2rem', backgroundColor: '#f9fafb', textAlign: 'right' }}>
                            <button onClick={() => setIsHistoryModalOpen(false)} style={{ padding: '0.6rem 1.5rem', backgroundColor: '#111827', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '700', cursor: 'pointer', fontSize: '0.8rem' }}>Close log</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Affiliate Portal Modal */}
            {isAffiliateModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.4)', backdropFilter: 'blur(8px)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <div style={{ backgroundColor: '#ffffff', width: '100%', maxWidth: '800px', borderRadius: '16px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', overflow: 'hidden' }}>
                        <div style={{ padding: '2rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h3 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0 }}>Affiliate Marketing</h3>
                                <p style={{ fontSize: '0.75rem', color: '#64748b', margin: '0.25rem 0 0' }}>Create and track your own promotion links to boost sales.</p>
                            </div>
                            <button onClick={() => setIsAffiliateModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#94a3b8' }}>&times;</button>
                        </div>
                        
                        <div style={{ padding: '2rem', backgroundColor: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                            <h4 style={{ fontSize: '0.7rem', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', marginBottom: '1rem' }}>Generate New Track</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '1rem' }}>
                                <select 
                                    value={selectedAffProduct} 
                                    onChange={(e) => setSelectedAffProduct(e.target.value)}
                                    style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.85rem' }}>
                                    <option value="">Select Ebook...</option>
                                    {data.products.map(p => (
                                        <option key={p._id} value={p._id}>{p.title}</option>
                                    ))}
                                </select>
                                <input 
                                    type="text" 
                                    placeholder="Campaign Name (e.g. YouTube Influencer A)" 
                                    value={newLinkLabel}
                                    onChange={(e) => setNewLinkLabel(e.target.value)}
                                    style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.85rem' }} 
                                />
                                <button onClick={handleCreateAffiliateLink} style={{ padding: '0.75rem 2rem', backgroundColor: '#1d4ed8', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '700', fontSize: '0.85rem', cursor: 'pointer' }}>Deploy Link</button>
                            </div>
                        </div>

                        <div style={{ padding: '0', maxHeight: '40vh', overflowY: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #f1f5f9' }}>
                                    <tr>
                                        <th style={{ padding: '1rem 2rem', textAlign: 'left', fontSize: '0.65rem', color: '#64748b' }}>CAMPAIGN LABEL</th>
                                        <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.65rem', color: '#64748b' }}>CLICKS</th>
                                        <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.65rem', color: '#64748b' }}>SALES</th>
                                        <th style={{ padding: '1rem 0.5rem', textAlign: 'right', fontSize: '0.65rem', color: '#64748b' }}>CONVERSION REV</th>
                                        <th style={{ padding: '1rem 2rem', textAlign: 'right', fontSize: '0.65rem', color: '#64748b' }}>ACTION</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {affiliateLinks.map(link => (
                                        <tr key={link._id} style={{ borderBottom: '1px solid #f8fafc' }}>
                                            <td style={{ padding: '1.25rem 2rem' }}>
                                                <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#111827' }}>{link.label}</div>
                                                <div style={{ fontSize: '0.65rem', color: '#1d4ed8', marginTop: '0.2rem', cursor: 'pointer' }} onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/api/affiliate/track/${link.code}`); toast.success("Link copied to clipboard."); }}>
                                                    {link.code} (Copy Tracking URL)
                                                </div>
                                            </td>
                                            <td style={{ padding: '1rem', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>{link.clicks}</td>
                                            <td style={{ padding: '1rem', textAlign: 'center', color: '#10b981', fontSize: '0.85rem', fontWeight: '700' }}>{link.sales}</td>
                                            <td style={{ padding: '1.25rem 0.5rem', textAlign: 'right', fontWeight: '700', color: '#111827', fontSize: '0.85rem' }}>₹{link.totalRev?.toFixed(2)}</td>
                                            <td style={{ padding: '1.25rem 2rem', textAlign: 'right' }}>
                                                <button onClick={() => handleDownloadAffiliateCustomers(link._id, link.label)} style={{ background: 'none', border: 'none', color: '#10b981', fontWeight: '800', fontSize: '0.7rem', cursor: 'pointer' }}>Download</button>
                                            </td>
                                        </tr>
                                    ))}
                                    {affiliateLinks.length === 0 && (
                                        <tr><td colSpan="4" style={{ padding: '4rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>No promotional tracks deployed yet.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div style={{ padding: '1.5rem 2rem', backgroundColor: '#f9fafb', textAlign: 'right' }}>
                            <button onClick={() => setIsAffiliateModalOpen(false)} style={{ padding: '0.6rem 2rem', backgroundColor: '#111827', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '700', cursor: 'pointer', fontSize: '0.8rem' }}>Exit Portal</button>
                        </div>
                    </div>
                </div>
            )}
            {isPolicyModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.4)', backdropFilter: 'blur(4px)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <div className="fade-in" style={{ backgroundColor: '#ffffff', width: '100%', maxWidth: '550px', borderRadius: '12px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                        <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fef2f2' }}>
                            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#991b1b' }}>Onboarding Policy Details</h3>
                            <button onClick={() => setIsPolicyModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#991b1b' }}>&times;</button>
                        </div>
                        <div className="modal-content-area" style={{ padding: '2rem', maxHeight: '60vh', overflowY: 'auto', fontSize: '0.95rem', color: '#334155', lineHeight: '1.6' }} dangerouslySetInnerHTML={{ __html: data.onboardingPolicy || defaultPolicy }}>
                        </div>
                        <div style={{ padding: '1.5rem 2rem', backgroundColor: '#f8fafc', borderTop: '1px solid #f1f5f9', textAlign: 'right' }}>
                            <button onClick={() => setIsPolicyModalOpen(false)} style={{ padding: '0.7rem 2rem', backgroundColor: '#1e293b', color: 'white', borderRadius: '8px', border: 'none', fontWeight: '700', cursor: 'pointer' }}>I Understand</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SellerDashboard;
