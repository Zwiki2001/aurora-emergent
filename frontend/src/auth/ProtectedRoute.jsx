import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function ProtectedRoute({ children }) {
  const { status } = useAuth();
  const location = useLocation();
  if (status === "loading") {
    return (
      <div data-testid="auth-loading" className="min-h-screen grid place-items-center bg-[#FBFBF9]">
        <div className="flex items-center gap-3 text-[#023020]/65">
          <span className="w-2 h-2 rounded-full bg-[#D4A373] animate-pulse" />
          <span className="text-sm font-medium tracking-wide">Loading your workspace…</span>
        </div>
      </div>
    );
  }
  if (status === "guest") {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}
