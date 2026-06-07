import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Profile = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [libraryCount, setLibraryCount] = useState(0);
    const [loading, setLoading] = useState(true);

    const handleLogout = () => {
        logout();
        toast.success("Successfully logged out. See you soon!");
        navigate('/');
    };

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get('/orders/my-orders');
                setLibraryCount(res.data.length);
            } catch (err) {
                console.error("Error fetching library stats", err);
            } finally {
                setLoading(false);
            }
        };
        if (user) fetchStats();
    }, [user]);

    if (!user) return <div className="container" style={{ padding: '5rem', textAlign: 'center' }}>Please login to view your profile.</div>;

    const displayName = user.name || 'User';
    const initial = displayName.charAt(0).toUpperCase();

    return (
        <div className="container" style={{ padding: '4rem 20px', maxWidth: '600px' }}>
            <div className="fade-in" style={{ 
                backgroundColor: 'var(--white)', 
                borderRadius: 'var(--radius-lg)', 
                padding: '3.5rem 2.5rem', 
                boxShadow: 'var(--shadow-lg)',
                border: '1px solid var(--border)',
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Decorative Banner Background */}
                <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100px',
                    background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
                    opacity: 0.08,
                    zIndex: 0
                }}></div>

                <div style={{
                    position: 'relative',
                    zIndex: 1,
                    width: '90px',
                    height: '90px',
                    backgroundColor: 'var(--primary)',
                    color: 'white',
                    borderRadius: '50%',
                    margin: '0 auto 1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2.25rem',
                    fontWeight: '900',
                    boxShadow: '0 10px 25px rgba(30, 46, 79, 0.2)',
                    border: '4px solid white'
                }}>
                    {initial}
                </div>
                
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <h1 style={{ fontSize: '1.75rem', marginBottom: '0.4rem', color: 'var(--primary)', letterSpacing: '-0.5px' }}>{displayName}</h1>
                    <p style={{ color: 'var(--gray)', fontSize: '0.95rem', marginBottom: '2.5rem' }}>{user.email}</p>
                    
                    <div style={{ 
                         display: 'inline-block',
                         padding: '1.5rem 3rem',
                         backgroundColor: 'var(--background)',
                         borderRadius: 'var(--radius-md)',
                         border: '1px solid var(--border)',
                         marginBottom: '2.5rem'
                    }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--gray)', fontWeight: 'bold', letterSpacing: '1px', textTransform: 'uppercase' }}>My Library</span>
                        <p style={{ margin: '0.4rem 0 0', fontWeight: '800', fontSize: '2rem', color: 'var(--secondary)' }}>
                            {loading ? '...' : libraryCount} <span style={{ fontSize: '0.9rem', fontWeight: 'normal', color: 'var(--gray)' }}>Ebooks</span>
                        </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '1rem', width: '100%', justifyContent: 'center' }}>
                            <button 
                                onClick={() => navigate('/dashboard')} 
                                className="btn btn-primary"
                                style={{ padding: '0.8rem 1.5rem', flex: 1, maxWidth: '200px' }}
                            >
                                Go to Library
                            </button>
                            <button 
                                onClick={handleLogout} 
                                className="btn btn-outline"
                                style={{ padding: '0.8rem 1.5rem', flex: 1, maxWidth: '200px' }}
                            >
                                Sign Out
                            </button>
                        </div>
                        
                        {user.role === 'seller' && (
                            <button 
                                onClick={() => navigate('/seller/dashboard')} 
                                className="btn"
                                style={{ 
                                    padding: '1rem 1.5rem', 
                                    width: '100%', 
                                    maxWidth: '410px', 
                                    backgroundColor: 'rgba(47, 183, 99, 0.1)', 
                                    color: 'var(--secondary)', 
                                    border: '2px solid var(--secondary)',
                                    fontWeight: '900',
                                    borderRadius: '12px',
                                    marginTop: '0.5rem',
                                    transition: 'all 0.3s ease',
                                    cursor: 'pointer'
                                }}
                            >
                                <span style={{ marginRight: '8px' }}></span>Seller Dashboard
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
