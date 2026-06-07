import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const AdminLegal = () => {
    const [terms, setTerms] = useState('');
    const [refund, setRefund] = useState('');
    const [privacy, setPrivacy] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const { token } = useContext(AuthContext);

    useEffect(() => {
        const fetchContent = async () => {
            try {
                const [resTerms, resRefund, resPrivacy] = await Promise.all([
                    axios.get('/settings/terms'),
                    axios.get('/settings/refund'),
                    axios.get('/settings/privacy')
                ]);
                setTerms(resTerms.data.value);
                setRefund(resRefund.data.value);
                setPrivacy(resPrivacy.data.value);
                setLoading(false);
            } catch (err) {
                console.error('Error fetching legal content', err);
                setLoading(false);
            }
        };
        fetchContent();
    }, []);

    const handleSave = async (key, content) => {
        setSaving(true);
        setMessage('');
        try {
            await axios.put(`/settings/${key}`, { value: content }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setMessage(`${key.toUpperCase()} updated successfully!`);
            setSaving(false);
            setTimeout(() => setMessage(''), 3000);
        } catch (err) {
            console.error('Error saving ' + key, err);
            setMessage('Failed to save.');
            setSaving(false);
        }
    };

    if (loading) return <div style={{ padding: '2rem' }}>Loading...</div>;

    return (
        <div style={{ padding: '2rem' }}>
            <h2 style={{ marginBottom: '2rem' }}>Legal Content Management</h2>
            
            {message && <div style={{ 
                padding: '1rem', 
                backgroundColor: message.includes('success') ? 'rgba(47, 183, 99, 0.1)' : '#fff1f1', 
                color: message.includes('success') ? 'var(--secondary)' : '#ff4444',
                borderRadius: '4px',
                marginBottom: '1.5rem',
                border: '1px solid ' + (message.includes('success') ? 'rgba(47, 183, 99, 0.2)' : '#ffebeb')
            }}>{message}</div>}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
                {/* Terms Editor */}
                <div className="card" style={{ padding: '1.5rem' }}>
                    <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Terms of Service</h3>
                    <textarea 
                        value={terms}
                        onChange={(e) => setTerms(e.target.value)}
                        style={{ 
                            width: '100%', 
                            minHeight: '350px', 
                            padding: '1rem',
                            borderRadius: '4px',
                            border: '1px solid var(--border)',
                            fontFamily: 'monospace',
                            fontSize: '0.85rem',
                            lineHeight: '1.5',
                            outline: 'none',
                            backgroundColor: '#f9fafb'
                        }}
                    />
                    <button onClick={() => handleSave('terms', terms)} disabled={saving} className="btn btn-primary" style={{ marginTop: '1rem', width: '100%', padding: '0.8rem' }}>Save Terms</button>
                </div>

                {/* Refund Editor */}
                <div className="card" style={{ padding: '1.5rem' }}>
                    <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Refund Policy</h3>
                    <textarea 
                        value={refund}
                        onChange={(e) => setRefund(e.target.value)}
                        style={{ 
                            width: '100%', 
                            minHeight: '350px', 
                            padding: '1rem',
                            borderRadius: '4px',
                            border: '1px solid var(--border)',
                            fontFamily: 'monospace',
                            fontSize: '0.85rem',
                            lineHeight: '1.5',
                            outline: 'none',
                            backgroundColor: '#f9fafb'
                        }}
                    />
                    <button onClick={() => handleSave('refund', refund)} disabled={saving} className="btn btn-primary" style={{ marginTop: '1rem', width: '100%', padding: '0.8rem' }}>Save Refunds</button>
                </div>

                {/* Privacy Editor */}
                <div className="card" style={{ padding: '1.5rem' }}>
                    <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Privacy Policy</h3>
                    <textarea 
                        value={privacy}
                        onChange={(e) => setPrivacy(e.target.value)}
                        style={{ 
                            width: '100%', 
                            minHeight: '350px', 
                            padding: '1rem',
                            borderRadius: '4px',
                            border: '1px solid var(--border)',
                            fontFamily: 'monospace',
                            fontSize: '0.85rem',
                            lineHeight: '1.5',
                            outline: 'none',
                            backgroundColor: '#f9fafb'
                        }}
                    />
                    <button onClick={() => handleSave('privacy', privacy)} disabled={saving} className="btn btn-primary" style={{ marginTop: '1rem', width: '100%', padding: '0.8rem' }}>Save Privacy</button>
                </div>
            </div>
        </div>
    );
};

export default AdminLegal;
