import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { HospitalProvider, useHospitalData } from './context/HospitalContext';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import DeptDashboard from './pages/DeptDashboard';

const ProtectedRoute = ({ children, allowedRole }) => {
  const { userRole } = useHospitalData();
  if (!userRole) return <Navigate to="/" />;
  if (allowedRole === 'admin' && userRole !== 'admin') return <Navigate to="/" />;
  return children;
};

export default function App() {
  return (
    <HospitalProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/admin" element={<ProtectedRoute allowedRole="admin"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/department" element={<ProtectedRoute allowedRole="dept"><DeptDashboard /></ProtectedRoute>} />
        </Routes>
      </Router>
    </HospitalProvider>
  );
}