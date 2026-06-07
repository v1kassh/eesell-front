import React, { useState, useContext } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

import { GoogleLogin } from '@react-oauth/google';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const redirectPath = searchParams.get('redirect') || '/dashboard';

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            const res = await axios.post('/auth/google-login', { idToken: credentialResponse.credential });
            login(res.data.user, res.data.token);
            navigate(redirectPath);
        } catch (err) {
            setError('Google login failed');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('/auth/login', { email, password });
            login(res.data.user, res.data.token);
            navigate(redirectPath);
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        }
    };

    return (
        <div className="auth-container" style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            minHeight: 'calc(100vh - 100px)', 
            padding: '1rem',
            background: 'radial-gradient(circle at top left, #f1f4f9 0%, #ffffff 100%)'
        }}>
            <div className="fade-in auth-card" style={{ 
                width: '100%', 
                maxWidth: '400px', 
                padding: '1rem 1rem',
                backgroundColor: 'var(--white)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: '0 20px 50px rgba(30, 46, 79, 0.08)',
                border: '1px solid var(--border)'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                    <div style={{ color: 'var(--secondary)', fontWeight: '900', fontSize: '0.65rem', marginBottom: '0.25rem', letterSpacing: '2px' }}>WELCOME BACK</div>
                    <h1 style={{ fontSize: '1.5rem', marginBottom: '0.15rem', letterSpacing: '-1px' }}>Login</h1>
                </div>
                
                {error && <div style={{ backgroundColor: '#fff1f1', color: '#ff4444', padding: '0.75rem', borderRadius: '4px', marginBottom: '1.25rem', textAlign: 'center', border: '1px solid #ffebeb', fontSize: '0.85rem' }}>{error}</div>}
                
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                        <label style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '700' }}>Email Address</label>
                        <input 
                            type="email" 
                            style={{ padding: '0.7rem', borderRadius: '4px', border: '1px solid var(--border)', backgroundColor: 'var(--background)', outline: 'none', transition: 'border-color 0.3s' }} 
                            placeholder="Enter your email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                        <label style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: '700' }}>Password</label>
                        <div style={{ position: 'relative' }}>
                            <input 
                                type={showPassword ? "text" : "password"} 
                                style={{ padding: '0.7rem', paddingRight: '2.5rem', width: '100%', borderRadius: '4px', border: '1px solid var(--border)', backgroundColor: 'var(--background)', outline: 'none' }} 
                                placeholder="••••••••"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <button 
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', color: 'var(--gray)', opacity: 0.6 }}
                            >
                                {showPassword ? (
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                                ) : (
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                                )}
                            </button>
                        </div>
                        <div style={{ textAlign: 'right', marginTop: '0.2rem' }}>
                            <Link to="/forgot-password" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 'bold' }}>Forgot Password?</Link>
                        </div>
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ padding: '0.9rem', fontSize: '0.95rem', marginTop: '1rem', width: '100%' }}>Sign In to Account</button>
                    
                    <div style={{ display: 'flex', alignItems: 'center', margin: '1.25rem 0', color: 'var(--text-muted)' }}>
                        <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border)' }}></div>
                        <span style={{ padding: '0 10px', fontSize: '0.65rem', fontWeight: 'bold', letterSpacing: '1px' }}>OR</span>
                        <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border)' }}></div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <GoogleLogin 
                            onSuccess={handleGoogleSuccess}
                            onError={() => setError('Google login failed')}
                        />
                    </div>
                </form>

                <p style={{ textAlign: 'center', marginTop: '2rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    No account yet? <Link to={`/register?redirect=${encodeURIComponent(redirectPath)}`} style={{ color: 'var(--secondary)', fontWeight: 'bold', textDecoration: 'none' }}>Register Here</Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
