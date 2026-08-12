import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

const AdminRoute = () => {
  const { user } = useSelector((state) => state.auth);
  const isAdminUser = user && (user.isAdmin || user.is_admin || user.role === 'admin');

  return isAdminUser ? <Outlet /> : <Navigate to="/login" replace />;
};

export default AdminRoute;