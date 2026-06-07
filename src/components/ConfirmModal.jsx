import React from 'react';

const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, confirmText = 'Yes, Delete' }) => {
    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(30, 46, 79, 0.4)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 9999,
            animation: 'fadeIn 0.2s ease-out'
        }}>
            <div style={{
                backgroundColor: 'var(--white)',
                padding: '2.5rem',
                borderRadius: 'var(--radius-lg)',
                maxWidth: '450px',
                width: '90%',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                border: '1px solid var(--border)',
                textAlign: 'center',
                animation: 'slideUp 0.3s ease-out'
            }}>
                <div style={{ 
                    width: '64px', 
                    height: '64px', 
                    borderRadius: '50%', 
                    backgroundColor: '#fff1f2', 
                    color: '#e11d48', 
                    fontSize: '2rem', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    margin: '0 auto 1.5rem'
                }}>
                    !
                </div>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.75rem', color: 'var(--primary)', letterSpacing: '-0.5px' }}>{title || 'Are you sure?'}</h3>
                <p style={{ color: 'var(--gray)', lineHeight: '1.6', marginBottom: '2rem', fontSize: '0.95rem' }}>{message || 'This action cannot be undone. Please confirm to proceed.'}</p>
                
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button 
                        onClick={onCancel} 
                        className="btn" 
                        style={{ 
                            flex: 1, 
                            border: '1px solid var(--border)', 
                            fontWeight: '600',
                            padding: '0.85rem'
                        }}
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={onConfirm} 
                        className="btn btn-primary" 
                        style={{ 
                            flex: 1, 
                            backgroundColor: '#e11d48', 
                            border: 'none', 
                            fontWeight: '600',
                            padding: '0.85rem'
                        }}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slideUp {
                    from { transform: translateY(20px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
            `}</style>
        </div>
    );
};

export default ConfirmModal;
