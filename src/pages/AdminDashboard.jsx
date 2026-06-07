import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, confirmText = "Confirm Delete" }) => {
    if (!isOpen) return null;
    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
            <div style={{ backgroundColor: 'white', padding: '2.5rem', borderRadius: '20px', width: '100%', maxWidth: '450px', boxShadow: '0 20px 50px rgba(0,0,0,0.2)', textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '900', color: 'var(--primary)', marginBottom: '0.75rem' }}>{title}</h3>
                <p style={{ color: 'var(--gray)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '2rem' }}>{message}</p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button onClick={onCancel} className="btn btn-outline" style={{ padding: '0.75rem 1.5rem', borderRadius: '12px', flex: 1 }}>Cancel</button>
                    <button onClick={onConfirm} className="btn btn-primary" style={{ backgroundColor: '#ef4444', border: 'none', padding: '0.75rem 1.5rem', borderRadius: '12px', flex: 1 }}>{confirmText}</button>
                </div>
            </div>
        </div>
    );
};

const AdminDashboard = () => {
    const [analytics, setAnalytics] = useState({ 
        totalOrders: 0, totalRevenue: 0, totalProducts: 0, totalUsers: 0, dailyStats: [] 
    });
    const [coupons, setCoupons] = useState([]);
    const [orders, setOrders] = useState([]);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [newCoupon, setNewCoupon] = useState({ code: '', type: 'fixed', value: '', expiryDate: '', usageLimit: 100, applyToAll: true, applicableProducts: [] });
    
    // Status Modals
    const [isRevokeModalOpen, setIsRevokeModalOpen] = useState(false);
    const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
    const [targetOrder, setTargetOrder] = useState(null);
    const [targetCoupon, setTargetCoupon] = useState(null);

    const [orderFilters, setOrderFilters] = useState({ userQuery: '', bookQuery: '' });

    useEffect(() => {
        const fetchAdminData = async () => {
            try {
                const analyticsRes = await axios.get('/admin/analytics');
                setAnalytics(analyticsRes.data);
                
                const couponsRes = await axios.get('/admin/coupons');
                setCoupons(couponsRes.data);

                const ordersRes = await axios.get('/admin/orders');
                setOrders(ordersRes.data);
            } catch (err) {
                toast.error("Critical failure fetching administrative data.");
            }
        };
        fetchAdminData();
    }, []);

    const handleCouponCreate = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/admin/coupons', newCoupon);
            toast.success("Promotional coupon active.");
            const res = await axios.get('/admin/coupons');
            setCoupons(res.data);
            setNewCoupon({ code: '', type: 'fixed', value: '', expiryDate: '', usageLimit: 100, applyToAll: true, applicableProducts: [] });
        } catch (err) {
            toast.error("Coupon initialization failed.");
        }
    };

    const handleCouponDeleteConfirm = async () => {
        try {
            await axios.delete(`/admin/coupons/${targetCoupon}`);
            setCoupons(coupons.filter(c => c._id !== targetCoupon));
            toast.success("Coupon deactivated.");
        } catch (err) {
            toast.error("Failed to deactivate coupon.");
        } finally {
            setIsCouponModalOpen(false);
        }
    };

    const handleRevokeConfirm = async () => {
        try {
            await axios.delete(`/admin/orders/${targetOrder}`);
            setOrders(orders.filter(o => o._id !== targetOrder));
            toast.success("Access privileges revoked.");
        } catch (err) {
            toast.error("Revocation failed.");
        } finally {
            setIsRevokeModalOpen(false);
        }
    };

    const handleExport = async () => {
        try {
            const res = await axios.get('/admin/users/export');
            const blob = new Blob([res.data], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'escrawl-subscribers.csv';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            toast.success("Extraction complete.");
        } catch (err) {
            toast.error("Export protocol failed.");
        }
    };

    const filteredOrders = orders.filter(o => {
        const uMatch = !orderFilters.userQuery || (o.user?.email || '').toLowerCase().includes(orderFilters.userQuery.toLowerCase());
        const bMatch = !orderFilters.bookQuery || (o.product?.title || '').toLowerCase().includes(orderFilters.bookQuery.toLowerCase());
        return uMatch && bMatch;
    });

    return (
        <>
            <div className="container" style={{ padding: '4rem 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                    <h1 style={{ fontSize: '2.5rem' }}>Admin <span style={{ color: 'var(--secondary)' }}>Panel</span></h1>
                    
                    {/* Consolidated Quick Actions */}
                    <div style={{ position: 'relative' }}>
                        <button 
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="btn btn-admin"
                            style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '0.75rem 1.25rem', borderRadius: '100px', cursor: 'pointer', border: '1px solid var(--border)', backgroundColor: 'var(--white)', transition: 'all 0.3s ease', boxShadow: isMenuOpen ? '0 0 0 2px var(--primary-light)' : '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M3 12H21M3 6H21M3 18H21" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                            <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Quick Actions</span>
                        </button>

                        {isMenuOpen && (
                            <>
                                <div 
                                    onClick={() => setIsMenuOpen(false)} 
                                    style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 998 }}
                                />
                                <div style={{ 
                                    position: 'absolute', 
                                    top: '120%', 
                                    right: 0, 
                                    width: '260px', 
                                    backgroundColor: 'var(--white)', 
                                    borderRadius: '12px', 
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)', 
                                    border: '1px solid var(--border)', 
                                    padding: '0.5rem', 
                                    zIndex: 999 
                                }}>
                                    <div style={{ 
                                        padding: '0.75rem 0.75rem 0.5rem', 
                                        fontSize: '0.7rem', 
                                        fontWeight: '800', 
                                        color: 'var(--text-muted)', 
                                        textTransform: 'uppercase', 
                                        letterSpacing: '1px' 
                                    }}>
                                        Management Suite
                                    </div>
                                    
                                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                                        <button onClick={() => { handleExport(); setIsMenuOpen(false); }} className="admin-menu-item">
                                            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '10px' }}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                                            Download User Emails
                                        </button>

                                        <Link to="/admin/sellers" onClick={() => setIsMenuOpen(false)} className="admin-menu-item" style={{ textDecoration: 'none' }}>
                                            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '10px' }}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                                            Seller Management
                                        </Link>
                                        
                                        <Link to="/admin/legal" className="admin-menu-item" onClick={() => setIsMenuOpen(false)} style={{ textDecoration: 'none' }}>
                                            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '10px' }}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                                            Manage Legal Pages
                                        </Link>
                                        
                                        <button onClick={() => { document.getElementById('manage-coupons-section').scrollIntoView({ behavior: 'smooth' }); setIsMenuOpen(false); }} className="admin-menu-item">
                                            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '10px' }}><path d="M15 5v2"></path><path d="M15 11v2"></path><path d="M15 17v2"></path><path d="M5 5h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7a2 2 0 0 1 2-2z"></path></svg>
                                            Manage Coupons
                                        </button>
                                        
                                        <button onClick={() => { document.getElementById('manage-orders-section').scrollIntoView({ behavior: 'smooth' }); setIsMenuOpen(false); }} className="admin-menu-item" style={{ marginBottom: '0.5rem' }}>
                                            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '10px' }}><path d="M1 4h22v16H1V4zm2 2v12h18V6H3zm4 4h4v4H7v-4zm6 0h4v2h-4v-2zm0 4h4v2h-4v-2z"></path></svg>
                                            Revoke Library Access
                                        </button>
                                    </div>
                                    
                                    <Link to="/admin/upload" className="admin-upload-btn" onClick={() => setIsMenuOpen(false)}>
                                        <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                                        Upload New Ebook
                                    </Link>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <style>{`
                    .admin-menu-item {
                        display: flex;
                        align-items: center;
                        width: 100%;
                        padding: 0.65rem 0.75rem;
                        background: none;
                        border: none;
                        border-radius: 8px;
                        color: var(--text);
                        font-size: 0.9rem;
                        font-weight: 500;
                        cursor: pointer;
                        transition: background-color 0.2s ease;
                        text-align: left;
                    }
                    .admin-menu-item:hover {
                        background-color: var(--muted);
                        color: var(--primary);
                    }
                    .admin-upload-btn {
                        background-color: var(--primary);
                        color: white;
                        text-decoration: none;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        padding: 0.75rem;
                        border-radius: 8px;
                        font-weight: 700;
                        font-size: 0.9rem;
                        margin: 0.25rem;
                        transition: opacity 0.2s ease;
                    }
                    .admin-upload-btn:hover {
                        opacity: 0.9;
                    }
                `}</style>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '4rem' }}>
                    <div className="card" style={{ padding: '2rem', backgroundColor: 'var(--white)', border: '1px solid var(--border)', borderRadius: '12px' }}>
                        <p style={{ color: 'var(--gray)', fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '1rem' }}>Total Revenue</p>
                        <h2 style={{ fontSize: '2.2rem', color: 'var(--secondary)' }}>₹{analytics.totalRevenue}</h2>
                    </div>
                    <div className="card" style={{ padding: '2rem', backgroundColor: 'var(--white)', border: '1px solid var(--border)', borderRadius: '12px' }}>
                        <p style={{ color: 'var(--gray)', fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '1rem' }}>Total Sales</p>
                        <h2 style={{ fontSize: '2.2rem' }}>{analytics.totalOrders}</h2>
                    </div>
                    <div className="card" style={{ padding: '2rem', backgroundColor: 'var(--white)', border: '1px solid var(--border)', borderRadius: '12px' }}>
                        <p style={{ color: 'var(--gray)', fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '1rem' }}>Active Ebooks</p>
                        <h2 style={{ fontSize: '2.2rem' }}>{analytics.totalProducts}</h2>
                    </div>
                    <div className="card" style={{ padding: '2rem', backgroundColor: 'var(--white)', border: '1px solid var(--border)', borderRadius: '12px' }}>
                        <p style={{ color: 'var(--gray)', fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '1rem' }}>Registered Users</p>
                        <h2 style={{ fontSize: '2.2rem' }}>{analytics.totalUsers}</h2>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px', marginBottom: '4rem' }}>
                    <div className="card" style={{ padding: '2rem', backgroundColor: 'white', border: '1px solid var(--border)', borderRadius: '12px' }}>
                        <h3 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ color: 'var(--secondary)' }}>&bull;</span> Sales Overview
                        </h3>
                        <div style={{ height: '300px' }}>
                            {analytics.dailyStats && analytics.dailyStats.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                                    <LineChart data={analytics.dailyStats}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="date" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Line type="monotone" dataKey="sales" stroke="var(--primary)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                                        <Line type="monotone" dataKey="revenue" stroke="var(--secondary)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            ) : (
                                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>Analytical data pending...</div>
                            )}
                        </div>
                    </div>

                    <div className="card" style={{ padding: '2rem', backgroundColor: 'white', border: '1px solid var(--border)', borderRadius: '12px' }}>
                        <h3 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ color: 'var(--secondary)' }}>&bull;</span> User Growth
                        </h3>
                        <div style={{ height: '300px' }}>
                            {analytics.dailyStats && analytics.dailyStats.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                                    <LineChart data={analytics.dailyStats}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="date" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Line type="monotone" dataKey="users" stroke="#10b981" strokeWidth={3} />
                                    </LineChart>
                                </ResponsiveContainer>
                            ) : (
                                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>Analytical data pending...</div>
                            )}
                        </div>
                    </div>
                </div>

                <div id="manage-coupons-section" style={{ backgroundColor: 'white', borderRadius: '12px', padding: '2rem', border: '1px solid var(--border)', boxShadow: 'var(--shadow)', marginBottom: '4rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', color: 'var(--primary)', fontWeight: '800' }}>Manage Promotions</h3>
                    <div style={{ backgroundColor: '#f8fafc', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', border: '1px solid #e2e8f0' }}>
                        <h4 style={{ fontSize: '0.9rem', color: 'var(--primary)', fontWeight: 'bold', marginBottom: '1rem', textTransform: 'uppercase' }}>Create New Coupon</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '0.4rem' }}>Coupon Code</label>
                                <input 
                                    type="text" 
                                    placeholder="WELCOME10" 
                                    value={newCoupon.code}
                                    onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                                    style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border)' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '0.4rem' }}>Discount Type</label>
                                <select 
                                    value={newCoupon.type}
                                    onChange={(e) => setNewCoupon({ ...newCoupon, type: e.target.value })}
                                    style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border)' }}
                                >
                                    <option value="fixed">Fixed Amount (₹)</option>
                                    <option value="percent">Percentage (%)</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '0.4rem' }}>Value</label>
                                <input 
                                    type="number" 
                                    placeholder="100" 
                                    value={newCoupon.value}
                                    onChange={(e) => setNewCoupon({ ...newCoupon, value: e.target.value })}
                                    style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border)' }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 'bold', marginBottom: '0.4rem' }}>Expiry Date</label>
                                <input 
                                    type="date" 
                                    value={newCoupon.expiryDate}
                                    onChange={(e) => setNewCoupon({ ...newCoupon, expiryDate: e.target.value })}
                                    style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border)' }}
                                />
                            </div>
                        </div>
                    </div>

                    <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                        <button 
                            onClick={(e) => {
                                e.preventDefault();
                                handleCouponCreate(e);
                            }} 
                            className="btn btn-primary" 
                            style={{ padding: '0.85rem 2.5rem', fontWeight: 'bold', borderRadius: '100px' }}
                        >
                            Create Promotional Coupon
                        </button>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid var(--border)', color: 'var(--gray)', fontSize: '0.85rem' }}>
                                    <th style={{ padding: '1rem' }}>Code</th>
                                    <th style={{ padding: '1rem' }}>Discount</th>
                                    <th style={{ padding: '1rem' }}>Usage Status</th>
                                    <th style={{ padding: '1rem' }}>Expiry</th>
                                    <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {coupons && coupons.map(c => (
                                    <tr key={c._id} style={{ borderBottom: '1px solid var(--border)', fontSize: '0.9rem' }}>
                                        <td style={{ padding: '1rem', fontWeight: '800', color: 'var(--secondary)' }}>{c.code}</td>
                                        <td style={{ padding: '1rem' }}>
                                            {c.type === 'percent' ? `${c.value}% OFF` : `₹${c.value} OFF`}
                                        </td>
                                        <td style={{ padding: '1rem' }}>{c.usedCount} / {c.usageLimit} uses</td>
                                        <td style={{ padding: '1rem' }}>{new Date(c.expiryDate).toLocaleDateString()}</td>
                                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                                            <button 
                                                onClick={() => {
                                                    setTargetCoupon(c._id);
                                                    setIsCouponModalOpen(true);
                                                }}
                                                style={{ color: '#ff4444', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {(!coupons || coupons.length === 0) && <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--gray)' }}>No active coupons</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div id="manage-orders-section" style={{ backgroundColor: 'white', borderRadius: '12px', padding: '2rem', border: '1px solid var(--border)', boxShadow: 'var(--shadow)', marginBottom: '4rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', color: 'var(--primary)', fontWeight: '800' }}>Revoke Library Access</h3>
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                        <input 
                            type="text" 
                            placeholder="Filter by user email..." 
                            value={orderFilters.userQuery}
                            onChange={(e) => setOrderFilters({ ...orderFilters, userQuery: e.target.value })}
                            style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', flex: 1 }}
                        />
                        <input 
                            type="text" 
                            placeholder="Filter by book title..." 
                            value={orderFilters.bookQuery}
                            onChange={(e) => setOrderFilters({ ...orderFilters, bookQuery: e.target.value })}
                            style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', flex: 1 }}
                        />
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid var(--border)' }}>
                                    <th style={{ padding: '1rem' }}>User Email</th>
                                    <th style={{ padding: '1rem' }}>Purchased Book</th>
                                    <th style={{ padding: '1rem' }}>Order Date</th>
                                    <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredOrders.map(ord => (
                                    <tr key={ord._id} style={{ borderBottom: '1px solid var(--border)', fontSize: '0.9rem' }}>
                                        <td style={{ padding: '1rem', fontWeight: '600' }}>{ord.user?.email || 'Guest/Deleted'}</td>
                                        <td style={{ padding: '1rem' }}>{ord.product?.title || 'Unknown Product'}</td>
                                        <td style={{ padding: '1rem' }}>{new Date(ord.createdAt).toLocaleDateString()}</td>
                                        <td style={{ padding: '1rem', textAlign: 'right' }}>
                                            <button 
                                                onClick={() => {
                                                    setTargetOrder(ord._id);
                                                    setIsRevokeModalOpen(true);
                                                }}
                                                className="btn"
                                                style={{ color: '#ef4444', backgroundColor: '#fef2f2', fontSize: '0.75rem', padding: '0.5rem 1rem', fontWeight: 'bold' }}
                                            >
                                                Revoke Access
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div id="quick-shortcuts-section" style={{ backgroundColor: 'white', borderRadius: '12px', padding: '2rem', border: '1px solid var(--border)', boxShadow: 'var(--shadow)', marginTop: '4rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', color: 'var(--primary)', fontWeight: '800' }}>Quick Management Shortcuts</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                        <Link to="/admin/sellers" className="card" style={{ padding: '2rem', textAlign: 'center', textDecoration: 'none', color: 'inherit', transition: 'transform 0.3s ease' }}>
                            <div style={{ width: '50px', height: '50px', backgroundColor: 'var(--secondary-soft)', color: 'var(--secondary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                            </div>
                            <h4 style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>Seller Management</h4>
                            <p style={{ fontSize: '0.8rem', color: 'var(--gray)', marginTop: '0.5rem' }}>Onboarding & Policy</p>
                        </Link>
                        <Link to="/admin/legal" className="card" style={{ padding: '2rem', textAlign: 'center', textDecoration: 'none', color: 'inherit', transition: 'transform 0.3s ease' }}>
                            <div style={{ width: '50px', height: '50px', backgroundColor: '#f1f5f9', color: '#64748b', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                            </div>
                            <h4 style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>Legal & Policies</h4>
                            <p style={{ fontSize: '0.8rem', color: 'var(--gray)', marginTop: '0.5rem' }}>Update Portal Content</p>
                        </Link>
                    </div>
                </div>

                <ConfirmModal 
                    isOpen={isRevokeModalOpen}
                    title="Revoke Access?"
                    message="This will remove the ebook from the user's library. Proceed with caution."
                    confirmText="Yes, Revoke Access"
                    onConfirm={handleRevokeConfirm}
                    onCancel={() => setIsRevokeModalOpen(false)}
                />

                <ConfirmModal 
                    isOpen={isCouponModalOpen}
                    title="Deactivate Coupon?"
                    message="This promotion will immediately stop being applicable for new purchases."
                    confirmText="Deactivate Coupon"
                    onConfirm={handleCouponDeleteConfirm}
                    onCancel={() => setIsCouponModalOpen(false)}
                />
            </div>
        </>
    );
};

export default AdminDashboard;
