import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';

const RoleRoute = ({ requiredRole, children }) => {
  const { role, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-chassis-950">
        <Loader size="lg" message="Validating user permissions..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role !== requiredRole) {
    // Cross-role redirect to user's assigned dashboard
    const destination = role === 'DEALER' ? '/dealer' : '/client';
    return <Navigate to={destination} replace />;
  }

  return children;
};

export default RoleRoute;
