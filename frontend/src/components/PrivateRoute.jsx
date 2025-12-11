import React from "react";
import { Navigate, useLocation } from "react-router-dom";

const PrivateRoute = ({ children }) => {
  const location = useLocation();

  const userId = localStorage.getItem("userId");
  const expiry = localStorage.getItem("tokenExpiry"); // optional; only enforced if present

  // Not logged in at all → bounce to login
  if (!userId) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname, reason: "unauthenticated" }}
      />
    );
  }

  // If you ever set tokenExpiry, enforce logout when expired
  if (expiry && Date.now() >= Number(expiry)) {
    localStorage.removeItem("userId");
    localStorage.removeItem("token");
    localStorage.removeItem("tokenExpiry");

    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname, reason: "expired" }}
      />
    );
  }

  return children;
};

export default PrivateRoute;
