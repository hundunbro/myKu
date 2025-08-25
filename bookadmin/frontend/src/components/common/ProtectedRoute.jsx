import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { currentUser, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // 用户未登录，重定向到登录页面
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && currentUser?.role !== 'admin') {
    // 需要管理员权限但用户不是管理员
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;