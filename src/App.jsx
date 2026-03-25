import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import ProtectedRoute from './auth/ProtectedRoute';
import LoginPage from "./auth/Login";
import PublicUserDashboard from './components/PublicUserDashboard';
import ReportSymptoms from './components/ReportSymptoms';
import WorkerDashboard from './components/WorkerDashboard';
import ReviewedReports from './components/ReviewedReports';
import OfficialDashboard from './components/OfficialDashboard';
import HealthTips from './components/HealthTips';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Routes - Public User */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <PublicUserDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/worker-dashboard"
            element={
              <ProtectedRoute>
                <WorkerDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/official-dashboard"
            element={
              <ProtectedRoute>
                <OfficialDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/report-symptoms"
            element={
              <ProtectedRoute>
                <ReportSymptoms />
              </ProtectedRoute>
            }
          />

          <Route
            path="/reviewed-reports"
            element={
              <ProtectedRoute>
                <ReviewedReports />
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-reports"
            element={
              <ProtectedRoute>
                {/* Create MyReports component */}
                <div>My Reports Page - Coming Soon</div>
              </ProtectedRoute>
            }
          />

          <Route
            path="/health-tips"
            element={
              <ProtectedRoute>
                <HealthTips />
              </ProtectedRoute>
            }
          />

          {/* Redirect root to login */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Catch all - redirect to login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
