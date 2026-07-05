import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Tenants from './pages/Tenants';
import Billing from './pages/Billing';
import Products from './pages/Products';
import Login from './pages/Login';

import { exchangeCodeForToken, saveToken } from './utils/auth';

function AppContent() {
  const location = useLocation();
  const [isAuthenticating, setIsAuthenticating] = React.useState(false);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    
    if (code) {
      const handleAuth = async () => {
        try {
          setIsAuthenticating(true);
          const redirectUri = window.location.origin + window.location.pathname;
          await exchangeCodeForToken(code, redirectUri);
          // Clean up URL
          window.history.replaceState({}, document.title, window.location.pathname);
        } catch (error) {
          console.error('Authentication failed', error);
        } finally {
          setIsAuthenticating(false);
        }
      };
      handleAuth();
    }
  }, []);

  if (isAuthenticating) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400 font-medium tracking-widest uppercase text-xs">Finalizing Security Handshake...</p>
        </div>
      </div>
    );
  }

  const isLoginPage = location.pathname === '/login';

  return (
    <div className="flex min-h-screen bg-[#020617] text-white">
      {!isLoginPage && <Sidebar />}
      <main className={`flex-1 ${isLoginPage ? '' : 'p-8'}`}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Dashboard />} />
          <Route path="/tenants" element={<Tenants />} />
          <Route path="/billing" element={<Billing />} />
          <Route path="/products" element={<Products />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export { AppContent };
export default App;

