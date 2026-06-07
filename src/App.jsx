import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { trackEvent } from './utils/tracker';
import { Toaster } from 'react-hot-toast';

// Components
import Header from './components/Header';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';

// Pages
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import Checkout from './pages/Checkout';
import LegalPage from './pages/LegalPage';
import AdminLegal from './pages/AdminLegal';
import AdminUploadProduct from './pages/AdminUploadProduct';
import Profile from './pages/Profile';
import EbookReader from './pages/EbookReader';
import StartSell from './pages/StartSell';
import KYCVerification from './pages/KYCVerification';
import SellerDashboard from './pages/SellerDashboard';
import AdminSellerManagement from './pages/AdminSellerManagement';
import Exam from './pages/Exam';

// Set global axios defaults
axios.defaults.baseURL = import.meta.env.VITE_API_URL || '/api';

// Wrapper for tracking page visits
const PageTracker = () => {
    const location = useLocation();
    React.useEffect(() => {
        const match = location.pathname.match(/\/product\/([a-f\d]{24})/i);
        const productId = match ? match[1] : null;
        trackEvent('pageViews', productId);
    }, [location.pathname]);
    return null;
};

const ProtectedRoute = ({ children }) => {
    const { user, token, loading } = useContext(AuthContext);
    if (loading) return <div>Loading...</div>;
    return (token && user) ? children : <Navigate to="/login" />;
};

const AdminRoute = ({ children }) => {
    const { user, isAdmin, loading } = useContext(AuthContext);
    if (loading) return <div>Loading...</div>;
    return (user && isAdmin()) ? children : <Navigate to="/" />;
};

const SellerRoute = ({ children }) => {
    const { user, loading } = useContext(AuthContext);
    if (loading) return <div>Loading...</div>;
    return (user && (user.role === 'seller' || user.role === 'admin')) ? children : <Navigate to="/start-sell" />;
};

const Layout = () => {
  const location = useLocation();
  const isReader = location.pathname.startsWith('/reader/');
  
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {!isReader && <Header />}
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/terms" element={<LegalPage />} />
          <Route path="/refund" element={<LegalPage />} />
          <Route path="/privacy" element={<LegalPage />} />
          <Route path="/checkout/:id" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/upload" element={<SellerRoute><AdminUploadProduct /></SellerRoute>} />
          <Route path="/admin/edit/:id" element={<SellerRoute><AdminUploadProduct /></SellerRoute>} />
          <Route path="/admin/legal" element={<AdminRoute><AdminLegal /></AdminRoute>} />
          <Route path="/admin/sellers" element={<AdminRoute><AdminSellerManagement /></AdminRoute>} />
          <Route path="/reader/:orderId" element={<ProtectedRoute><EbookReader /></ProtectedRoute>} />
          <Route path="/start-sell" element={<StartSell />} />
          <Route path="/kyc-verification" element={<ProtectedRoute><KYCVerification /></ProtectedRoute>} />
          <Route path="/seller/dashboard" element={<SellerRoute><SellerDashboard /></SellerRoute>} />
          <Route path="/exam/:orderId" element={<ProtectedRoute><Exam /></ProtectedRoute>} />
        </Routes>
      </main>
      {!isReader && <Footer />}
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster 
          position="top-right" 
          reverseOrder={false} 
          toastOptions={{ 
            duration: 4000, 
            style: { background: '#fff', color: 'var(--primary)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.9rem', fontWeight: '500' } 
          }} 
        />
        <PageTracker />
        <ScrollToTop />
        <Layout />
      </Router>
    </AuthProvider>
  );
}

export default App;
