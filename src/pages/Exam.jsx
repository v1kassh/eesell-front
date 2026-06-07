import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Exam = () => {
    const { orderId } = useParams();
    const { token } = useContext(AuthContext);
    const navigate = useNavigate();
    
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [step, setStep] = useState('welcome'); 
    const [answers, setAnswers] = useState({});
    const [score, setScore] = useState(0);
    const [isClaiming, setIsClaiming] = useState(false);
    const [claimed, setClaimed] = useState(false);

    const questions = order?.product?.examQuestions || [];

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const res = await axios.get('/orders/my-orders');
                const found = res.data.find(o => o._id === orderId);
                if (!found) {
                    toast.error("Invalid Exam Session");
                    return navigate('/dashboard');
                }
                
                if (found.examStatus !== 'none' && found.examStatus !== 'pending') {
                    setOrder(found);
                    setScore(found.examResult || 0);
                    setStep('result');
                    if (found.examStatus === 'completed') setClaimed(true);
                } else {
                    setOrder(found);
                }
            } catch (err) {
                toast.error("Auth failed");
                navigate('/dashboard');
            } finally {
                setLoading(false);
            }
        };
        fetchOrder();
    }, [orderId, navigate]);

    const handleAnswer = (qIndex, optionIdx) => {
        setAnswers({ ...answers, [qIndex]: optionIdx });
    };

    const submitExam = async () => {
        let correctCount = 0;
        questions.forEach((q, idx) => {
            if (answers[idx] === q.correctOption) correctCount++;
        });

        const percent = (correctCount / questions.length) * 100;
        setScore(percent);

        try {
            const res = await axios.post(`/orders/submit-exam/${orderId}`, { score: percent });
            toast.success(res.data.message);
            setStep('result');
        } catch (err) {
            toast.error(err.response?.data?.message || "Submission failed");
        }
    };

    const handleClaimRefund = async () => {
        setIsClaiming(true);
        try {
            const res = await axios.post(`/orders/claim-refund/${orderId}`);
            toast.success(res.data.message);
            setClaimed(true);
        } catch (err) {
            toast.error(err.response?.data?.message || "Claim failed. Contact support.");
        } finally {
            setIsClaiming(false);
        }
    };

    if (loading) return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>Analyzing Mastery Eligibility...</div>;

    const passTarget = order?.product?.examPassScore || 80;

    return (
        <div style={{ minHeight: '100vh', background: '#f1f5f9', padding: '1.5rem 1rem' }}>
            <div style={{ maxWidth: '700px', margin: '0 auto', background: 'white', borderRadius: '24px', padding: '1.5rem', boxShadow: '0 20px 50px rgba(0,0,0,0.05)' }}>
                
                {step === 'welcome' && (
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '3.0rem', marginBottom: '1.5rem' }}>🎓</div>
                        <h2 style={{ fontSize: '2rem', fontWeight: '900', color: '#1e2e4f', marginBottom: '1rem' }}>Mastery Examination</h2>
                        <p style={{ color: '#64748b', lineHeight: '1.6', marginBottom: '2.5rem' }}>
                            {questions.length > 0 
                                ? `Welcome to the final stage for ${order?.product?.title}. You get exactly ONE attempt to prove your mastery. A score of ${passTarget}% or higher is required to unlock your refund.`
                                : "The author has not yet defined a mastery examination for this ebook."
                            }
                        </p>
                        {questions.length > 0 && (
                            <button onClick={() => setStep('questions')} className="btn btn-primary" style={{ padding: '1rem 3rem' }}>Start Examination</button>
                        )}
                    </div>
                )}

                {step === 'questions' && (
                    <div>
                        <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: '800', textTransform: 'uppercase', fontSize: '0.75rem', color: 'var(--secondary)' }}>Single Attempt Mode</span>
                            <span style={{ fontSize: '0.9rem', color: '#64748b' }}>Pass Target: {passTarget}%</span>
                        </div>
                        {questions.map((q, qIdx) => (
                            <div key={qIdx} style={{ marginBottom: '1.5rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1.5rem' }}>
                                <h4 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#1e293b' }}>{qIdx + 1}. {q.question}</h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    {q.options.map((opt, optIdx) => (
                                        <div 
                                            key={optIdx}
                                            onClick={() => handleAnswer(qIdx, optIdx)}
                                            style={{ 
                                                padding: '0.75rem 1rem', 
                                                borderRadius: '8px', 
                                                border: `2px solid ${answers[qIdx] === optIdx ? 'var(--secondary)' : '#e2e8f0'}`,
                                                backgroundColor: answers[qIdx] === optIdx ? '#f5f3ff' : 'transparent',
                                                cursor: 'pointer',
                                                transition: 'all 0.2s',
                                                fontWeight: answers[qIdx] === optIdx ? '700' : '500',
                                                color: answers[qIdx] === optIdx ? 'var(--secondary)' : '#475569'
                                            }}
                                        >
                                            {opt}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                        <button 
                            disabled={Object.keys(answers).length < questions.length}
                            onClick={submitExam}
                            className="btn btn-secondary" 
                            style={{ width: '100%', padding: '1.25rem', opacity: Object.keys(answers).length < questions.length ? 0.5 : 1 }}
                        >
                            Submit Final Assessment
                        </button>
                    </div>
                )}

                {step === 'result' && (
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>{score >= passTarget ? '🎊' : '📉'}</div>
                        <h2 style={{ fontSize: '2rem', fontWeight: '900', color: '#1e2e4f', marginBottom: '1rem' }}>
                            {score >= passTarget ? 'Mastery Certified!' : 'Mastery Failed'}
                        </h2>
                        <div style={{ fontSize: '3.5rem', fontWeight: '900', color: score >= passTarget ? '#10b981' : '#f43f5e', marginBottom: '1rem' }}>
                            {score}%
                        </div>
                        
                        <p style={{ color: '#64748b', lineHeight: '1.6', marginBottom: '2.5rem', fontSize: '0.9rem' }}>
                            {score >= passTarget 
                                ? (claimed 
                                    ? "Your refund has been successfully processed." 
                                    : "Congratulations! You are now eligible to claim your account-funded mastery reward.")
                                : "You did not achieve the required passing score."
                            }
                        </p>

                        {score >= passTarget && !claimed && (
                            <button 
                                onClick={handleClaimRefund} 
                                disabled={isClaiming}
                                className="btn btn-secondary" 
                                style={{ width: '100%', padding: '1.25rem', marginBottom: '1.5rem', fontWeight: 'bold' }}
                            >
                                {isClaiming ? 'Processing Refund...' : 'Claim My Mastery Refund Now'}
                            </button>
                        )}

                        <button onClick={() => navigate('/dashboard')} className="btn btn-primary" style={{ padding: '0.75rem 2.5rem', width: '100%', background: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0' }}>Back to Library</button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Exam;
