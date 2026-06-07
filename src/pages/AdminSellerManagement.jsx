import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { getServerBaseUrl, getImageUrl } from '../utils/serverConfig';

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

const ReviewModal = ({ isOpen, product, defaultExamStatus, onConfirm, onCancel }) => {
    const [quality, setQuality] = useState(5);
    const [authority, setAuthority] = useState(5);
    const [rankingWeightage, setRankingWeightage] = useState(0);
    const [examActive, setExamActive] = useState(true);

    useEffect(() => {
        if (isOpen && product) {
            setQuality(product.qualityScore || 5);
            setAuthority(product.authorityScore || 5);
            setRankingWeightage(product.visibilityWeightage || 0);
            // Use existing status for re-rates, otherwise use platform default
            setExamActive(product.isApproved ? product.examActive : (defaultExamStatus === 'active'));
        }
    }, [isOpen, product, defaultExamStatus]);

    if (!isOpen) return null;

    const trustRank = ((quality + authority) / 2).toFixed(1);

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3000, padding: '20px' }}>
            <div style={{ backgroundColor: 'white', padding: '2.5rem', borderRadius: '24px', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', border: '1px solid rgba(255,255,255,0.1)' }}>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                    <div>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f172a', margin: 0 }}>Asset Quality Audit</h2>
                        <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.25rem' }}>Reviewing <span style={{ color: 'var(--secondary)', fontWeight: '700' }}>{product?.title}</span></p>
                    </div>
                    <button onClick={onCancel} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>

                {/* Internal Dossier Viewport */}
                <div style={{ backgroundColor: '#f8fafc', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '1.25rem', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.75rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Manuscript & Meta</span>
                        <a 
                            href={`${getServerBaseUrl()}/api/admin/products/read/${product?._id}?token=${localStorage.getItem('token')}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            style={{ padding: '0.5rem 1rem', backgroundColor: '#0f172a', color: 'white', textDecoration: 'none', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '700', transition: 'opacity 0.2s' }}
                            onMouseOver={(e) => e.target.style.opacity = '0.9'}
                            onMouseOut={(e) => e.target.style.opacity = '1'}
                        >
                            Read Full Ebook
                        </a>
                    </div>

                    <div style={{ maxHeight: '200px', overflowY: 'auto', paddingRight: '10px' }}>
                        <div style={{ marginBottom: '1.25rem' }}>
                            <label style={{ fontSize: '0.7rem', fontWeight: '700', color: '#94a3b8', display: 'block', marginBottom: '0.25rem' }}>PROPOSED AUTHOR</label>
                            <span style={{ fontSize: '0.9rem', fontWeight: '700', color: '#1e293b' }}>{product?.author}</span>
                            <p style={{ margin: '0.1rem 0 0', fontSize: '0.75rem', color: '#64748b', fontStyle: 'italic' }}>{product?.authorEligibility}</p>
                        </div>

                        <div style={{ marginBottom: '1.25rem' }}>
                            <label style={{ fontSize: '0.7rem', fontWeight: '700', color: '#94a3b8', display: 'block', marginBottom: '0.25rem' }}>ABSTRACT</label>
                            <p style={{ margin: 0, fontSize: '0.85rem', lineHeight: '1.6', color: '#334155' }}>{product?.description}</p>
                        </div>

                        <div>
                            <label style={{ fontSize: '0.7rem', fontWeight: '700', color: '#94a3b8', display: 'block', marginBottom: '0.5rem' }}>MASTER_EXAM_SUITE ({product?.examQuestions?.length})</label>
                            {product?.examQuestions?.map((q, idx) => (
                                <div key={idx} style={{ marginBottom: '0.75rem', padding: '0.75rem', backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                    <p style={{ margin: '0 0 0.4rem', fontSize: '0.8rem', fontWeight: '600', color: '#1e293b' }}>{idx + 1}. {q.question}</p>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
                                        {q.options.map((opt, oIdx) => (
                                            <div key={oIdx} style={{ fontSize: '0.7rem', color: q.correctOption === oIdx ? '#059669' : '#64748b', fontWeight: q.correctOption === oIdx ? '700' : '400' }}>
                                                {String.fromCharCode(65 + oIdx)}. {opt} {q.correctOption === oIdx && '✓'}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <label style={{ fontWeight: '700', fontSize: '0.75rem', color: '#64748b' }}>CONTENT QUALITY</label>
                            <span style={{ fontWeight: '800', color: 'var(--secondary)', fontSize: '0.75rem' }}>{quality}/10</span>
                        </div>
                        <input type="range" min="0" max="10" value={quality} onChange={(e) => setQuality(parseInt(e.target.value))} style={{ width: '100%', accentColor: 'var(--secondary)', height: '4px' }} />
                    </div>
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <label style={{ fontWeight: '700', fontSize: '0.75rem', color: '#64748b' }}>AUTHOR AUTHORITY</label>
                            <span style={{ fontWeight: '800', color: 'var(--secondary)', fontSize: '0.75rem' }}>{authority}/10</span>
                        </div>
                        <input type="range" min="0" max="10" value={authority} onChange={(e) => setAuthority(parseInt(e.target.value))} style={{ width: '100%', accentColor: 'var(--secondary)', height: '4px' }} />
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem', backgroundColor: '#fdf2f2', border: '1px solid #fee2e2', borderRadius: '16px', marginBottom: '2rem' }}>
                    <div style={{ flex: 1 }}>
                        <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: '800', color: '#991b1b' }}>Mastery Examination</h4>
                        <p style={{ margin: '0.2rem 0 0', fontSize: '0.7rem', color: '#b91c1c', opacity: 0.8 }}>Enable interactive refund flow?</p>
                    </div>
                    <label className="switch">
                        <input type="checkbox" checked={examActive} onChange={(e) => setExamActive(e.target.checked)} />
                        <span className="slider round"></span>
                    </label>
                </div>

                <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #dcfce7', borderRadius: '20px', padding: '1.25rem', marginBottom: '1.5rem', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.65rem', fontWeight: '800', color: '#166534', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Projected Merit Rank</span>
                    <h3 style={{ fontSize: '2rem', fontWeight: '900', color: '#15803d', margin: '0.25rem 0' }}>{trustRank} <span style={{ fontSize: '0.9rem', opacity: 0.6 }}>/ 10</span></h3>
                </div>

                <div style={{ padding: '1.25rem', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '16px', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <label style={{ fontWeight: '800', fontSize: '0.75rem', color: '#64748b' }}>GLOBAL RANKING WEIGHTAGE</label>
                        <span style={{ fontWeight: '900', color: '#f59e0b', fontSize: '0.75rem' }}>{rankingWeightage}/100</span>
                    </div>
                    <input type="range" min="0" max="100" value={rankingWeightage} onChange={(e) => setRankingWeightage(parseInt(e.target.value))} style={{ width: '100%', accentColor: '#f59e0b', height: '4px' }} />
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.65rem', color: '#94a3b8', lineHeight: 1.4 }}>Overrides organic Trust Rank calculations and explicitly controls placement prioritization across Storefronts and Home configurations.</p>
                </div>

                {/* Sticky Action Footer */}
                <div style={{ position: 'sticky', bottom: '-2.5rem', left: 0, right: 0, padding: '1.5rem 0 0', backgroundColor: 'white', borderTop: '1px solid #f1f5f9', display: 'flex', gap: '0.75rem', zIndex: 10 }}>
                    <button onClick={onCancel} style={{ flex: 1, padding: '0.85rem', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: 'white', fontWeight: '700', color: '#64748b', cursor: 'pointer' }}>Cancel</button>
                    <button onClick={() => onConfirm(quality, authority, examActive, rankingWeightage)} style={{ flex: 2, padding: '0.85rem', borderRadius: '10px', border: 'none', backgroundColor: 'var(--secondary)', color: 'white', fontWeight: '800', cursor: 'pointer', boxShadow: '0 10px 15px -3px rgba(16, 185, 129, 0.3)' }}>Finalize & Approve</button>
                </div>
            </div>

            <style>{`
                .switch { position: relative; display: inline-block; width: 40px; height: 22px; }
                .switch input { opacity: 0; width: 0; height: 0; }
                .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #cbd5e1; transition: .4s; border-radius: 24px; }
                .slider:before { position: absolute; content: ""; height: 16px; width: 16px; left: 3px; bottom: 3px; background-color: white; transition: .4s; border-radius: 50%; }
                input:checked + .slider { background-color: #10b981; }
                input:checked + .slider:before { transform: translateX(18px); }
            `}</style>
        </div>
    );
};

const AdminSellerManagement = () => {
    const [sellerApps, setSellerApps] = useState([]);
    const [registeredSellers, setRegisteredSellers] = useState([]);
    const [products, setProducts] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // UI Settings state
    const [startSellTitle, setStartSellTitle] = useState('');
    const [startSellSubtitle, setStartSellSubtitle] = useState('');
    const [startSellContent, setStartSellContent] = useState('');
    const [platformCommission, setPlatformCommission] = useState(10);
    const [onboardingFee, setOnboardingFee] = useState(0);
    const [payoutDelayDays, setPayoutDelayDays] = useState(15);
    const [refundHandlingPercent, setRefundHandlingPercent] = useState(5);
    const [pdfMarkupPercent, setPdfMarkupPercent] = useState(20);
    const [examRefundPercent, setExamRefundPercent] = useState(50);
    const [examWaitDays, setExamWaitDays] = useState(7);
    const [masteryPassPercent, setMasteryPassPercent] = useState(80);
    const [minExamQuestions, setMinExamQuestions] = useState(5);
    const [maxExamQuestions, setMaxExamQuestions] = useState(10);
    const [defaultExamStatus, setDefaultExamStatus] = useState('active');
    const [onboardingPolicyDetails, setOnboardingPolicyDetails] = useState('');
    
    // Mail Control Settings
    const [mailEnableInvoices, setMailEnableInvoices] = useState(true);
    const [mailEnableKyc, setMailEnableKyc] = useState(true);
    const [mailEnablePayouts, setMailEnablePayouts] = useState(true);

    const [allUsersBase, setAllUsersBase] = useState([]);
    const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState(false);
    const [broadcastTarget, setBroadcastTarget] = useState('all');
    const [broadcastSubject, setBroadcastSubject] = useState('');
    const [broadcastContent, setBroadcastContent] = useState('');
    const [broadcastSpecificUsers, setBroadcastSpecificUsers] = useState([]);
    const [broadcastUserSearch, setBroadcastUserSearch] = useState('');
    const [isBroadcasting, setIsBroadcasting] = useState(false);

    // UI Modals
    const [isAppReviewModalOpen, setIsAppReviewModalOpen] = useState(false);
    const [isFreezeModalOpen, setIsFreezeModalOpen] = useState(false);
    const [isKycViewModalOpen, setIsKycViewModalOpen] = useState(false);
    const [isProductDeleteModalOpen, setIsProductDeleteModalOpen] = useState(false);
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
    const [isFeeOverrideModalOpen, setIsFeeOverrideModalOpen] = useState(false);
    const [isRevokeUserModalOpen, setIsRevokeUserModalOpen] = useState(false);
    
    const [customFeeInput, setCustomFeeInput] = useState('');
    const [targetApp, setTargetApp] = useState(null);
    const [targetUser, setTargetUser] = useState(null);
    const [targetProduct, setTargetProduct] = useState(null);
    const [viewKycData, setViewKycData] = useState(null);
    const [reviewFeedback, setReviewFeedback] = useState('');
    const [freezeMessage, setFreezeMessage] = useState('Your account has been temporarily suspended.');
    const [isSavingSettings, setIsSavingSettings] = useState(false);
    const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
    const [msgTopic, setMsgTopic] = useState('');
    const [msgContent, setMsgContent] = useState('');
    const [commLogs, setCommLogs] = useState([]);
    const [maxListingsPerSeller, setMaxListingsPerSeller] = useState(10);
    const [maxCoverSizeMB, setMaxCoverSizeMB] = useState(2);
    const [maxPdfSizeMB, setMaxPdfSizeMB] = useState(20);
    const [editRequests, setEditRequests] = useState([]);
    const [isEditAuditModalOpen, setIsEditAuditModalOpen] = useState(false);
    const [auditLogs, setAuditLogs] = useState([]);
    const [isAuditLogsModalOpen, setIsAuditLogsModalOpen] = useState(false);
    const [affiliateLinks, setAffiliateLinks] = useState([]);
    const [maxAffiliateLinksPerSeller, setMaxAffiliateLinksPerSeller] = useState(10);
    const [maxAffiliateLinksPerProduct, setMaxAffiliateLinksPerProduct] = useState(3);
    const [maxEditRequestsPerProduct, setMaxEditRequestsPerProduct] = useState(5);
    const [sellerSearch, setSellerSearch] = useState('');

    const fetchData = async () => {
        try {
            const [
                appsRes, sellersRes, productsRes, analyticsRes, 
                titleRes, subRes, contentRes, 
                commRes, onboardRes, delayRes, refundRes, 
                pdfPriceRes, refundBonusRes, waitDaysRes, passPercentRes, 
                minQRes, maxQRes, defaultExamRes, messagesRes,
                maxListingsRes, maxCoverRes, maxPdfRes, editReqRes, auditLogsRes,
                affiliateLinksRes, maxAffLinkSellerRes, maxAffLinkProdRes,
                maxEditReqRes, onboardingPolicyRes
            ] = await Promise.all([
                axios.get('/admin/seller-applications'),
                axios.get('/admin/sellers'),
                axios.get('/admin/products'),
                axios.get('/analytics/overview'),
                axios.get('/settings/start_sell_title'),
                axios.get('/settings/start_sell_subtitle'),
                axios.get('/settings/start_sell_learn_more'),
                axios.get('/settings/platform_commission'),
                axios.get('/settings/seller_onboarding_fee'),
                axios.get('/settings/payout_delay_days'),
                axios.get('/settings/payment_handling_charge_percent'),
                axios.get('/settings/pdf_markup_percent'),
                axios.get('/settings/exam_refund_percent'),
                axios.get('/settings/exam_wait_days'),
                axios.get('/settings/mastery_pass_percent'),
                axios.get('/settings/min_exam_questions'),
                axios.get('/settings/max_exam_questions'),
                axios.get('/settings/default_exam_status'),
                axios.get('/admin/messages'),
                axios.get('/settings/max_listings_per_seller'),
                axios.get('/settings/max_cover_size_mb'),
                axios.get('/settings/max_pdf_size_mb'),
                axios.get('/admin/edit-requests'),
                axios.get('/admin/audit-logs'),
                axios.get('/admin/affiliate-links'),
                axios.get('/settings/max_affiliate_links_per_seller'),
                axios.get('/settings/max_affiliate_links_per_product'),
                axios.get('/settings/max_edit_requests_per_product'),
                axios.get('/settings/onboarding_policy_details'),
                axios.get('/settings/mail_enable_invoices'),
                axios.get('/settings/mail_enable_kyc'),
                axios.get('/settings/mail_enable_payouts')
            ]);
            
            setAffiliateLinks(Array.isArray(affiliateLinksRes.data) ? affiliateLinksRes.data : []);
            setMaxAffiliateLinksPerSeller(parseInt(maxAffLinkSellerRes.data?.value) || 10);
            setMaxAffiliateLinksPerProduct(parseInt(maxAffLinkProdRes.data?.value) || 3);
            setAuditLogs(auditLogsRes.data);
            setSellerApps(appsRes.data);
            setRegisteredSellers(sellersRes.data);
            setProducts(productsRes.data);
            setAnalytics(analyticsRes.data);
            setStartSellTitle(titleRes.data.value || '');
            setStartSellSubtitle(subRes.data.value || '');
            setStartSellContent(contentRes.data.value || '');
            setPlatformCommission(commRes.data.value || 10);
            setOnboardingFee(onboardRes.data.value || 0);
            setPayoutDelayDays(delayRes.data.value || 15);
            setRefundHandlingPercent(refundRes.data.value || 5);
            setPdfMarkupPercent(pdfPriceRes.data?.value || 20);
            setExamRefundPercent(refundBonusRes.data?.value || 50);
            setExamWaitDays(waitDaysRes.data?.value || 7);
            setMasteryPassPercent(passPercentRes.data?.value || 80);
            setMinExamQuestions(minQRes.data?.value || 5);
            setMaxExamQuestions(maxQRes.data?.value || 10);
            setDefaultExamStatus(defaultExamRes.data?.value || 'active');
            setCommLogs(messagesRes.data || []);
            setMaxListingsPerSeller(maxListingsRes.data?.value || 10);
            setMaxCoverSizeMB(maxCoverRes.data?.value || 2);
            setMaxPdfSizeMB(maxPdfRes.data?.value || 20);
            setEditRequests(editReqRes.data || []);
            setMaxEditRequestsPerProduct(parseInt(maxEditReqRes.data?.value) || 5);
            setOnboardingPolicyDetails(onboardingPolicyRes.data?.value || '');
            
            // It resolves down the array index. Let's extract dynamically if we match length, but typically these are at indices 29, 30, 31.
            // Since Promise.all returned an array, let's grab the last three elements safely.
            const len = appsRes ? 29 : 29; // Not reliable, better to unpack directly if predictable, or just hit the array
            // Let's just fetch them specifically to avoid array index misalignment safely:
            const sysMails = await Promise.all([
                axios.get('/settings/mail_enable_invoices'),
                axios.get('/settings/mail_enable_kyc'),
                axios.get('/settings/mail_enable_payouts')
            ]);
            setMailEnableInvoices(sysMails[0].data?.value !== 'false');
            setMailEnableKyc(sysMails[1].data?.value !== 'false');
            setMailEnablePayouts(sysMails[2].data?.value !== 'false');
            
            const allUsersRes = await axios.get('/admin/all-users');
            setAllUsersBase(allUsersRes.data || []);
            
        } catch (err) {
            console.error(err);
            toast.error("Failed to load strategic data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSaveSettings = async () => {
        setIsSavingSettings(true);
        try {
            await Promise.all([
                axios.put('/settings/start_sell_title', { value: startSellTitle }),
                axios.put('/settings/start_sell_subtitle', { value: startSellSubtitle }),
                axios.put('/settings/start_sell_learn_more', { value: startSellContent }),
                axios.put('/settings/platform_commission', { value: platformCommission }),
                axios.put('/settings/seller_onboarding_fee', { value: onboardingFee }),
                axios.put('/settings/payout_delay_days', { value: payoutDelayDays }),
                axios.put('/settings/payment_handling_charge_percent', { value: refundHandlingPercent }),
                axios.put('/settings/pdf_markup_percent', { value: pdfMarkupPercent }),
                axios.put('/settings/exam_refund_percent', { value: examRefundPercent }),
                axios.put('/settings/exam_wait_days', { value: examWaitDays }),
                axios.put('/settings/mastery_pass_percent', { value: masteryPassPercent }),
                axios.put('/settings/min_exam_questions', { value: minExamQuestions }),
                axios.put('/settings/max_exam_questions', { value: maxExamQuestions }),
                axios.put('/settings/default_exam_status', { value: defaultExamStatus }),
                axios.put('/settings/max_listings_per_seller', { value: maxListingsPerSeller }),
                axios.put('/settings/max_cover_size_mb', { value: maxCoverSizeMB }),
                axios.put('/settings/max_pdf_size_mb', { value: maxPdfSizeMB }),
                axios.put('/settings/max_affiliate_links_per_seller', { value: maxAffiliateLinksPerSeller }),
                axios.put('/settings/max_affiliate_links_per_product', { value: maxAffiliateLinksPerProduct }),
                axios.put('/settings/max_edit_requests_per_product', { value: maxEditRequestsPerProduct }),
                axios.put('/settings/onboarding_policy_details', { value: onboardingPolicyDetails }),
                axios.put('/settings/mail_enable_invoices', { value: mailEnableInvoices }),
                axios.put('/settings/mail_enable_kyc', { value: mailEnableKyc }),
                axios.put('/settings/mail_enable_payouts', { value: mailEnablePayouts })
            ]);
            toast.success("Enterprise policy updated.");
        } catch (err) {
            toast.error("Update synchronization failed.");
        } finally {
            setIsSavingSettings(false);
        }
    };

    const handleSendMessage = async () => {
        if (!msgTopic || !msgContent) return toast.error("Topic and content required.");
        try {
            await axios.post('/admin/messages', { 
                recipientId: targetUser._id, 
                topic: msgTopic, 
                content: msgContent 
            });
            toast.success("Directive dispatched.");
            setIsMessageModalOpen(false);
            setMsgTopic('');
            setMsgContent('');
        } catch (err) {
            toast.error("Dispatch failure.");
        }
    };

    const handleReviewEdit = async (requestId, status) => {
        // Optimistic UI update: remove the request from local state immediately
        const previousRequests = [...editRequests];
        const updatedRequests = editRequests.filter(req => req._id !== requestId);
        setEditRequests(updatedRequests);
        
        try {
            await axios.put(`/admin/edit-requests/${requestId}/review`, { status, adminFeedback: reviewFeedback });
            toast.success(`Revision ${status}.`);
            setReviewFeedback('');
            
            // Re-fetch only after the UI has settled to update audit logs
            // We keep the filtered local state for the queue to prevent pop-in
            const auditRes = await axios.get('/admin/audit-logs');
            setAuditLogs(auditRes.data || []);
            
            if (updatedRequests.length === 0) {
                setIsEditAuditModalOpen(false);
            }
        } catch (err) {
            // Revert on failure
            setEditRequests(previousRequests);
            toast.error(`Review synchronization failed: ${err.response?.data?.error || err.message}`);
        }
    };

    const handleBroadcastMail = async () => {
        if (!broadcastSubject || !broadcastContent) return toast.error("Subject and content required.");
        if (broadcastTarget === 'specific' && broadcastSpecificUsers.length === 0) return toast.error("Select at least one recipient.");
        
        setIsBroadcasting(true);
        try {
            await axios.post('/admin/broadcast-mail', {
                target: broadcastTarget,
                subject: broadcastSubject,
                content: broadcastContent,
                specificUserIds: broadcastSpecificUsers
            });
            toast.success("Enterprise broadcast transmitted.");
            setIsBroadcastModalOpen(false);
            setBroadcastSubject('');
            setBroadcastContent('');
            setBroadcastSpecificUsers([]);
            fetchData();
        } catch (err) {
            toast.error(err.response?.data?.message || "Communication failure.");
        } finally {
            setIsBroadcasting(false);
        }
    };


    const handleAppReview = async (id, status) => {
        if (status === 'rejected' && (!reviewFeedback || reviewFeedback.length < 5)) {
            return toast.error("Provide rejection feedback.");
        }
        try {
            await axios.put(`/admin/seller-applications/${id}/review`, { status, adminFeedback: reviewFeedback });
            toast.success(`Application ${status}.`);
            setIsAppReviewModalOpen(false);
            setReviewFeedback('');
            fetchData();
        } catch (err) {
            toast.error("Review update failed.");
        }
    };

    const confirmFreeze = async () => {
        try {
            const nextFrozenState = !targetUser.isFrozen;
            await axios.put(`/admin/users/${targetUser._id}/freeze`, { isFrozen: nextFrozenState, frozenMessage: nextFrozenState ? freezeMessage : '' });
            toast.success(nextFrozenState ? "Account suspended." : "Account reactivated.");
            setIsFreezeModalOpen(false);
            fetchData();
        } catch (err) {
            toast.error(targetUser.isFrozen ? "Restoration failed." : "Suspension failed.");
        }
    };

    const handleRevokeSeller = async () => {
        try {
            await axios.delete(`/admin/users/${targetUser._id}`);
            toast.success("Seller account and all associated data purged.");
            setIsRevokeUserModalOpen(false);
            fetchData();
        } catch (err) {
            toast.error("Account revocation failure.");
        }
    };

    const handleApproveClick = (product) => {
        setTargetProduct(product);
        setIsReviewModalOpen(true);
    };

    const handleFinalReview = async (quality, authority, examActive, rankingWeightage) => {
        try {
            await axios.put(`/admin/products/${targetProduct._id}/approve`, { 
                qualityScore: quality, 
                authorityScore: authority,
                examActive: examActive,
                visibilityWeightage: rankingWeightage
            });
            const trust = (quality + authority) / 2;
            setProducts(products.map(p => p._id === targetProduct._id ? { ...p, isApproved: true, qualityScore: quality, authorityScore: authority, trustScore: trust, examActive: examActive, visibilityWeightage: rankingWeightage } : p));
            toast.success(`${targetProduct.title} approved with Trust Rank ${trust.toFixed(1)}`);
        } catch (err) {
            toast.error("Review synchronization failed.");
        } finally {
            setIsReviewModalOpen(false);
        }
    };

    const handleDeleteProduct = (id) => {
        setTargetProduct(id);
        setIsProductDeleteModalOpen(true);
    };

    const handleConfirmDeleteProduct = async () => {
        try {
            await axios.delete(`/admin/products/${targetProduct}`);
            setProducts(products.filter(p => p._id !== targetProduct));
            toast.success("Asset purged.");
        } catch (err) {
            toast.error("Deletion failed.");
        } finally {
            setIsProductDeleteModalOpen(false);
        }
    };

    const handleCustomFeeOverride = async () => {
        try {
            await axios.put(`/admin/users/${targetUser._id}/custom-fee`, { onboardingFeeAmount: customFeeInput });
            toast.success("Custom fee structure updated.");
            setIsFeeOverrideModalOpen(false);
            fetchData();
        } catch (err) {
            toast.error("Failed to update custom fee.");
        }
    };

    const handleDeleteAffiliateLink = async (id) => {
        if (!window.confirm("Are you sure you want to terminate this marketing track?")) return;
        try {
            await axios.delete(`/admin/affiliate-links/${id}`);
            toast.success("Affiliate track terminated.");
            fetchData();
        } catch (err) {
            toast.error("Termination failed.");
        }
    };

    const handlePurgeAllAffiliateLinks = async () => {
        if (!window.confirm("CRITICAL ACTION: This will purge ALL affiliate tracks across the entire marketplace. Clicks and sales data for these links will be lost. Proceed?")) return;
        const secondConfirm = window.prompt("Type 'PURGE' to confirm platform-wide track termination:");
        if (secondConfirm !== 'PURGE') return;

        try {
            await axios.delete('/admin/affiliate-links-purge-all');
            toast.success("Marketplace tracks purged.");
            fetchData();
        } catch (err) {
            toast.error("Purge failure.");
        }
    };

    if (loading) return <div style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>Executing initialization stack...</div>;

    const KycDetailView = ({ data }) => {
        if (!data) return null;
        return (
            <div style={{ fontSize: '0.85rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                    <div><label style={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase' }}>Full Name</label><div style={{ fontWeight: '600' }}>{data.fullName}</div></div>
                    <div><label style={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase' }}>Contact</label><div style={{ fontWeight: '600' }}>{data.phone || 'N/A'}</div></div>
                    <div><label style={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase' }}>Email</label><div style={{ fontWeight: '600' }}>{data.email}</div></div>
                    <div><label style={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase' }}>Birth Date</label><div style={{ fontWeight: '600' }}>{data.dob ? new Date(data.dob).toLocaleDateString() : 'N/A'}</div></div>
                </div>
                <div style={{ marginBottom: '1.5rem' }}><label style={{ color: '#94a3b8', fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase' }}>Address</label><div style={{ fontWeight: '600' }}>{data.address || 'N/A'}</div></div>
                
                <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '6px', marginBottom: '1.5rem' }}>
                    <h4 style={{ fontSize: '0.75rem', fontWeight: '700', marginBottom: '1rem', color: '#64748b' }}>BANK SETTLEMENT INFO</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div><label style={{ fontSize: '0.65rem' }}>Account No.</label><div style={{ fontWeight: '600' }}>{data.bankDetails?.accountNumber || 'N/A'}</div></div>
                        <div><label style={{ fontSize: '0.65rem' }}>IFSC</label><div style={{ fontWeight: '600' }}>{data.bankDetails?.ifscCode || 'N/A'}</div></div>
                        <div style={{ gridColumn: 'span 2' }}><label style={{ fontSize: '0.65rem' }}>Holder Name</label><div style={{ fontWeight: '600' }}>{data.bankDetails?.accountHolderName || 'N/A'}</div></div>
                    </div>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                    <h4 style={{ fontSize: '0.75rem', fontWeight: '700', marginBottom: '1rem', color: '#64748b' }}>IDENTITY PROOFS</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div><label style={{ fontSize: '0.65rem' }}>ID Type / Number</label><div style={{ fontWeight: '600' }}>{data.governmentId?.type?.toUpperCase()} - {data.governmentId?.number}</div></div>
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                             {data.profilePhoto && <a href={getImageUrl(data.profilePhoto)} target="_blank" rel="noreferrer" style={{ padding: '0.4rem 0.8rem', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '0.7rem', fontWeight: '700', color: '#1e293b', textDecoration: 'none' }}>View Selfie</a>}
                             {data.governmentId?.image && <a href={getImageUrl(data.governmentId.image)} target="_blank" rel="noreferrer" style={{ padding: '0.4rem 0.8rem', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '0.7rem', fontWeight: '700', color: '#1e293b', textDecoration: 'none' }}>View ID Card</a>}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: '3rem 20px', maxWidth: '1400px' }}>
            <div style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <Link to="/admin" style={{ color: '#64748b', fontSize: '0.9rem', textDecoration: 'none', display: 'block', marginBottom: '0.5rem' }}>&larr; Admin Home</Link>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: '900', color: '#1e293b' }}>Seller <span style={{ color: 'var(--secondary)' }}>Center</span></h1>
                </div>
                <div style={{ textAlign: 'right', display: 'flex', gap: '2rem', alignItems: 'flex-end' }}>
                    <div>
                        <div style={{ fontSize: '0.7rem', fontWeight: '900', color: '#64748b', textTransform: 'uppercase' }}>Governance</div>
                        <button onClick={() => setIsAuditLogsModalOpen(true)} style={{ background: 'none', border: '1px solid #e2e8f0', padding: '0.3rem 0.8rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: '700', cursor: 'pointer', marginTop: '0.2rem' }}>Audit Log</button>
                    </div>
                    <div>
                        <div style={{ fontSize: '0.7rem', fontWeight: '900', color: '#64748b', textTransform: 'uppercase' }}>Platform Profit</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: '900', color: 'var(--secondary)' }}>₹{analytics?.totalPlatformProfit?.toFixed(2) || '0.00'}</div>
                    </div>
                </div>
            </div>

            {/* Premium Sticky Navigation Bar */}
            <div style={{ 
                position: 'sticky', 
                top: '70px', 
                zIndex: 100, 
                backgroundColor: 'rgba(255,255,255,0.8)', 
                backdropFilter: 'blur(10px)', 
                margin: '0 -20px 3rem', 
                padding: '0.75rem 20px', 
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                gap: '1rem',
                overflowX: 'auto',
                scrollbarWidth: 'none'
            }}>
                <button onClick={() => document.getElementById('policy-suite').scrollIntoView({ behavior: 'smooth', block: 'center' })} className="nav-tab">Enterprise Policy</button>
                <button onClick={() => document.getElementById('ebook-assets').scrollIntoView({ behavior: 'smooth', block: 'center' })} className="nav-tab">Ebook Assets</button>
                <button onClick={() => document.getElementById('sellers-list').scrollIntoView({ behavior: 'smooth', block: 'center' })} className="nav-tab">Registered Sellers</button>
                <button onClick={() => document.getElementById('kyc-queue').scrollIntoView({ behavior: 'smooth', block: 'center' })} className="nav-tab">KYC Submissions</button>
                <button onClick={() => document.getElementById('portal-content').scrollIntoView({ behavior: 'smooth', block: 'center' })} className="nav-tab">Portal Content</button>
                
                <style>{`
                    .nav-tab {
                        padding: 0.6rem 1.25rem;
                        white-space: nowrap;
                        background: white;
                        border: 1px solid #e2e8f0;
                        border-radius: 100px;
                        font-size: 0.8rem;
                        font-weight: 700;
                        color: #64748b;
                        cursor: pointer;
                        transition: all 0.2s ease;
                    }
                    .nav-tab:hover {
                        border-color: var(--secondary);
                        color: var(--secondary);
                        background-color: #f0fdf4;
                    }
                `}</style>
            </div>

            <div id="policy-suite" style={{ backgroundColor: '#f0f9ff', borderRadius: '16px', padding: '2.5rem', border: '1px solid #bae6fd', marginBottom: '4rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h2 style={{ fontSize: '1.4rem', fontWeight: '900', color: '#0369a1', margin: 0 }}>Enterprise Policy Suite</h2>
                    {editRequests.length > 0 && (
                        <button onClick={() => setIsEditAuditModalOpen(true)} style={{ padding: '0.6rem 1.25rem', backgroundColor: '#0369a1', color: 'white', border: 'none', borderRadius: '100px', fontWeight: '800', cursor: 'pointer', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <span style={{ backgroundColor: '#bae6fd', color: '#0369a1', padding: '0.1rem 0.5rem', borderRadius: '100px', fontSize: '0.65rem' }}>{editRequests.length}</span>
                            Edit Requests
                        </button>
                    )}
                </div>
                
                {/* 1. Economics Control */}
                <div style={{ marginBottom: '3rem' }}>
                    <h3 style={{ fontSize: '0.7rem', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', marginBottom: '1.5rem', letterSpacing: '1px' }}>Global Economics</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                        <div className="setting-box-premium">
                            <label>Platform Commission (%)</label>
                            <input type="number" value={platformCommission} onChange={(e) => setPlatformCommission(e.target.value)} />
                        </div>
                        <div className="setting-box-premium">
                            <label>PDF Markup (%)</label>
                            <input type="number" value={pdfMarkupPercent} onChange={(e) => setPdfMarkupPercent(e.target.value)} placeholder="20" />
                        </div>
                        <div className="setting-box-premium">
                            <label>Onboarding Fee (₹)</label>
                            <input type="number" value={onboardingFee} onChange={(e) => setOnboardingFee(e.target.value)} />
                        </div>
                    </div>
                </div>

                {/* Automation & Comms Protocol */}
                <div style={{ marginBottom: '3rem' }}>
                    <h3 style={{ fontSize: '0.7rem', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', marginBottom: '1.5rem', letterSpacing: '1px' }}>Comms & Mail Strategy</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                        <div className="setting-box-premium" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <label style={{ marginBottom: 0 }}>Invoice Emails</label>
                                <div style={{ fontSize: '0.65rem', color: '#64748b', marginTop: '4px' }}>Auto-receipts to buyers</div>
                            </div>
                            <label className="switch">
                                <input type="checkbox" checked={mailEnableInvoices} onChange={(e) => setMailEnableInvoices(e.target.checked)} />
                                <span className="slider"></span>
                            </label>
                        </div>
                        <div className="setting-box-premium" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <label style={{ marginBottom: 0 }}>KYC Status Alerts</label>
                                <div style={{ fontSize: '0.65rem', color: '#64748b', marginTop: '4px' }}>Approve/Reject updates</div>
                            </div>
                            <label className="switch">
                                <input type="checkbox" checked={mailEnableKyc} onChange={(e) => setMailEnableKyc(e.target.checked)} />
                                <span className="slider"></span>
                            </label>
                        </div>
                        <div className="setting-box-premium" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <label style={{ marginBottom: 0 }}>Payout & Debt Alerts</label>
                                <div style={{ fontSize: '0.65rem', color: '#64748b', marginTop: '4px' }}>Debt enforcement drops</div>
                            </div>
                            <label className="switch">
                                <input type="checkbox" checked={mailEnablePayouts} onChange={(e) => setMailEnablePayouts(e.target.checked)} />
                                <span className="slider"></span>
                            </label>
                        </div>
                    </div>
                </div>

                {/* 2. Refund & Mastery Protocol */}
                <div style={{ marginBottom: '3rem' }}>
                    <h3 style={{ fontSize: '0.7rem', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', marginBottom: '1.5rem', letterSpacing: '1px' }}>Refund & Mastery Protocol</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                        <div className="setting-box-premium">
                            <label>Refund Processing Charge (%)</label>
                            <input type="number" value={refundHandlingPercent} onChange={(e) => setRefundHandlingPercent(e.target.value)} />
                        </div>
                        <div className="setting-box-premium">
                            <label>Exam Refund Bonus (%)</label>
                            <input type="number" value={examRefundPercent} onChange={(e) => setExamRefundPercent(e.target.value)} />
                        </div>
                        <div className="setting-box-premium">
                            <label>Max Revs/Product</label>
                            <input type="number" value={maxEditRequestsPerProduct} onChange={(e) => setMaxEditRequestsPerProduct(e.target.value)} />
                        </div>
                        <div className="setting-box-premium">
                            <label>Exam Wait Period (Days)</label>
                            <input type="number" value={examWaitDays} onChange={(e) => setExamWaitDays(e.target.value)} />
                        </div>
                        <div className="setting-box-premium">
                            <label>Mastery Passing (%)</label>
                            <input type="number" value={masteryPassPercent} onChange={(e) => setMasteryPassPercent(e.target.value)} />
                        </div>
                        <div className="setting-box-premium">
                            <label>Min Exam Questions</label>
                            <input type="number" value={minExamQuestions} onChange={(e) => setMinExamQuestions(e.target.value)} />
                        </div>
                        <div className="setting-box-premium">
                            <label>Max Exam Questions</label>
                            <input type="number" value={maxExamQuestions} onChange={(e) => setMaxExamQuestions(e.target.value)} />
                        </div>
                    </div>
                </div>

                {/* 3. Strategic Resource Limits */}
                <div style={{ marginBottom: '3rem' }}>
                    <h3 style={{ fontSize: '0.7rem', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', marginBottom: '1.5rem', letterSpacing: '1px' }}>Strategic Resource Limits</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                        <div className="setting-box-premium">
                            <label>Max Ebook Listings / Seller</label>
                            <input type="number" value={maxListingsPerSeller} onChange={(e) => setMaxListingsPerSeller(e.target.value)} />
                        </div>
                        <div className="setting-box-premium">
                            <label>Max Cover Image Size (MB)</label>
                            <input type="number" value={maxCoverSizeMB} onChange={(e) => setMaxCoverSizeMB(e.target.value)} />
                        </div>
                        <div className="setting-box-premium">
                            <label>Max PDF Manuscript Size (MB)</label>
                            <input type="number" value={maxPdfSizeMB} onChange={(e) => setMaxPdfSizeMB(e.target.value)} />
                        </div>
                        <div className="setting-box-premium">
                            <label>Max Affiliate Links / Seller</label>
                            <input type="number" value={maxAffiliateLinksPerSeller} onChange={(e) => setMaxAffiliateLinksPerSeller(e.target.value)} />
                        </div>
                        <div className="setting-box-premium">
                            <label>Max Affiliate Links / Product</label>
                            <input type="number" value={maxAffiliateLinksPerProduct} onChange={(e) => setMaxAffiliateLinksPerProduct(e.target.value)} />
                        </div>
                    </div>
                </div>

                {/* 4. Marketplace Policy */}
                <div style={{ marginBottom: '3rem' }}>
                    <h3 style={{ fontSize: '0.7rem', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', marginBottom: '1.5rem', letterSpacing: '1px' }}>Marketplace Strategy</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div className="setting-box-premium">
                            <label>Payout Cycle (Days)</label>
                            <input type="number" value={payoutDelayDays} onChange={(e) => setPayoutDelayDays(e.target.value)} />
                        </div>
                        <div className="setting-box-premium">
                            <label>Default Exam Status</label>
                            <select value={defaultExamStatus} onChange={(e) => setDefaultExamStatus(e.target.value)}>
                                <option value="active">Always Active</option>
                                <option value="inactive">Pending Admin Activation</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* 5. Legal & Documentation */}
                <div style={{ marginBottom: '3rem' }}>
                    <h3 style={{ fontSize: '0.7rem', fontWeight: '900', color: '#64748b', textTransform: 'uppercase', marginBottom: '1.5rem', letterSpacing: '1px' }}>Legal & Onboarding Documentation</h3>
                    <div className="setting-box-premium">
                        <label>Onboarding Policy Modal (HTML Allowed)</label>
                        <textarea 
                            value={onboardingPolicyDetails} 
                            onChange={(e) => setOnboardingPolicyDetails(e.target.value)} 
                            placeholder="Leave empty to use the system default policy content..."
                            style={{ width: '100%', minHeight: '150px', padding: '1rem', borderRadius: '8px', border: '1px solid #bae6fd', fontSize: '0.85rem', outline: 'none', resize: 'vertical' }}
                        />
                        <p style={{ fontSize: '0.65rem', color: '#0369a1', marginTop: '0.5rem', fontStyle: 'italic' }}>Note: If left empty, the platform will display the default 15/18/30/37 day policy breakdown to all sellers.</p>
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button onClick={handleSaveSettings} disabled={isSavingSettings} className="btn btn-primary" style={{ padding: '1rem 3rem', borderRadius: '100px', fontWeight: '900' }}>
                        {isSavingSettings ? 'Synchronizing Policy...' : 'Commit Enterprise Changes'}
                    </button>
                </div>
            </div>

            {/* Ebook Management Table */}
            <div id="ebook-assets" style={{ backgroundColor: 'white', borderRadius: '12px', padding: '2rem', border: '1px solid var(--border)', boxShadow: 'var(--shadow)', marginBottom: '4rem', scrollMarginTop: '150px' }}>
                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', color: 'var(--primary)', fontWeight: '800' }}>Ebook Assets & Quality Control</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: '2px solid var(--border)' }}>
                                <th style={{ padding: '1rem' }}>Product</th>
                                <th style={{ padding: '1rem' }}>Seller</th>
                                <th style={{ padding: '1rem' }}>Trust Score</th>
                                <th style={{ padding: '1rem' }}>Exam</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(p => (
                                <tr key={p._id} style={{ borderBottom: '1px solid var(--border)', backgroundColor: (p.isApproved ? 'transparent' : '#fff9eb') }}>
                                    <td style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{ width: '40px', height: '55px', backgroundColor: '#eee', borderRadius: '4px', overflow: 'hidden' }}>
                                            <img src={getImageUrl(p.coverImage)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: '700', color: 'var(--primary)' }}>{p.title}</div>
                                            {!p.isApproved && <div style={{ display: 'inline-block', backgroundColor: '#fef3c7', color: '#92400e', fontSize: '0.6rem', fontWeight: '800', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>PENDING</div>}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ fontWeight: '600', fontSize: '0.8rem' }}>{p.seller?.name || 'Platform'}</div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <div style={{ width: '25px', height: '25px', borderRadius: '50%', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: '900' }}>{p.trustScore?.toFixed(1) || '0'}</div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ fontSize: '0.7rem', fontWeight: '900', color: p.examActive ? '#10b981' : '#64748b' }}>{p.examActive ? 'ACTIVE' : 'OFF'}</div>
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                                            <button onClick={() => handleApproveClick(p)} style={{ color: p.isApproved ? 'var(--gray)' : 'var(--secondary)', background: 'none', fontWeight: '800', border: 'none', cursor: 'pointer', fontSize: '0.8rem' }}>{p.isApproved ? 'Re-Rate' : 'Review'}</button>
                                            <button onClick={() => handleDeleteProduct(p._id)} style={{ color: '#ff4444', background: 'none', fontWeight: 'bold', border: 'none', cursor: 'pointer', fontSize: '0.8rem' }}>Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(400px, 1fr) 400px', gap: '2.5rem' }}>
                {/* Users & KYC Submissions */}
                <div>
                     <div id="sellers-list" style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', marginBottom: '3rem', scrollMarginTop: '150px' }}>
                        <div style={{ padding: '1.25rem', backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ fontSize: '0.9rem', fontWeight: '700', margin: 0 }}>Registered Marketplace Sellers</h3>
                            <div style={{ position: 'relative', width: '250px' }}>
                                <input 
                                    type="text" 
                                    placeholder="Search by name or email..." 
                                    value={sellerSearch}
                                    onChange={(e) => setSellerSearch(e.target.value)}
                                    style={{ 
                                        width: '100%', 
                                        padding: '0.5rem 1rem', 
                                        borderRadius: '100px', 
                                        border: '1px solid #e2e8f0', 
                                        fontSize: '0.75rem', 
                                        outline: 'none',
                                        transition: 'all 0.2s'
                                    }}
                                    onFocus={(e) => e.target.style.borderColor = 'var(--secondary)'}
                                    onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                                />
                            </div>
                        </div>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                            <thead style={{ backgroundColor: '#f9fafb', textAlign: 'left' }}>
                                <tr><th style={{ padding: '1rem' }}>Identity</th><th style={{ padding: '1rem' }}>KYC</th><th style={{ padding: '1rem', textAlign: 'right' }}>Management</th></tr>
                            </thead>
                            <tbody>
                                {registeredSellers
                                    .filter(s => 
                                        (s.name || '').toLowerCase().includes(sellerSearch.toLowerCase()) || 
                                        (s.email || '').toLowerCase().includes(sellerSearch.toLowerCase())
                                    )
                                    .map(s => (
                                        <tr key={s._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <td style={{ padding: '1rem' }}>
                                                <div style={{ fontWeight: '700' }}>{s.name}</div>
                                                <div style={{ color: '#64748b', fontSize: '0.75rem' }}>{s.email}</div>
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                <button onClick={() => { setViewKycData(s.kyc); setIsKycViewModalOpen(true); }} style={{ background: 'none', border: '1px solid #e2e8f0', padding: '0.4rem 0.8rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.75rem' }}>Verify Dossier</button>
                                            </td>
                                            <td style={{ padding: '1rem', textAlign: 'right' }}>
                                                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                                                    <button onClick={() => { setTargetUser(s); setCustomFeeInput(s.onboardingFeeAmount || ''); setIsFeeOverrideModalOpen(true); }} style={{ color: '#8b5cf6', background: 'none', border: 'none', fontWeight: '800', cursor: 'pointer', fontSize: '0.75rem' }}>Set Fee</button>
                                                    <button onClick={() => { setTargetUser(s); setIsMessageModalOpen(true); }} style={{ color: 'var(--secondary)', background: 'none', border: 'none', fontWeight: '800', cursor: 'pointer', fontSize: '0.75rem' }}>Message</button>
                                                    <button onClick={() => { setTargetUser(s); setFreezeMessage(s.isFrozen ? '' : 'Your account has been temporarily suspended.'); setIsFreezeModalOpen(true); }} style={{ color: s.isFrozen ? '#10b981' : '#ef4444', background: 'none', border: 'none', fontWeight: '800', cursor: 'pointer', fontSize: '0.75rem' }}>{s.isFrozen ? 'Reactivate' : 'Suspend'}</button>
                                                    <button onClick={() => { setTargetUser(s); setIsRevokeUserModalOpen(true); }} style={{ color: '#ef4444', backgroundColor: '#fef2f2', border: 'none', borderRadius: '4px', padding: '0.4rem 0.6rem', fontWeight: '800', cursor: 'pointer', fontSize: '0.7rem' }}>Revoke</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                {registeredSellers.filter(s => (s.name || '').toLowerCase().includes(sellerSearch.toLowerCase()) || (s.email || '').toLowerCase().includes(sellerSearch.toLowerCase())).length === 0 && (
                                    <tr><td colSpan="3" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>No matching authors found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div id="kyc-queue" style={{ border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', scrollMarginTop: '150px' }}>
                        <div style={{ padding: '1.25rem', backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}><h3 style={{ fontSize: '0.9rem', fontWeight: '700' }}>New KYC Submissions</h3></div>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                            <tbody>
                                {sellerApps.filter(a => a.status === 'submitted' || a.status === 'under_review').map(app => (
                                    <tr key={app._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '1.25rem', fontWeight: '600' }}>{app.fullName} ({app.email})</td>
                                        <td style={{ padding: '1.25rem', textAlign: 'right' }}>
                                            <button onClick={() => { setTargetApp(app); setIsAppReviewModalOpen(true); }} style={{ padding: '0.5rem 1.25rem', backgroundColor: '#1e293b', color: 'white', borderRadius: '6px', border: 'none', fontWeight: '700', cursor: 'pointer' }}>Review App</button>
                                        </td>
                                    </tr>
                                ))}
                                {sellerApps.filter(a => a.status === 'submitted' || a.status === 'under_review').length === 0 && <tr><td style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>No pending applications.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Marketplace Content */}
                <div id="portal-content" style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '2rem', scrollMarginTop: '150px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h2 style={{ fontSize: '1.1rem', fontWeight: '900', margin: 0 }}>Seller Portal Content</h2>
                        <button 
                            onClick={handleSaveSettings} 
                            disabled={isSavingSettings}
                            style={{ padding: '0.6rem 1.5rem', backgroundColor: 'var(--secondary)', color: 'white', borderRadius: '100px', border: 'none', fontWeight: '800', cursor: 'pointer', fontSize: '0.8rem' }}
                        >
                            {isSavingSettings ? 'Synchronizing...' : 'Update Narrative'}
                        </button>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div><label style={{ fontSize: '0.65rem', fontWeight: '800' }}>Hero Title</label><input type="text" value={startSellTitle} onChange={(e) => setStartSellTitle(e.target.value)} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }} /></div>
                        <div><label style={{ fontSize: '0.65rem', fontWeight: '800' }}>Subtitle</label><input type="text" value={startSellSubtitle} onChange={(e) => setStartSellSubtitle(e.target.value)} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }} /></div>
                        <div><label style={{ fontSize: '0.65rem', fontWeight: '800' }}>Onboarding Guide (HTML)</label><textarea value={startSellContent} onChange={(e) => setStartSellContent(e.target.value)} style={{ width: '100%', minHeight: '300px', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '0.85rem' }} /></div>
                    </div>
                </div>
            </div>

            {/* Governance Audit Log Modal */}
            {isAuditLogsModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.4)', backdropFilter: 'blur(8px)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <div style={{ backgroundColor: '#ffffff', width: '100%', maxWidth: '600px', borderRadius: '16px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', overflow: 'hidden' }}>
                        <div style={{ padding: '2rem', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', margin: 0 }}>Enterprise Governance Log</h3>
                            <button onClick={() => setIsAuditLogsModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#94a3b8' }}>&times;</button>
                        </div>
                        <div style={{ padding: '0', maxHeight: '60vh', overflowY: 'auto' }}>
                            {auditLogs.length === 0 ? (
                                <div style={{ padding: '4rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>No historical entries found.</div>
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
                                                <div style={{ fontSize: '0.65rem', color: '#94a3b8', marginTop: '0.5rem', display: 'flex', gap: '1rem' }}>
                                                    <span>{log.seller?.name || 'Platform'}</span>
                                                    <span>{new Date(log.createdAt).toLocaleString()}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div style={{ padding: '1.5rem 2rem', backgroundColor: '#f9fafb', textAlign: 'right' }}>
                            <button onClick={() => setIsAuditLogsModalOpen(false)} style={{ padding: '0.6rem 1.5rem', backgroundColor: '#111827', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '700', cursor: 'pointer', fontSize: '0.8rem' }}>Close Trail</button>
                        </div>
                    </div>
                </div>
            )}
            {isEditAuditModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <div style={{ backgroundColor: 'white', width: '100%', maxWidth: '800px', borderRadius: '12px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', overflow: 'hidden' }}>
                        <div style={{ padding: '2rem', backgroundColor: '#f8fafc', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0 }}>Strategic Asset Revisions</h3>
                                <p style={{ fontSize: '0.85rem', color: '#64748b', margin: 0 }}>Reviewing {editRequests.length} pending shifts</p>
                            </div>
                            <button onClick={() => setIsEditAuditModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#94a3b8' }}>&times;</button>
                        </div>
                        <div style={{ padding: '2.5rem', maxHeight: '70vh', overflowY: 'auto' }}>
                             <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                                {editRequests.map(er => (
                                    <div key={er._id} style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '1.5rem', backgroundColor: '#ffffff' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid #f3f4f6' }}>
                                            <div style={{ display: 'flex', gap: '1.5rem' }}>
                                                <div>
                                                    <span style={{ fontSize: '0.65rem', fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase', display: 'block', marginBottom: '0.25rem' }}>Product</span>
                                                    <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#111827' }}>{er.product?.title}</span>
                                                </div>
                                                <div>
                                                    <span style={{ fontSize: '0.65rem', fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase', display: 'block', marginBottom: '0.25rem' }}>Seller</span>
                                                    <span style={{ fontSize: '0.9rem', fontWeight: '600', color: '#111827' }}>{er.seller?.name}</span>
                                                </div>
                                            </div>
                                            <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{new Date(er.createdAt).toLocaleDateString()}</div>
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2rem', marginBottom: '1.5rem' }}>
                                            <div style={{ padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '6px' }}>
                                                <span style={{ fontSize: '0.65rem', fontWeight: '700', color: '#374151', textTransform: 'uppercase', display: 'block', marginBottom: '0.75rem' }}>Proposed Changes</span>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                    {er.requestedChanges.title && <div style={{ fontSize: '0.85rem' }}>Title: <span style={{ fontWeight: '600' }}>{er.requestedChanges.title}</span></div>}
                                                    {er.requestedChanges.price && <div style={{ fontSize: '0.85rem' }}>Price: <span style={{ fontWeight: '600' }}>₹{er.requestedChanges.price}</span></div>}
                                                </div>
                                            </div>
                                            <div>
                                                <span style={{ fontSize: '0.65rem', fontWeight: '700', color: '#374151', textTransform: 'uppercase', display: 'block', marginBottom: '0.75rem' }}>Seller Rationale</span>
                                                <p style={{ fontSize: '0.85rem', color: '#4b5563', margin: 0, fontStyle: 'italic' }}>"{er.changeDescription}"</p>
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                                            <button onClick={() => handleReviewEdit(er._id, 'approved')} style={{ padding: '0.6rem 1.25rem', backgroundColor: '#111827', color: 'white', border: 'none', borderRadius: '4px', fontWeight: '600', cursor: 'pointer', fontSize: '0.85rem' }}>Approve Changes</button>
                                            <button onClick={() => handleReviewEdit(er._id, 'rejected')} style={{ padding: '0.6rem 1.25rem', backgroundColor: 'transparent', color: '#ef4444', border: '1px solid #fee2e2', borderRadius: '4px', fontWeight: '600', cursor: 'pointer', fontSize: '0.85rem' }}>Reject</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div style={{ padding: '1.5rem', backgroundColor: '#f8fafc', borderTop: '1px solid #e5e7eb', textAlign: 'right' }}>
                            <button onClick={() => setIsEditAuditModalOpen(false)} style={{ padding: '0.6rem 1.5rem', backgroundColor: 'white', border: '1px solid #e2e8f0', borderRadius: '6px', fontWeight: '700', cursor: 'pointer' }}>Close Audit</button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .setting-box-premium {
                    background-color: white;
                    padding: 1.25rem;
                    border-radius: 12px;
                    border: 1px solid #e2e8f0;
                    box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
                }
                .setting-box-premium label {
                    display: block;
                    font-size: 0.65rem;
                    font-weight: 900;
                    color: #64748b;
                    text-transform: uppercase;
                    margin-bottom: 0.75rem;
                    letter-spacing: 0.5px;
                }
                .setting-box-premium input, .setting-box-premium select {
                    width: 100%;
                    border: 1px solid #f1f5f9;
                    background-color: #f8fafc;
                    padding: 0.6rem;
                    border-radius: 8px;
                    font-size: 1.1rem;
                    font-weight: 800;
                    color: var(--primary);
                    outline: none;
                }
            `}</style>

            <ReviewModal isOpen={isReviewModalOpen} product={targetProduct} defaultExamStatus={defaultExamStatus} onConfirm={handleFinalReview} onCancel={() => setIsReviewModalOpen(false)} />
            
            <ConfirmModal 
                isOpen={isProductDeleteModalOpen} title="Purge Asset?" message="Delete this ebook permanently?" 
                onConfirm={handleConfirmDeleteProduct} onCancel={() => setIsProductDeleteModalOpen(false)} confirmText="Delete Asset"
            />

            {/* KYC & Application Modals (Reuse existing) */}
            {isKycViewModalOpen && viewKycData && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ backgroundColor: 'white', width: '600px', padding: '2.5rem', borderRadius: '12px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Seller Profile Dossier</h3>
                            <button onClick={() => setIsKycViewModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
                        </div>
                        <KycDetailView data={viewKycData} />
                        <button onClick={() => setIsKycViewModalOpen(false)} style={{ width: '100%', padding: '0.8rem', backgroundColor: '#f1f5f9', borderRadius: '6px', border: 'none', fontWeight: '700', cursor: 'pointer', marginTop: '1rem' }}>Close Profile</button>
                    </div>
                </div>
            )}

            {isAppReviewModalOpen && targetApp && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ backgroundColor: 'white', width: '600px', padding: '2.5rem', borderRadius: '12px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '1.5rem' }}>Comprehensive Application Review</h3>
                        <KycDetailView data={targetApp} />
                        <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid #e2e8f0' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: '800', display: 'block', marginBottom: '0.75rem' }}>Reviewer Feedback</label>
                            <textarea value={reviewFeedback} onChange={(e) => setReviewFeedback(e.target.value)} placeholder="Decision rationale..." style={{ width: '100%', height: '80px', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '0.85rem' }} />
                        </div>
                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                            <button onClick={() => handleAppReview(targetApp._id, 'approved')} style={{ flex: 1, padding: '0.75rem', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' }}>Approve</button>
                            <button onClick={() => handleAppReview(targetApp._id, 'rejected')} style={{ flex: 1, padding: '0.75rem', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' }}>Reject</button>
                            <button onClick={() => setIsAppReviewModalOpen(false)} style={{ padding: '0.75rem 1.5rem', background: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}

            {isFreezeModalOpen && targetUser && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ backgroundColor: 'white', width: '400px', padding: '2rem', borderRadius: '8px' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: targetUser.isFrozen ? '#10b981' : '#ef4444', marginBottom: '1rem' }}>
                            {targetUser.isFrozen ? 'Restore Account Access' : 'Account Suspension'}
                        </h3>
                        <p style={{ fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                            {targetUser.isFrozen ? `Restore full marketplace privileges for ` : `Restrict marketplace access for `}
                            <strong>{targetUser.name}</strong>.
                        </p>
                        {!targetUser.isFrozen && (
                            <textarea value={freezeMessage} onChange={(e) => setFreezeMessage(e.target.value)} placeholder="Reason for suspension..." style={{ width: '100%', height: '80px', padding: '0.5rem', border: '1px solid #e2e8f0', borderRadius: '4px', marginBottom: '1.5rem' }} />
                        )}
                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <button onClick={confirmFreeze} style={{ flex: 1, padding: '0.6rem', backgroundColor: targetUser.isFrozen ? '#10b981' : '#ef4444', color: 'white', border: 'none', borderRadius: '4px', fontWeight: '700' }}>
                                {targetUser.isFrozen ? 'Confirm Reactivation' : 'Confirm Suspension'}
                            </button>
                            <button onClick={() => setIsFreezeModalOpen(false)} style={{ padding: '0.6rem 1rem', background: '#f1f5f9', border: 'none', borderRadius: '4px' }}>Abort</button>
                        </div>
                    </div>
                </div>
            )}

            {isFeeOverrideModalOpen && targetUser && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ backgroundColor: 'white', width: '400px', padding: '2rem', borderRadius: '8px' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#8b5cf6', marginBottom: '1rem' }}>Override Onboarding Fee</h3>
                        <p style={{ fontSize: '0.85rem', marginBottom: '1.5rem' }}>Set a custom exact fee configuration for <strong>{targetUser.name}</strong>. This overrides global policies.</p>
                        
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ fontSize: '0.7rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '0.5rem' }}>Custom Fee Amount (Rs)</label>
                            <input 
                                type="number" 
                                value={customFeeInput} 
                                onChange={(e) => setCustomFeeInput(e.target.value)} 
                                placeholder="e.g. 1000" 
                                style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '1rem', fontWeight: '700' }} 
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <button onClick={handleCustomFeeOverride} style={{ flex: 1, padding: '0.6rem', backgroundColor: '#8b5cf6', color: 'white', border: 'none', borderRadius: '4px', fontWeight: '700', cursor: 'pointer' }}>Update Target</button>
                            <button onClick={() => setIsFeeOverrideModalOpen(false)} style={{ padding: '0.6rem 1rem', background: '#f1f5f9', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}

            {isBroadcastModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.5)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                    <div style={{ backgroundColor: 'white', width: '100%', maxWidth: '600px', padding: '2.5rem', borderRadius: '12px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1.5rem', color: '#1e293b' }}>Global Mail Broadcast</h3>
                        
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: '800', display: 'block', marginBottom: '0.5rem', color: '#64748b' }}>Target Audience</label>
                            <select value={broadcastTarget} onChange={(e) => setBroadcastTarget(e.target.value)} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '0.9rem' }}>
                                <option value="all">Entire Platform (All Users & Sellers)</option>
                                <option value="customers">Customers Only (No storefronts)</option>
                                <option value="sellers">Marketplace Sellers Only</option>
                                <option value="specific">Targeted Manual Selection...</option>
                            </select>
                        </div>

                        {broadcastTarget === 'specific' && (
                            <div style={{ marginBottom: '1.5rem', padding: '1rem', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
                                <label style={{ fontSize: '0.75rem', fontWeight: '800', display: 'block', marginBottom: '0.5rem', color: '#64748b' }}>Search & Select Target Users</label>
                                <input 
                                    type="text" 
                                    placeholder="Search by name or email..." 
                                    value={broadcastUserSearch}
                                    onChange={(e) => setBroadcastUserSearch(e.target.value)}
                                    style={{ width: '100%', padding: '0.6rem', marginBottom: '1rem', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                                />
                                <div style={{ maxHeight: '150px', overflowY: 'auto', border: '1px solid #e2e8f0', padding: '0.5rem', borderRadius: '4px', backgroundColor: 'white' }}>
                                    {allUsersBase.filter(u => `${u.name} ${u.email}`.toLowerCase().includes(broadcastUserSearch.toLowerCase())).map(u => (
                                        <label key={u._id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                                            <input 
                                                type="checkbox" 
                                                checked={broadcastSpecificUsers.includes(u._id)}
                                                onChange={(e) => {
                                                    if (e.target.checked) setBroadcastSpecificUsers([...broadcastSpecificUsers, u._id]);
                                                    else setBroadcastSpecificUsers(broadcastSpecificUsers.filter(id => id !== u._id));
                                                }}
                                                style={{ cursor: 'pointer' }}
                                            />
                                            <span>{u.name} <span style={{color: '#64748b'}}>({u.email})</span> - <span style={{ color: '#94a3b8', fontSize: '0.7rem', textTransform: 'uppercase' }}>{u.role}</span></span>
                                        </label>
                                    ))}
                                    {allUsersBase.filter(u => `${u.name} ${u.email}`.toLowerCase().includes(broadcastUserSearch.toLowerCase())).length === 0 && <span style={{fontSize: '0.7rem', color: '#64748b'}}>No target agents found matching queries.</span>}
                                </div>
                            </div>
                        )}

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: '800', display: 'block', marginBottom: '0.5rem', color: '#64748b' }}>Subject Line</label>
                            <input value={broadcastSubject} onChange={(e) => setBroadcastSubject(e.target.value)} placeholder="System Update: Important Architecture Upgrade" style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }} />
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <label style={{ fontSize: '0.75rem', fontWeight: '800', display: 'block', marginBottom: '0.5rem', color: '#64748b' }}>Message Body (Simple text or Basic HTML)</label>
                            <textarea value={broadcastContent} onChange={(e) => setBroadcastContent(e.target.value)} placeholder="Dear members..." style={{ width: '100%', height: '150px', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '0.85rem' }} />
                        </div>

                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <button onClick={handleBroadcastMail} disabled={isBroadcasting} style={{ flex: 1, padding: '0.8rem', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: isBroadcasting ? 'wait' : 'pointer', fontSize: '0.9rem' }}>{isBroadcasting ? 'Transmitting To Mailservers...' : 'Dispatch Broadcast'}</button>
                            <button onClick={() => setIsBroadcastModalOpen(false)} style={{ padding: '0.8rem 1.5rem', background: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}
                <div style={{ marginTop: '5rem', borderTop: '2px solid #f1f5f9', paddingTop: '4rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: '900', color: '#1e293b', margin: 0 }}>Enterprise Communication Logs</h2>
                        <button onClick={() => setIsBroadcastModalOpen(true)} style={{ padding: '0.7rem 1.5rem', backgroundColor: '#3b82f6', color: 'white', borderRadius: '8px', border: 'none', fontWeight: '800', cursor: 'pointer', boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.2)' }}>New Mail Broadcast</button>
                    </div>
                    <div style={{ backgroundColor: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden shadow' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                            <thead style={{ backgroundColor: '#f8fafc', textAlign: 'left' }}>
                                <tr>
                                    <th style={{ padding: '1.25rem', color: '#64748b', fontSize: '0.65rem', fontWeight: '800', textTransform: 'uppercase' }}>Recipient</th>
                                    <th style={{ padding: '1.25rem', color: '#64748b', fontSize: '0.65rem', fontWeight: '800', textTransform: 'uppercase' }}>Directive Topic</th>
                                    <th style={{ padding: '1.25rem', color: '#64748b', fontSize: '0.65rem', fontWeight: '800', textTransform: 'uppercase' }}>Sent Date</th>
                                    <th style={{ padding: '1.25rem', color: '#64748b', fontSize: '0.65rem', fontWeight: '800', textTransform: 'uppercase', textAlign: 'right' }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {commLogs.map(log => (
                                    <tr key={log._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '1.25rem' }}>
                                            <div style={{ fontWeight: '700' }}>{log.recipient?.name || 'Seller'}</div>
                                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{log.recipient?.email}</div>
                                        </td>
                                        <td style={{ padding: '1.25rem' }}>
                                            <div style={{ fontWeight: '600', color: 'var(--secondary)', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '0.25rem' }}>{log.topic}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#475569', maxWidth: '400px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{log.content}</div>
                                        </td>
                                        <td style={{ padding: '1.25rem', color: '#64748b' }}>{new Date(log.createdAt).toLocaleDateString()}</td>
                                        <td style={{ padding: '1.25rem', textAlign: 'right' }}>
                                            {log.isAcknowledged ? (
                                                <div style={{ color: '#10b981', fontWeight: '800', fontSize: '0.65rem' }}>ACKNOWLEDGED • {new Date(log.acknowledgedAt).toLocaleDateString()}</div>
                                            ) : <div style={{ color: '#94a3b8', fontWeight: '700', fontSize: '0.65rem' }}>PENDING RECEIPT</div>}
                                        </td>
                                    </tr>
                                ) )}
                                {commLogs.length === 0 && <tr><td colSpan="4" style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>No communication history found.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>

                {isMessageModalOpen && targetUser && (
                    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ backgroundColor: 'white', width: '500px', padding: '2.5rem', borderRadius: '16px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: '900', color: 'var(--primary)', marginBottom: '0.5rem' }}>Direct Directive</h3>
                            <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '2rem' }}>Messaging <strong style={{ color: 'var(--secondary)' }}>{targetUser.name}</strong></p>
                            
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ fontSize: '0.65rem', fontWeight: '900', color: '#94a3b8', textTransform: 'uppercase', display: 'block', marginBottom: '0.5rem' }}>Subject / Topic</label>
                                <input value={msgTopic} onChange={(e) => setMsgTopic(e.target.value)} placeholder="Compliance / Warning / Support" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                            </div>
                            
                            <div style={{ marginBottom: '2rem' }}>
                                <label style={{ fontSize: '0.65rem', fontWeight: '900', color: '#94a3b8', textTransform: 'uppercase', display: 'block', marginBottom: '0.5rem' }}>Directive Content</label>
                                <textarea value={msgContent} onChange={(e) => setMsgContent(e.target.value)} placeholder="Detail your directive..." style={{ width: '100%', height: '120px', padding: '0.75rem', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.85rem' }} />
                            </div>

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button onClick={handleSendMessage} style={{ flex: 2, padding: '0.8rem', backgroundColor: 'var(--secondary)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '800', cursor: 'pointer' }}>Dispatch Message</button>
                                <button onClick={() => setIsMessageModalOpen(false)} style={{ flex: 1, padding: '0.8rem', backgroundColor: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}>Cancel</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Marketplace Affiliate Intelligence */}
                <div style={{ marginTop: '5rem', borderTop: '2px solid #f1f5f9', paddingTop: '4rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                        <div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: '900', color: '#1e293b', margin: 0 }}>Marketplace Affiliate Intelligence</h2>
                            <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>Global referral audit across {affiliateLinks.length} tactical tracks.</p>
                        </div>
                        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                            <button 
                                onClick={handlePurgeAllAffiliateLinks}
                                style={{ padding: '0.5rem 1rem', backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fee2e2', borderRadius: '6px', fontSize: '0.7rem', fontWeight: '800', cursor: 'pointer', marginRight: '1rem' }}>
                                PURGE ALL TRACKS
                            </button>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '0.6rem', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Global Clicks</div>
                                <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#1e293b' }}>{affiliateLinks.reduce((sum, l) => sum + (l.clicks || 0), 0)}</div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '0.6rem', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase' }}>Conversion Revenue</div>
                                <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#10b981' }}>₹{affiliateLinks.reduce((sum, l) => sum + (l.totalRev || 0), 0).toLocaleString()}</div>
                            </div>
                        </div>
                    </div>
                    
                    <div style={{ backgroundColor: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                            <thead style={{ backgroundColor: '#f8fafc', textAlign: 'left' }}>
                                <tr>
                                    <th style={{ padding: '1.25rem', color: '#64748b', fontSize: '0.65rem', fontWeight: '800', textTransform: 'uppercase' }}>Seller / Campaign</th>
                                    <th style={{ padding: '1.25rem', color: '#64748b', fontSize: '0.65rem', fontWeight: '800', textTransform: 'uppercase' }}>Target Asset</th>
                                    <th style={{ padding: '1.25rem', color: '#64748b', fontSize: '0.65rem', fontWeight: '800', textTransform: 'uppercase', textAlign: 'center' }}>Reach</th>
                                    <th style={{ padding: '1.25rem', color: '#64748b', fontSize: '0.65rem', fontWeight: '800', textTransform: 'uppercase', textAlign: 'center' }}>Sales</th>
                                    <th style={{ padding: '1.25rem', color: '#64748b', fontSize: '0.65rem', fontWeight: '800', textTransform: 'uppercase', textAlign: 'right' }}>Revenue Impact</th>
                                    <th style={{ padding: '1.25rem', color: '#64748b', fontSize: '0.65rem', fontWeight: '800', textTransform: 'uppercase', textAlign: 'right' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {affiliateLinks.map(link => (
                                    <tr key={link._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '1.25rem' }}>
                                            <div style={{ fontWeight: '700', color: '#1e293b' }}>{link.label}</div>
                                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>By: {link.seller?.name || 'Unknown'}</div>
                                        </td>
                                        <td style={{ padding: '1.25rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <div style={{ width: '30px', height: '40px', backgroundColor: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
                                                    <img src={getImageUrl(link.product?.coverImage)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
                                                </div>
                                                <div style={{ fontSize: '0.8rem', fontWeight: '600' }}>{link.product?.title}</div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '1.25rem', textAlign: 'center', color: '#475569', fontWeight: '700' }}>{link.clicks} Clicks</td>
                                        <td style={{ padding: '1.25rem', textAlign: 'center', color: '#10b981', fontWeight: '800' }}>{link.sales}</td>
                                        <td style={{ padding: '1.25rem', textAlign: 'right', fontWeight: '800', color: '#1e293b' }}>₹{link.totalRev?.toLocaleString()}</td>
                                        <td style={{ padding: '1.25rem', textAlign: 'right' }}>
                                            <button onClick={() => handleDeleteAffiliateLink(link._id)} style={{ background: 'none', border: 'none', color: '#ef4444', fontWeight: '800', fontSize: '0.7rem', cursor: 'pointer' }}>TERMINATE</button>
                                        </td>
                                    </tr>
                                ))}
                                {affiliateLinks.length === 0 && <tr><td colSpan="6" style={{ padding: '4rem', textAlign: 'center', color: '#94a3b8' }}>No active affiliate tracks found across the marketplace.</td></tr>}
                            </tbody>
                        </table>
                </div>

                <ConfirmModal 
                    isOpen={isRevokeUserModalOpen} 
                    title="Critical Account Revocation" 
                    message={`Are you absolutely sure you want to permanently delete ${targetUser?.name}'s account? This will purge all their ebook assets, KYC dossier, and payout history. This action is irreversible.`}
                    onConfirm={handleRevokeSeller} 
                    onCancel={() => setIsRevokeUserModalOpen(false)} 
                    confirmText="Terminate Account"
                />
            </div>
        </div>
    );
};

export default AdminSellerManagement;
