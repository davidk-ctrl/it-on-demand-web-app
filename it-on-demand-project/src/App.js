import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Import pages
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import CustomerRequestPage from './pages/CustomerRequestPage';
import TechnicianDashboard from './pages/TechnicianDashboard';
import AdminDashboard from './pages/AdminDashboard';

import './App.css';

/**
 * Wrapper component to restrict access to authenticated users. If the user
 * isn't logged in they will be redirected to the login page. When a role
 * is supplied, the component also checks the user's role stored in the
 * Firebase users collection and redirects to the login page when the
 * required role doesn't match. This keeps the routes secure on the
 * client side. Note that you should still enforce authorization rules
 * on the backend (via Firestore security rules) for real applications.
 */
function RequireAuth({ children, role }) {
  const { currentUser, userProfile, loadingProfile } = useAuth();

  if (!currentUser && !loadingProfile) {
    return <Navigate to="/login" />;
  }

  if (role && currentUser && userProfile && userProfile.role !== role) {
    return <Navigate to="/login" />;
  }

  return children;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route
            path="/request"
            element={
              <RequireAuth role="customer">
                <CustomerRequestPage />
              </RequireAuth>
            }
          />
          <Route
            path="/technician"
            element={
              <RequireAuth role="technician">
                <TechnicianDashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/admin"
            element={
              <RequireAuth role="admin">
                <AdminDashboard />
              </RequireAuth>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;