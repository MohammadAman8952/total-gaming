
import React from "react";
import { Navigate } from "react-router";
import { useAuth } from "./auth.context";

const AdminRoute = ({ children }) => {
  const { admin, loading } = useAuth();

  // Wait for authentication check
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808] text-white">
        <p className="text-lg">Checking admin session...</p>
      </div>
    );
  }

  // Redirect if admin is not logged in
  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  // Display protected page
  return children;
};

export default AdminRoute;
