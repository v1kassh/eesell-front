import React, { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const KYCVerification = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState('none');
    const [application, setApplication] = useState(null);
    const [onboardingFee, setOnboardingFee] = useState(0);
    const [platformCommission, setPlatformCommission] = useState(10);
    const [payoutDelay, setPayoutDelay] = useState(15);
    const [refundCharge, setRefundCharge] = useState(5);
    const [paymentMethod, setPaymentMethod] = useState('upfront');
    
    // Checkbox states
    const [checkedIdentity, setCheckedIdentity] = useState(false);
    const [checkedBanWarning, setCheckedBanWarning] = useState(false);
    const [checkedAccountWarning, setCheckedAccountWarning] = useState(false);

    const [formData, setFormData] = useState({
        fullName: user?.name || '',
        dob: '',
        phone: '',
        email: user?.email || '',
        address: '',
        accountNumber: '',
        ifscCode: '',
        accountHolderName: '',
        governmentIdType: 'pan',
        governmentIdNumber: ''
    });

    const [files, setFiles] = useState({
        profilePhoto: null,
        governmentIdImage: null
    });

    const fetchData = async () => {
        try {
            const [statusRes, feeRes, commRes, delayRes, refundRes] = await Promise.all([
                axios.get('/seller/application-status'),
                axios.get('/settings/seller_onboarding_fee'),
                axios.get('/settings/platform_commission'),
                axios.get('/settings/payout_delay_days'),
                axios.get('/settings/payment_handling_charge_percent')
            ]);
            setStatus(statusRes.data.status || 'none');
            setApplication(statusRes.data);
            setOnboardingFee(parseInt(feeRes.data.value) || 0);
            setPlatformCommission(parseInt(commRes.data.value) || 10);
            setPayoutDelay(parseInt(delayRes.data.value) || 15);
            setRefundCharge(parseInt(refundRes.data.value) || 5);
            
            if (statusRes.data.status === 'approved') navigate('/seller/dashboard');
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        if (!user) navigate('/login?redirect=/kyc-verification');
        else fetchData();
    }, [user]);

    const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleFileChange = (e) => setFiles({ ...files, [e.target.name]: e.target.files[0] });

    const handleOnboardingAction = async (e) => {
        e.preventDefault();
        
        // Validation for checkboxes
        if (!checkedIdentity || !checkedBanWarning || !checkedAccountWarning) {
            return toast.error("Please acknowledge all compliance terms and checkboxes.");
        }

        // Validation for missing files
        if (!files.profilePhoto || !files.governmentIdImage) {
            return toast.error("Please upload both a Live Portrait Scan and a Document Verification Scan.");
        }

        setLoading(true);
        try {
            if (onboardingFee > 0 && paymentMethod === 'upfront') {
                const paymentInit = await axios.post('/seller/create-onboarding-order');
                if (!paymentInit.data.skipPayment) {
                    const options = {
                        key: paymentInit.data.razorpayKeyId || 'rzp_test_simulation',
                        amount: paymentInit.data.amount,
                        currency: "INR",
                        name: "Onboarding Deposit",
                        description: `Secure Upfront Payment`,
                        handler: async (response) => {
                            await axios.post('/seller/verify-onboarding-payment', { 
                                isSimulation: paymentInit.data.isSimulation,
                                razorpay_id: response?.razorpay_payment_id 
                            });
                            await submitKycApplication();
                        },
                        prefill: { name: formData.fullName, email: formData.email, contact: formData.phone },
                        modal: { ondismiss: () => setLoading(false) }
                    };
                    const rzp = new window.Razorpay(options);
                    rzp.open();
                    return;
                }
            }
            await submitKycApplication();
        } catch (err) {
            toast.error("Payment failed. Submission aborted.");
            setLoading(false);
        }
    };

    const submitKycApplication = async () => {
        const data = new FormData();
        Object.keys(formData).forEach(key => data.append(key, formData[key]));
        
        // Final sanity check for files before appending
        if (!files.profilePhoto || !files.governmentIdImage) {
            setLoading(false);
            return toast.error("File selection in state was lost. Please re-select your documents.");
        }

        data.append('profilePhoto', files.profilePhoto);
        data.append('governmentIdImage', files.governmentIdImage);
        data.append('onboardingFeeMethod', onboardingFee > 0 ? paymentMethod : 'none');
        data.append('onboardingFeeAmount', onboardingFee);

        try {
            await axios.post('/seller/apply', data); // Let Axios handle multipart boundary
            toast.success("Application successfully submitted.");
            fetchData();
        } catch (err) {
            const msg = err.response?.data?.message || err.response?.data?.error || "Submission error.";
            const details = err.response?.data?.errors ? `: ${err.response.data.errors.join(', ')}` : '';
            toast.error(`${msg}${details}`);
            console.error('Submission rejection:', err.response?.data);
        } finally {
            setLoading(false);
        }
    };

    if (status === 'submitted' || status === 'under_review') {
        return (
            <div className="review-container" style={{ padding: '6rem 20px', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1e293b' }}>Application In Review</h2>
                <div style={{ textAlign: 'left', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1.5rem', marginTop: '2rem' }}>
                    <h4 style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: '#64748b', marginBottom: '1rem' }}>Verification Timeline</h4>
                    {application?.timeline && application.timeline.map((item, idx) => (
                        <div key={idx} style={{ marginBottom: '1rem' }}>
                            <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>{item.status.toUpperCase()}</div>
                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{item.note}</div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="container-kyc" style={{ padding: '4rem 20px', maxWidth: '850px', margin: '0 auto' }}>
            <h1 className="kyc-title" style={{ fontSize: '1.75rem', fontWeight: '700', color: '#1e293b' }}>Join the Creator Marketplace</h1>
            
            {/* POLICY BLOCK */}
            <div className="policy-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginTop: '2rem', marginBottom: '3rem' }}>
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '1.5rem' }}>
                    <h4 style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#94a3b8', marginBottom: '1rem', fontWeight: '800' }}>Financial Structure</h4>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.5rem' }}><span>Commission</span><span style={{ fontWeight: '700' }}>{platformCommission}%</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}><span>Payout Cycle</span><span style={{ fontWeight: '700' }}>{payoutDelay} Days</span></div>
                </div>
                <div style={{ border: '1px solid #fee2e2', backgroundColor: '#fef2f2', borderRadius: '8px', padding: '1.5rem' }}>
                    <h4 style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: '#ef4444', marginBottom: '1rem', fontWeight: '800' }}>Refund Assurance</h4>
                    <p style={{ fontSize: '0.85rem', color: '#b91c1c', margin: 0, lineHeight: '1.4' }}>
                        If rejected, your upfront deposit will be refunded minus a <strong>{refundCharge}% handling charge</strong>.
                    </p>
                </div>
            </div>

            <form onSubmit={handleOnboardingAction} style={{ display: 'grid', gap: '2.5rem' }}>
                {onboardingFee > 0 && (
                    <div className="form-section" style={{ backgroundColor: '#f8fafc', padding: '2rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <h3 style={{ fontSize: '0.9rem', fontWeight: '700', marginBottom: '1rem' }}>Selection: Onboarding Fee (₹{onboardingFee})</h3>
                        <div className="payment-method-row" style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem' }}>
                            <label style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', padding: '1rem', border: paymentMethod === 'upfront' ? '1px solid #1e293b' : '1px solid transparent', borderRadius: '6px', flex: 1, backgroundColor: 'white' }}>
                                <input type="radio" value="upfront" checked={paymentMethod === 'upfront'} onChange={() => setPaymentMethod('upfront')} />
                                <div><div style={{ fontWeight: '700' }}>Pay Now</div><div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Immediate Settlement.</div></div>
                            </label>
                            <label style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', padding: '1rem', border: paymentMethod === 'deduct_from_revenue' ? '1px solid #1e293b' : '1px solid transparent', borderRadius: '6px', flex: 1, backgroundColor: 'white' }}>
                                <input type="radio" value="deduct_from_revenue" checked={paymentMethod === 'deduct_from_revenue'} onChange={() => setPaymentMethod('deduct_from_revenue')} />
                                <div><div style={{ fontWeight: '700' }}>Deduct from Revenue</div><div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Pay from earnings.</div></div>
                            </label>
                        </div>
                        {paymentMethod === 'deduct_from_revenue' && (
                            <div style={{ marginTop: '1.5rem', padding: '1rem', border: '1px solid #fee2e2', backgroundColor: '#fff5f5', borderRadius: '6px' }}>
                                <h4 style={{ fontSize: '0.75rem', fontWeight: '800', color: '#b91c1c', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Debt Enforcement & Settlement Policy</h4>
                                <ul style={{ fontSize: '0.8rem', color: '#7f1d1d', paddingLeft: '1.25rem', margin: 0, lineHeight: '1.5' }}>
                                    <li><strong>15 Days Cycle:</strong> A formal payment reminder will be issued if your onboarding fee is still unpaid from revenue.</li>
                                    <li><strong>18 Days (Dashboard Freeze):</strong> Your seller dashboard (listing & editing tools) will be **frozen** if debt remains after 3 days of warning.</li>
                                    <li><strong>30 Days (Final Notice):</strong> A 7-day final grace period will be granted to pay the dues or generate sufficient revenue.</li>
                                    <li><strong>37+ Days (De-listing):</strong> Failure to settle dues within the grace period will result in **complete removal of all listed books** from the marketplace.</li>
                                </ul>
                            </div>
                        )}
                    </div>
                )}

                <div className="form-section" style={{ border: '1px solid #e2e8f0', padding: '2rem', borderRadius: '8px' }}>
                    <h3 style={{ fontSize: '0.9rem', fontWeight: '700', marginBottom: '2rem', color: '#1e293b' }}>1. Personal Dossier</h3>
                    <div className="form-row-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                        <input type="text" name="fullName" placeholder="Legal Full Name" required value={formData.fullName} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }} />
                        <input type="tel" name="phone" placeholder="Contact Phone" required value={formData.phone} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }} />
                        <div style={{ position: 'relative' }}>
                            <input type="date" name="dob" required value={formData.dob} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem', paddingLeft: '3.5rem', borderRadius: '6px', border: '1px solid #e2e8f0', color: '#1e293b' }} />
                            <span style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b', pointerEvents: 'none', fontSize: '0.85rem', fontWeight: '700' }}>DOB:</span>
                        </div>
                    </div>
                    <textarea name="address" placeholder="Residential Address (Exactly as on ID)" required value={formData.address} onChange={handleInputChange} style={{ width: '100%', height: '80px', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0', resize: 'none' }} />
                </div>

                <div className="form-section" style={{ border: '1px solid #e2e8f0', padding: '2rem', borderRadius: '8px' }}>
                    <h3 style={{ fontSize: '0.9rem', fontWeight: '700', marginBottom: '2rem', color: '#1e293b' }}>2. Financial Settlement Account</h3>
                    <div className="form-row-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                        <input type="text" name="accountNumber" placeholder="Bank Account Number" required value={formData.accountNumber} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }} />
                        <input type="text" name="ifscCode" placeholder="IFSC Code" required value={formData.ifscCode} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }} />
                    </div>
                    <input type="text" name="accountHolderName" placeholder="Account Holder Name (Exactly as in Bank)" required value={formData.accountHolderName} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }} />
                </div>

                <div className="form-section" style={{ border: '1px solid #e2e8f0', padding: '2rem', borderRadius: '8px' }}>
                    <h3 style={{ fontSize: '0.9rem', fontWeight: '700', marginBottom: '2rem', color: '#1e293b' }}>3. Identity Verification</h3>
                    <div className="form-row-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                        <select name="governmentIdType" required value={formData.governmentIdType} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                            <option value="pan">PAN Card</option>
                            <option value="aadhaar">Aadhaar Card</option>
                            <option value="passport">Passport</option>
                            <option value="voter_id">Voter ID</option>
                            <option value="dl">Driving License</option>
                            <option value="ration_card">Ration Card</option>
                            <option value="govt_id">Govt. Employee ID</option>
                        </select>
                        <input type="text" name="governmentIdNumber" placeholder="ID Number" required value={formData.governmentIdNumber} onChange={handleInputChange} style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0' }} />
                    </div>
                    <div className="file-upload-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
                        <div style={{ padding: '1rem', border: '1px dashed #e2e8f0', borderRadius: '8px', backgroundColor: '#fcfcfc' }}>
                            <label style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'block', marginBottom: '0.5rem', fontWeight: '700' }}>Passport size clear photo with white background</label>
                            <input type="file" name="profilePhoto" accept="image/*" required onChange={handleFileChange} style={{ fontSize: '0.7rem', width: '100%' }} />
                            {files.profilePhoto && <div style={{ marginTop: '0.5rem', fontSize: '0.65rem', color: '#10b981', fontWeight: '800' }}>✓ Document Ready: {files.profilePhoto.name}</div>}
                        </div>
                        <div style={{ padding: '1rem', border: '1px dashed #e2e8f0', borderRadius: '8px', backgroundColor: '#fcfcfc' }}>
                            <label style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'block', marginBottom: '0.5rem', fontWeight: '700' }}>GOVERNMENT ID SCAN</label>
                            <input type="file" name="governmentIdImage" accept="image/*" required onChange={handleFileChange} style={{ fontSize: '0.7rem', width: '100%' }} />
                            {files.governmentIdImage && <div style={{ marginTop: '0.5rem', fontSize: '0.65rem', color: '#10b981', fontWeight: '800' }}>✓ Document Ready: {files.governmentIdImage.name}</div>}
                        </div>
                    </div>
                </div>

                {/* COMPLIANCE CHECKBOXES */}
                <div className="compliance-box" style={{ display: 'grid', gap: '1rem', padding: '1.5rem', backgroundColor: '#f1f5f9', borderRadius: '8px' }}>
                    <label style={{ display: 'flex', gap: '10px', fontSize: '0.8rem', cursor: 'pointer', alignItems: 'flex-start' }}>
                        <input type="checkbox" checked={checkedIdentity} onChange={(e) => setCheckedIdentity(e.target.checked)} style={{ marginTop: '3px' }} />
                        <span>I confirm that the **Name, DOB, and Address** provided above are exactly as they appear on my Government ID proof.</span>
                    </label>
                    <label style={{ display: 'flex', gap: '10px', fontSize: '0.8rem', cursor: 'pointer', alignItems: 'flex-start' }}>
                        <input type="checkbox" checked={checkedBanWarning} onChange={(e) => setCheckedBanWarning(e.target.checked)} style={{ marginTop: '3px' }} />
                        <span>I understand that any discrepancy or false information will lead to a **permanent platform ban** or account freeze.</span>
                    </label>
                    <label style={{ display: 'flex', gap: '10px', fontSize: '0.8rem', cursor: 'pointer', alignItems: 'flex-start' }}>
                        <input type="checkbox" checked={checkedAccountWarning} onChange={(e) => setCheckedAccountWarning(e.target.checked)} style={{ marginTop: '3px' }} />
                        <span>I acknowledge that if the **Account Holder Name** does not match exactly with bank records, I am solely responsible for any payment delays or failures.</span>
                    </label>
                </div>

                <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                    <button type="submit" disabled={loading} className="submit-btn" style={{ padding: '1rem 6rem', backgroundColor: '#1e293b', color: 'white', border: 'none', borderRadius: '100px', fontWeight: '700', cursor: 'pointer', fontSize: '0.9rem' }}>
                        {loading ? 'Validating...' : (paymentMethod === 'upfront' ? `Pay ₹${onboardingFee} & Submit` : 'Submit for Review')}
                    </button>
                    <p style={{ marginTop: '1.5rem', fontSize: '0.7rem', color: '#94a3b8' }}>Submission implies agreement to all platform terms & enforcement policies.</p>
                </div>
            </form>
            <style>{`
                @media (max-width: 768px) {
                    .container-kyc { padding: 2.5rem 1rem !important; }
                    .kyc-title { font-size: 1.4rem !important; text-align: center; }
                    .policy-grid { grid-template-columns: 1fr !important; gap: 1rem !important; margin-top: 1.5rem !important; }
                    .payment-method-row { flex-direction: column !important; gap: 1rem !important; }
                    .form-section { padding: 1.25rem !important; }
                    .form-row-3, .form-row-2 { grid-template-columns: 1fr !important; gap: 1rem !important; }
                    .file-upload-row { grid-template-columns: 1fr !important; }
                    .compliance-box { padding: 1.25rem !important; }
                    .submit-btn { width: 100% !important; padding: 1rem 2rem !important; }
                    .review-container { padding: 4rem 15px !important; }
                }
            `}</style>
        </div>
    );
};

export default KYCVerification;
