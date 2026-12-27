
import React from "react";
import { Navigate } from "react-router-dom";

function ProtectedRoute({
  token,
  user,
  allowedRole,
  children,
}) {
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    if (user.role === "staff") {
      return <Navigate to="/staff-dashboard" replace />;
    }

    if (user.role === "admin" || user.is_superuser) {
      return <Navigate to="/admin-dashboard" replace />;
    }

    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default ProtectedRoute;
