
import React, { useState, useCallback } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import StaffDashboard from "./pages/StaffDashboard";
import AdminDashboard from "./pages/AdminDashboard";

import ProtectedRoute from "./components/ProtectedRoute";
import api from "./services/api";

import "./App.css";

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("authToken")
  );

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("authUser");

    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  // Redirect users according to their role.
  const getDashboardPath = (userData) => {
    if (userData?.role === "staff") {
      return "/staff-dashboard";
    }

    if (
      userData?.role === "admin" ||
      userData?.is_superuser
    ) {
      return "/admin-dashboard";
    }

    return "/dashboard";
  };

  // Save login details.
  const handleLogin = (newToken, userData) => {
    localStorage.setItem("authToken", newToken);
    localStorage.setItem(
      "authUser",
      JSON.stringify(userData)
    );

    setToken(newToken);
    setUser(userData);
  };

  // Logout user.
  const handleLogout = useCallback(async () => {
    try {
      if (localStorage.getItem("authToken")) {
        await api.post("auth/logout/");
      }
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      localStorage.removeItem("authToken");
      localStorage.removeItem("authUser");

      setToken(null);
      setUser(null);
    }
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* Home */}
        <Route
          path="/"
          element={
            <Navigate
              to={
                token && user
                  ? getDashboardPath(user)
                  : "/login"
              }
              replace
            />
          }
        />

        {/* Login */}
        <Route
          path="/login"
          element={
            token && user ? (
              <Navigate
                to={getDashboardPath(user)}
                replace
              />
            ) : (
              <Login onLogin={handleLogin} />
            )
          }
        />

        {/* Registration */}
        <Route
          path="/register"
          element={
            token ? (
              <Navigate to="/" replace />
            ) : (
              <Register />
            )
          }
        />

        {/* Citizen Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute
              token={token}
              user={user}
              allowedRole="citizen"
            >
              <Dashboard
                user={user}
                onLogout={handleLogout}
              />
            </ProtectedRoute>
          }
        />

        {/* Staff Dashboard */}
        <Route
          path="/staff-dashboard"
          element={
            <ProtectedRoute
              token={token}
              user={user}
              allowedRole="staff"
            >
              <StaffDashboard
                user={user}
                onLogout={handleLogout}
              />
            </ProtectedRoute>
          }
        />

        {/* Admin Dashboard */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute
              token={token}
              user={user}
              allowedRole="admin"
            >
              <AdminDashboard
                user={user}
                onLogout={handleLogout}
              />
            </ProtectedRoute>
          }
        />

        {/* Unknown routes */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
