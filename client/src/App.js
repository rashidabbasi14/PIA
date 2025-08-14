import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';

// Layout Components
import Layout from './components/Layout/Layout';
import AuthLayout from './components/Layout/AuthLayout';

// Auth Pages
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

// Dashboard Pages
import Dashboard from './pages/Dashboard/Dashboard';
import Portfolio from './pages/Portfolio/Portfolio';
import Analytics from './pages/Analytics/Analytics';

// Investment Pages
import PSXInvestments from './pages/Investments/PSXInvestments';
import GoldInvestments from './pages/Investments/GoldInvestments';
import CryptoInvestments from './pages/Investments/CryptoInvestments';
import ForexInvestments from './pages/Investments/ForexInvestments';
import BankAccounts from './pages/Investments/BankAccounts';
import MutualFunds from './pages/Investments/MutualFunds';
import ProvidentFunds from './pages/Investments/ProvidentFunds';

// Settings Pages
import Profile from './pages/Settings/Profile';
import Settings from './pages/Settings/Settings';

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Public Route Component (redirect to dashboard if authenticated)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ThemeProvider>
          <Router>
            <div className="App">
              <Routes>
                {/* Public Routes */}
                <Route
                  path="/login"
                  element={
                    <PublicRoute>
                      <AuthLayout>
                        <Login />
                      </AuthLayout>
                    </PublicRoute>
                  }
                />
                <Route
                  path="/register"
                  element={
                    <PublicRoute>
                      <AuthLayout>
                        <Register />
                      </AuthLayout>
                    </PublicRoute>
                  }
                />

                {/* Protected Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Dashboard />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/portfolio"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Portfolio />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/analytics"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Analytics />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                {/* Investment Routes */}
                <Route
                  path="/investments/psx"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <PSXInvestments />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/investments/gold"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <GoldInvestments />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/investments/crypto"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <CryptoInvestments />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/investments/forex"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <ForexInvestments />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/investments/accounts"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <BankAccounts />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/investments/mutual-funds"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <MutualFunds />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/investments/provident-funds"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <ProvidentFunds />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                {/* Settings Routes */}
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Profile />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/settings"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Settings />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                {/* Default Route */}
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                
                {/* 404 Route */}
                <Route
                  path="*"
                  element={
                    <div className="min-h-screen flex items-center justify-center">
                      <div className="text-center">
                        <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                        <p className="text-gray-600 mb-8">Page not found</p>
                        <a href="/dashboard" className="btn-primary">
                          Go to Dashboard
                        </a>
                      </div>
                    </div>
                  }
                />
              </Routes>

              {/* Toast Notifications */}
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: '#363636',
                    color: '#fff',
                  },
                  success: {
                    duration: 3000,
                    iconTheme: {
                      primary: '#22c55e',
                      secondary: '#fff',
                    },
                  },
                  error: {
                    duration: 5000,
                    iconTheme: {
                      primary: '#ef4444',
                      secondary: '#fff',
                    },
                  },
                }}
              />
            </div>
          </Router>
        </ThemeProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;