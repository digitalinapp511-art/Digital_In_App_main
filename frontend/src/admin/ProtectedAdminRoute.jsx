import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import axios from "axios";
import API from "../api/api";
import { clearAdminSession, getAuthHeaders, isSessionValid } from "./auth";

function ProtectedAdminRoute({ children }) {
  const [status, setStatus] = useState(() => {
    if (!isSessionValid()) return "unauthenticated";
    return API ? "verifying" : "authenticated";
  });

  useEffect(() => {
    if (!isSessionValid()) {
      clearAdminSession();
      setStatus("unauthenticated");
      return;
    }

    if (!API) {
      clearAdminSession();
      setStatus("unauthenticated");
      return;
    }

    let active = true;
    axios
      .get(`${API}/admin/me`, { headers: getAuthHeaders() })
      .then((res) => {
        if (!active) return;
        if (res.data?.success && res.data?.user?.role === "admin") {
          setStatus("authenticated");
        } else {
          clearAdminSession();
          setStatus("unauthenticated");
        }
      })
      .catch(() => {
        if (!active) return;
        clearAdminSession();
        setStatus("unauthenticated");
      });

    return () => {
      active = false;
    };
  }, []);

  if (status === "verifying") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090B] text-white">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-indigo-400" />
          <p className="mt-3 text-xs text-slate-400">Verifying admin session...</p>
        </div>
      </div>
    );
  }

  if (status !== "authenticated") {
    return <Navigate to="/admin-login" replace />;
  }

  return children;
}

export default ProtectedAdminRoute;
