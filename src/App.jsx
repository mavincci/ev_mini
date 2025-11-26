import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import BottomNav from './components/BottomNav';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import ChargingDetail from './pages/ChargingDetail';
import QRScan from './pages/QRScan';
import Record from './pages/Record';
import Profile from './pages/Profile';
import Auth from './pages/Auth';
import Settings from './pages/Settings';
import Messages from './pages/Messages';
import Support from './pages/Support';
import Feedback from './pages/Feedback';
import Recharge from './pages/Recharge';

class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 text-center">
          <h2 className="text-2xl font-bold text-red-500">Something went wrong</h2>
          <p className="text-gray-600">{this.state.error?.message || 'Unknown error'}</p>
          <button
            onClick={() => {
              window.location.href = '/';
            }}
            className="mt-4 px-4 py-2 bg-emerald-500 text-white rounded-lg"
          >
            Return to Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const location = useLocation();

  useEffect(() => {
    const checkAuth = () => {
      setIsAuthenticated(!!localStorage.getItem('token'));
    };
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  useEffect(() => {
    console.log('Navigated to route:', location.pathname, location.search);
  }, [location]);

  // Handle window resize for responsive behavior
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      
      // Close sidebar on mobile when resizing to mobile size
      if (mobile && isSidebarOpen) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isSidebarOpen]);

  const handleSidebarToggle = (isOpen) => {
    setIsSidebarOpen(isOpen);
  };

  // Responsive margin calculation
  const getMainContentMargin = () => {
    if (isMobile) {
      return '0px';
    }
    return isSidebarOpen ? '256px' : '80px';
  };

  // Responsive height calculation
  const getMainContentHeight = () => {
    if (isMobile) {
      if (location.pathname === '/') {
      return '100vh';
    }
      return 'calc(100vh - 70px)'; // Account for bottom nav
    }
    return '100vh';
  };

  return (
    <div className="flex min-h-screen bg-white">
      {/* Sidebar - Hidden on mobile, shown on desktop */}
      {!isMobile && (
        <Sidebar onToggle={handleSidebarToggle} />
      )}

      <motion.div
        className="flex flex-col w-full overflow-y-auto"
        style={{ 
          marginLeft: getMainContentMargin(),
          height: getMainContentHeight(),
          transition: 'margin-left 0.3s ease-in-out'
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Routes>
          <Route
            path="/"
            element={
              <ErrorBoundary>
                <Home />
              </ErrorBoundary>
            }
          />
          <Route
            path="/charging-detail/:id"
            element={
              <ErrorBoundary>
                {isAuthenticated ? <ChargingDetail /> : <Navigate to="/auth/signin" />}
              </ErrorBoundary>
            }
          />
          <Route
            path="/charging-detail"
            element={
              <ErrorBoundary>
                {isAuthenticated ? <ChargingDetail /> : <Navigate to="/auth/signin" />}
              </ErrorBoundary>
            }
          />
          <Route
            path="/qr-scan"
            element={
              <ErrorBoundary>
                {isAuthenticated ? <QRScan /> : <Navigate to="/auth/signin" />}
              </ErrorBoundary>
            }
          />
          <Route
            path="/record"
            element={
              <ErrorBoundary>
                {isAuthenticated ? <Record /> : <Navigate to="/auth/signin" />}
              </ErrorBoundary>
            }
          />
          <Route
            path="/messages"
            element={
              <ErrorBoundary>
                {isAuthenticated ? <Messages /> : <Navigate to="/auth/signin" />}
              </ErrorBoundary>
            }
          />
          <Route
            path="/recharge"
            element={
              <ErrorBoundary>
                {isAuthenticated ? <Recharge /> : <Navigate to="/auth/signin" />}
              </ErrorBoundary>
            }
          />
          <Route
            path="/feedback"
            element={
              <ErrorBoundary>
                {isAuthenticated ? <Feedback /> : <Navigate to="/auth/signin" />}
              </ErrorBoundary>
            }
          />
          <Route
            path="/support"
            element={
              <ErrorBoundary>
                {isAuthenticated ? <Support /> : <Navigate to="/auth/signin" />}
              </ErrorBoundary>
            }
          />
          <Route
            path="/settings"
            element={
              <ErrorBoundary>
                {isAuthenticated ? <Settings /> : <Navigate to="/auth/signin" />}
              </ErrorBoundary>
            }
          />
          <Route
            path="/profile"
            element={
              <ErrorBoundary>
                {isAuthenticated ? <Profile setIsAuthenticated={setIsAuthenticated} /> : <Navigate to="/auth/signin" />}
              </ErrorBoundary>
            }
          />
          <Route
            path="/auth/:mode"
            element={<Auth setIsAuthenticated={setIsAuthenticated} />}
          />
          <Route path="*" element={<Navigate to={isAuthenticated ? "/" : "/auth/signin"} />} />
        </Routes>
        
        {/* Bottom navigation spacing for mobile */}
        {isMobile && location.pathname !== '/' && (
  <div style={{ height: '70px', minHeight: '70px' }}></div>
)}

      </motion.div>

      {/* Bottom Navigation - Only show on mobile */}
      {isMobile && <BottomNav />}
    </div>
  );
};

export default App;