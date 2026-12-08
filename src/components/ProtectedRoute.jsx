import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getCurrentUser } from "../services/api";
import { clearToken, isAuthenticated } from "../services/auth";

function ProtectedRoute({ children }) {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    if (!isAuthenticated()) {
      setStatus("unauthorized");
      return;
    }

    getCurrentUser()
      .then(() => setStatus("authorized"))
      .catch(() => {
        clearToken();
        setStatus("unauthorized");
      });
  }, []);

  if (status === "checking") {
    return <div className="p-6 text-sm text-slate-400">Validating session...</div>;
  }

  if (status === "unauthorized") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
