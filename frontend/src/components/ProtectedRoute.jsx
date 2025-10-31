import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function ProtectedRoute({ children, role }) {
  const { user, token, loading } = useContext(AuthContext);

  console.log("🔍 ProtectedRoute check:", { loading, user, token, role });

  if (loading) {
    return <div className="text-center mt-10 text-gray-600">Loading...</div>;
  }

  if (!token || !user || user.role !== role) {
    console.log("❌ Redirecting because:", { token, user });
    return <Navigate to="/" replace />;
  }

  console.log("✅ Access granted to:", role);
  return children;
}