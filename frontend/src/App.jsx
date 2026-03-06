import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage    from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ReportPage   from './pages/ReportPage';
import Layout       from './components/Layout';

// Spinner shown while JWT is being verified
const Loader = () => (
  <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: '#020409' }}>
    <div className="cyber-spinner w-10 h-10 mb-4" />
    <p className="text-cyan-400 tracking-widest text-xs" style={{ fontFamily: 'Share Tech Mono, monospace' }}>
      INITIALIZING RESQAI...
    </p>
  </div>
);

// Guard: redirects to /login if not authenticated
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  return user ? children : <Navigate to="/login" replace />;
};

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index               element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"    element={<DashboardPage />} />
          <Route path="report"       element={<ReportPage />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>

    <ToastContainer
      position="top-right"
      theme="dark"
      autoClose={4000}
      toastStyle={{ background: 'rgba(5,13,26,0.95)', border: '1px solid rgba(0,212,255,0.2)', fontFamily: 'Share Tech Mono, monospace', fontSize: '0.8rem' }}
    />
  </AuthProvider>
);

export default App;
