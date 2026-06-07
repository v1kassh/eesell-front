import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';

const LegalPage = () => {
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(true);
    const location = useLocation();
    
    // Determine key based on path
    const key = location.pathname.includes('terms') ? 'terms' : location.pathname.includes('privacy') ? 'privacy' : 'refund';
    const title = key === 'terms' ? 'Terms of Service' : key === 'privacy' ? 'Privacy Policy' : 'Refund Policy';

    useEffect(() => {
        const fetchContent = async () => {
            try {
                const res = await axios.get(`/settings/${key}`);
                setContent(res.data.value);
                setLoading(false);
            } catch (err) {
                console.error('Error fetching legal content', err);
                setContent('Error loading content.');
                setLoading(false);
            }
        };
        fetchContent();
    }, [key]);

    if (loading) return <div className="container" style={{ padding: '5rem 0', textAlign: 'center' }}>Loading...</div>;

    return (
        <div className="container fade-in" style={{ padding: '6rem 20px', maxWidth: '800px', margin: '0 auto' }}>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '3rem', letterSpacing: '-1px' }}>{title}</h1>
            <div style={{ 
                lineHeight: '1.8', 
                color: 'rgba(30, 41, 59, 0.8)', 
                fontSize: '1.1rem',
                whiteSpace: 'pre-wrap', // Preserving admin's line breaks
                borderTop: '1px solid var(--border)',
                paddingTop: '2rem'
            }}>
                {content}
            </div>
            <p style={{ marginTop: '5rem', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', borderTop: '1px solid var(--border)', paddingTop: '2rem' }}>
                Last Updated: {new Date().toLocaleDateString()}
            </p>
        </div>
    );
};

export default LegalPage;
