import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useNavigate, Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';

const AdminUploadProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, isAdmin } = useContext(AuthContext);
    const [productForm, setProductForm] = useState({ 
        title: '', author: '', authorEligibility: '', description: '', price: '', originalPrice: '', category: '',
        examActive: false, examQuestions: []
    });
    const [coverImage, setCoverImage] = useState(null);
    const [ebookFile, setEbookFile] = useState(null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [constraints, setConstraints] = useState({ minQuestions: 5, maxQuestions: 10 });

    useEffect(() => {
        if (id) {
            setIsEdit(true);
            const fetchProduct = async () => {
                try {
                    const res = await axios.get(`/products/${id}`);
                    const p = res.data;
                    setProductForm({
                        title: p.title,
                        author: p.author || '',
                        authorEligibility: p.authorEligibility || '',
                        description: p.description,
                        price: p.price,
                        originalPrice: p.originalPrice || '',
                        category: p.category,
                        examActive: p.examActive || false,
                        examQuestions: p.examQuestions || []
                    });
                } catch (err) {
                    toast.error("Failed to load product data.");
                }
            };
            fetchProduct();
        } else {
            // New Upload: Fetch global defaults
            const fetchDefaults = async () => {
                try {
                    const [statusRes, minRes, maxRes] = await Promise.all([
                        axios.get('/settings/default_exam_status'),
                        axios.get('/settings/min_exam_questions'),
                        axios.get('/settings/max_exam_questions')
                    ]);
                    if (statusRes.data) setProductForm(prev => ({ ...prev, examActive: statusRes.data.value === 'active' }));
                    setConstraints({
                        minQuestions: parseInt(minRes.data?.value || 5),
                        maxQuestions: parseInt(maxRes.data?.value || 10)
                    });
                } catch (err) {
                    console.log("No global settings found, using platform defaults.");
                }
            };
            fetchDefaults();
        }
    }, [id]);

    const handleAddQuestion = () => {
        setProductForm({
            ...productForm,
            examQuestions: [...productForm.examQuestions, { question: '', options: ['', '', '', ''], correctOption: 0 }]
        });
    };

    const handleRemoveQuestion = (index) => {
        const updated = [...productForm.examQuestions];
        updated.splice(index, 1);
        setProductForm({ ...productForm, examQuestions: updated });
    };

    const handleQuestionChange = (index, field, value) => {
        const updated = [...productForm.examQuestions];
        updated[index][field] = value;
        setProductForm({ ...productForm, examQuestions: updated });
    };

    const handleOptionChange = (qIndex, oIndex, value) => {
        const updated = [...productForm.examQuestions];
        updated[qIndex].options[oIndex] = value;
        setProductForm({ ...productForm, examQuestions: updated });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation: Basic Assets
        if (!isEdit && (!coverImage || !ebookFile)) {
            toast.error("Please select both a cover image and an ebook file (PDF).");
            return;
        }

        // Validation: Author Info
        if (!productForm.author.trim() || !productForm.authorEligibility.trim()) {
            toast.error("Missing Info: Please provide both Author Name and your writing credentials.");
            return;
        }

        // Validation: Mandatory Exam Suite (Dynamic Constraints)
        if (productForm.examQuestions.length < constraints.minQuestions) {
            toast.error(`Interactivity Required: Please add at least ${constraints.minQuestions} mastery questions.`);
            return;
        }

        if (productForm.examQuestions.length > constraints.maxQuestions) {
            toast.error(`Cap Reached: Maximum ${constraints.maxQuestions} questions allowed per ebook.`);
            return;
        }

        const isExamValid = productForm.examQuestions.every(q => 
            q.question.trim().length > 5 && 
            q.options.every(opt => opt.trim().length > 0)
        );

        if (!isExamValid) {
            toast.error("Validation Error: All questions must have a valid prompt and 4 distinct options.");
            return;
        }

        const formData = new FormData();
        formData.append('title', productForm.title);
        formData.append('author', productForm.author);
        formData.append('authorEligibility', productForm.authorEligibility);
        formData.append('description', productForm.description);
        formData.append('price', productForm.price);
        formData.append('originalPrice', productForm.originalPrice);
        formData.append('category', productForm.category);
        formData.append('examActive', productForm.examActive); 
        formData.append('examQuestions', JSON.stringify(productForm.examQuestions));

        if (coverImage) formData.append('cover_image', coverImage);
        if (ebookFile) formData.append('ebook_file', ebookFile);

        setIsUploading(true);
        setUploadProgress(0);

        try {
            const endpoint = isEdit 
                ? (isAdmin() ? `/admin/products/${id}` : `/seller/products/${id}`)
                : (isAdmin() ? '/admin/products' : '/seller/products');
            
            const method = isEdit ? 'put' : 'post';
            
            await axios({
                method: method,
                url: endpoint,
                data: formData,
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: (progressEvent) => {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setUploadProgress(percentCompleted);
                }
            });

            toast.success(isEdit ? "Update scheduled (5 min sync)!" : (isAdmin() ? "Published!" : "Submitted for review!"));
            navigate(isAdmin() ? '/admin' : '/seller/dashboard');
        } catch (err) {
            toast.error("Error saving product.");
            setIsUploading(false);
        }
    };

    return (
        <div className="container" style={{ padding: '4rem 20px', maxWidth: '1000px' }}>
            <div style={{ marginBottom: '3rem' }}>
                <Link to={isAdmin() ? "/admin" : "/seller/dashboard"} style={{ color: 'var(--secondary)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', marginBottom: '1.5rem' }}>
                    &larr; Back to {isAdmin() ? 'Admin Panel' : 'Dashboard'}
                </Link>
                <h1 style={{ fontSize: '2.5rem' }}>{isEdit ? 'Edit' : 'Upload'} <span style={{ color: 'var(--secondary)' }}>Ebook Asset</span></h1>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    
                    {/* Basic Info */}
                    <div className="card" style={{ padding: '2rem', border: '1px solid var(--border)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>General Information</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={{ fontWeight: 'bold', fontSize: '0.8rem', display: 'block', marginBottom: '0.5rem' }}>Ebook Title</label>
                                <input type="text" required value={productForm.title} onChange={e => setProductForm({...productForm, title: e.target.value})} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border)' }} />
                            </div>
                            <div>
                                <label style={{ fontWeight: 'bold', fontSize: '0.8rem', display: 'block', marginBottom: '0.5rem' }}>Full Author Name</label>
                                <input type="text" required placeholder="Enter author's full name" value={productForm.author} onChange={e => setProductForm({...productForm, author: e.target.value})} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border)' }} />
                            </div>
                            <div>
                                <label style={{ fontWeight: 'bold', fontSize: '0.8rem', display: 'block', marginBottom: '0.5rem' }}>Primary Category</label>
                                <input type="text" required placeholder="e.g. Finance, Coding, Health, Business" value={productForm.category} onChange={e => setProductForm({...productForm, category: e.target.value})} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border)' }} />
                            </div>
                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={{ fontWeight: 'bold', fontSize: '0.8rem', display: 'block', marginBottom: '0.5rem' }}>Author Credentials (Why are you qualified to write this?)</label>
                                <input type="text" required placeholder="e.g. Forbes 30u30, Startup Founder of [Name], 10+ Years Expert in [Field]" value={productForm.authorEligibility} onChange={e => setProductForm({...productForm, authorEligibility: e.target.value})} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border)' }} />
                            </div>
                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={{ fontWeight: 'bold', fontSize: '0.8rem', display: 'block', marginBottom: '0.5rem' }}>Description</label>
                                <textarea rows="5" required value={productForm.description} onChange={e => setProductForm({...productForm, description: e.target.value})} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border)', fontFamily: 'inherit' }}></textarea>
                            </div>
                        </div>
                    </div>

                    {/* Examination Suite */}
                    <div className="card" style={{ padding: '2rem', border: '1px solid #bae6fd', backgroundColor: '#f0f9ff' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#0369a1' }}>Mastery Examination (Bonus Refund System)</h3>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Active</label>
                                <input type="checkbox" checked={productForm.examActive} onChange={e => setProductForm({...productForm, examActive: e.target.checked})} />
                            </div>
                        </div>
                        
                        <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '1.5rem' }}>
                            Add questions here. If a buyer chooses the Subscription plan and passes this exam, they earn a platform-funded refund!
                        </p>

                        {productForm.examQuestions.map((q, qIndex) => (
                            <div key={qIndex} style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '8px', border: '1px solid #bae6fd', marginBottom: '1rem', position: 'relative' }}>
                                <button type="button" onClick={() => handleRemoveQuestion(qIndex)} style={{ position: 'absolute', top: '10px', right: '10px', color: '#ef4444', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 'bold' }}>✕</button>
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={{ fontSize: '0.75rem', fontWeight: 'bold', display: 'block', marginBottom: '0.4rem' }}>Question {qIndex + 1}</label>
                                    <input type="text" value={q.question} onChange={e => handleQuestionChange(qIndex, 'question', e.target.value)} style={{ width: '100%', padding: '0.6rem', borderRadius: '4px', border: '1px solid #bae6fd' }} />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                    {q.options.map((opt, oIndex) => (
                                        <div key={oIndex} style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                                <input type="radio" name={`correct-${qIndex}`} checked={q.correctOption === oIndex} onChange={() => handleQuestionChange(qIndex, 'correctOption', oIndex)} style={{ cursor: 'pointer' }} />
                                                <span style={{ fontSize: '0.6rem', fontWeight: 'bold', color: q.correctOption === oIndex ? 'var(--secondary)' : '#94a3b8' }}>{q.correctOption === oIndex ? 'CORRECT' : 'SELECT'}</span>
                                            </div>
                                            <input type="text" placeholder={`Option ${oIndex + 1}`} value={opt} onChange={e => handleOptionChange(qIndex, oIndex, e.target.value)} style={{ flex: 1, padding: '0.4rem', border: '1px solid #e2e8f0', borderRadius: '4px', fontSize: '0.8rem' }} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}

                        <button type="button" onClick={handleAddQuestion} style={{ width: '100%', padding: '0.75rem', backgroundColor: 'white', border: '1px dashed #0284c7', color: '#0284c7', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                            + Add Mastery Question
                        </button>
                    </div>
                </div>

                {/* Right Side: Pricing & Files */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    
                    <div className="card" style={{ padding: '2rem', border: '1px solid var(--border)' }}>
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>Pricing & Assets</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div>
                                <label style={{ fontWeight: 'bold', fontSize: '0.8rem', display: 'block', marginBottom: '0.5rem' }}>Listing Price (INR)</label>
                                <input type="number" required value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border)' }} />
                            </div>
                            <div>
                                <label style={{ fontWeight: 'bold', fontSize: '0.8rem', display: 'block', marginBottom: '0.5rem' }}>Original Price (Optional Anchor)</label>
                                <input type="number" value={productForm.originalPrice} onChange={e => setProductForm({...productForm, originalPrice: e.target.value})} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border)' }} />
                            </div>

                            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
                                <label style={{ fontWeight: 'bold', fontSize: '0.8rem', display: 'block', marginBottom: '0.5rem' }}>Cover Image {isEdit && '(Optional)'}</label>
                                <input type="file" accept="image/*" required={!isEdit} onChange={e => setCoverImage(e.target.files[0])} />
                            </div>
                            <div>
                                <label style={{ fontWeight: 'bold', fontSize: '0.8rem', display: 'block', marginBottom: '0.5rem' }}>Ebook PDF {isEdit && '(Optional)'}</label>
                                <input type="file" accept=".pdf" required={!isEdit} onChange={e => setEbookFile(e.target.files[0])} />
                            </div>
                        </div>
                    </div>

                    <div style={{ position: 'sticky', top: '2rem' }}>
                        {isUploading ? (
                            <div style={{ padding: '2rem', backgroundColor: '#f8fafc', borderRadius: '12px', textAlign: 'center' }}>
                                <div style={{ fontWeight: 'bold', marginBottom: '1rem' }}>{uploadProgress}% Uploaded</div>
                                <div style={{ width: '100%', height: '8px', backgroundColor: '#e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
                                    <div style={{ width: `${uploadProgress}%`, height: '100%', backgroundColor: 'var(--primary)', transition: 'width 0.3s ease' }}></div>
                                </div>
                            </div>
                        ) : (
                            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1.25rem', fontSize: '1.1rem', fontWeight: 'bold', borderRadius: '12px' }}>
                                {isEdit ? 'Sync Changes' : 'Publish Product'}
                            </button>
                        )}
                    </div>
                </div>
            </form>
        </div>
    );
};

export default AdminUploadProduct;
