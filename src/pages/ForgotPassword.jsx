import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
    const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: Reset
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSendOTP = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post('/auth/forgot-password-otp', { email });
            toast.success("Reset code sent to your email!");
            setStep(2);
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to send reset code.");
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            return toast.error("Passwords do not match!");
        }
        if (newPassword.length < 8) {
            return toast.error("Password must be at least 8 characters.");
        }

        setLoading(true);
        try {
            await axios.post('/auth/reset-password', { email, otp, newPassword });
            toast.success("Password reset successfully! Please login.");
            navigate('/login');
        } catch (err) {
            toast.error(err.response?.data?.message || "Reset failed. Check your code.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ padding: '5rem 20px', maxWidth: '450px' }}>
            <div className="card" style={{ padding: '3rem' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '1rem' }}>Reset Password</h2>
                <p style={{ textAlign: 'center', color: 'var(--gray)', fontSize: '0.9rem', marginBottom: '2rem' }}>
                    {step === 1 && "Enter your email to receive a password reset code."}
                    {step === 2 && "Enter the 6-digit code sent to your email."}
                    {step === 3 && "Create a secure new password for your account."}
                </p>

                {step === 1 && (
                    <form onSubmit={handleSendOTP} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>EMAIL ADDRESS</label>
                            <input 
                                type="email" 
                                style={{ padding: '0.7rem', borderRadius: '4px', border: '1px solid var(--border)', outline: 'none' }} 
                                placeholder="name@example.com"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <button disabled={loading} type="submit" className="btn btn-primary" style={{ padding: '0.8rem' }}>
                            {loading ? 'Sending...' : 'Send Reset Code'}
                        </button>
                    </form>
                )}

                {step === 2 && (
                    <form onSubmit={(e) => { e.preventDefault(); setStep(3); }} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>VERIFICATION CODE</label>
                            <input 
                                type="text" 
                                style={{ padding: '1rem', borderRadius: '6px', border: '1px solid var(--border)', outline: 'none', textAlign: 'center', fontSize: '1.5rem', letterSpacing: '4px', fontWeight: 'bold' }} 
                                placeholder="XXXXXX"
                                maxLength="6"
                                required
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ padding: '0.8rem' }}>
                            Verify Code
                        </button>
                        <button type="button" onClick={() => setStep(1)} style={{ background: 'none', border: 'none', color: 'var(--gray)', cursor: 'pointer', fontSize: '0.85rem' }}>
                            &larr; Back to Email
                        </button>
                    </form>
                )}

                {step === 3 && (
                    <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>NEW PASSWORD</label>
                            <input 
                                type="password" 
                                style={{ padding: '0.7rem', borderRadius: '4px', border: '1px solid var(--border)', outline: 'none' }} 
                                placeholder="New Password"
                                required
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                            />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>CONFIRM PASSWORD</label>
                            <input 
                                type="password" 
                                style={{ padding: '0.7rem', borderRadius: '4px', border: '1px solid var(--border)', outline: 'none' }} 
                                placeholder="Confirm Password"
                                required
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        </div>
                        <button disabled={loading} type="submit" className="btn btn-primary" style={{ padding: '0.8rem' }}>
                            {loading ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </form>
                )}

                <div style={{ marginTop: '2rem', textAlign: 'center' }}>
                    <Link to="/login" style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 'bold', textDecoration: 'none' }}>
                        Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
