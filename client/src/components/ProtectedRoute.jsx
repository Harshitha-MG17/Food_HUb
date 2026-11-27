import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, token } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!token || !user) {
    if (allowedRoles.includes("restaurant")) {
      return <Navigate to="/owner/login" state={{ from: location }} replace />;
    }
    if (allowedRoles.includes("admin")) {
      return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If user role is not authorized for this route
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    if (user.role === "restaurant") {
      return <Navigate to="/owner/dashboard" replace />;
    }
    if (user.role === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return <Navigate to="/menu" replace />;
  }

  return children;
};

export default ProtectedRoute;
