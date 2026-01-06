import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NotificationProvider } from './contexts/NotificationContext';

// Common Components
import Header from './components/common/Header';
import Footer from './components/common/Footer';
import LoadingSpinner from './components/common/LoadingSpinner';
import NotificationCenter from './components/common/NotificationCenter';

// Admin Components
import NGOManagement from './components/admin/NGOManagement';
import SystemHealth from './components/admin/SystemHealth';
import AdminDashboard from './components/admin/AdminDashboard';


// Blockchain Component
import WalletConnect from './components/blockchain/WalletConnect';

// Auth Pages
import Login from './components/auth/LoginForm';
import RegisterDonor from './components/auth/RegisterDonor';
import RegisterNGO from './components/auth/RegisterNGO';

// Main Pages
import Home from './pages/Home';
import BrowseCampaigns from './pages/RealBrowseCampaigns';
import CampaignDetails from './pages/CampaignDetails';

// Dashboard Components
import DonorDashboard from './components/donor/DonorDashboard';
import NGODashboard from './components/ngo/NGODashboard';
import CreateCampaign from './components/ngo/CreateCampaign';




const queryClient = new QueryClient();

// ProtectedRoute Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner />;
  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" />;
  }

  return children;
};

// Main App Component
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <NotificationProvider>
          <Router>
            <div className="min-h-screen bg-gray-50 flex flex-col">
              <Header />
              <main className="flex-grow">
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register/donor" element={<RegisterDonor />} />
                  <Route path="/register/ngo" element={<RegisterNGO />} />
                  <Route path="/campaigns" element={<BrowseCampaigns />} />
                  <Route path="/campaign/:id" element={<CampaignDetails />} />

                  {/* Donor Routes */}
                  <Route
                    path="/donor/dashboard"
                    element={
                      <ProtectedRoute allowedRoles={['DONOR']}>
                        <DonorDashboard />
                      </ProtectedRoute>
                    }
                  />

                  {/* NGO Routes */}
                  <Route
  path="/ngo/dashboard"
  element={
    <ProtectedRoute allowedRoles={['NGO']}>
      <NGODashboard />
    </ProtectedRoute>
  }
/>
<Route
  path="/ngo/create-campaign"
  element={
    <ProtectedRoute allowedRoles={['NGO']}>
      <CreateCampaign />
    </ProtectedRoute>
  }
/>

                  {/* Admin Routes */}
                  <Route
                    path="/admin/dashboard"
                    element={
                      <ProtectedRoute allowedRoles={['ADMIN']}>
                        <AdminDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/ngo-management"
                    element={
                      <ProtectedRoute allowedRoles={['ADMIN']}>
                        <NGOManagement />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/system-health"
                    element={
                      <ProtectedRoute allowedRoles={['ADMIN']}>
                        <SystemHealth />
                      </ProtectedRoute>
                    }
                  />

                  {/* Blockchain Test */}
                  <Route path="/wallet-connect" element={<WalletConnect />} />

                  {/* Catch-all Route */}
                  <Route path="*" element={<Navigate to="/" />} />
                </Routes>
              </main>
              <Footer />
              <NotificationCenter />
            </div>
          </Router>
        </NotificationProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
