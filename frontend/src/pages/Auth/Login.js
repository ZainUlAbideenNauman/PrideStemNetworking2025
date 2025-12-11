import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import Tooltip from "@mui/material/Tooltip";
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import LoginIcon from '@mui/icons-material/Login';
import InputAdornment from '@mui/material/InputAdornment';
import './Auth.css';
import '../../styles/ProfileSetup.css';
import '../../styles/prideProfile.css';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const reason = location.state?.reason;
  const from = location.state?.from || "/home";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!email) e.email = "Email is required";
    if (!password) e.password = "Password is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
  ev.preventDefault();
  setServerError("");
  if (!validate()) return;
  setLoading(true);

  try {
    const res = await fetch("http://localhost:4000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message || "Login failed");
    }

    const data = await res.json();

    // Save user id (what PrivateRoute currently checks)
    localStorage.setItem("userId", data.id);
    console.log("Saved user id:", localStorage.getItem("userId"));

    // Save token and expiry if provided
    if (data.token) {
      localStorage.setItem("token", data.token);
    }
    if (data.tokenExpiry) {
      // maybe backend returns an ISO string or timestamp
      localStorage.setItem("tokenExpiry", String(data.tokenExpiry));
    } else if (data.expiresIn) {
      // or if backend returns "expiresIn" (e.g. in seconds)
      const expiryTime = Date.now() + Number(data.expiresIn) * 1000;
      localStorage.setItem("tokenExpiry", String(expiryTime));
    }

    // --- NAVIGATION LOGIC AFTER SUCCESSFUL LOGIN ---
    if (process.env.REACT_APP_USE_BACKEND === "true") {
      // backend mode: force them into edit-profile so backend profile API can run
      navigate("/edit-profile");
    } else {
      // Frontend-only: check localStorage flag to see if profile is completed
      const profileComplete = localStorage.getItem("ps_profileComplete");
      if (profileComplete !== "1") {
        // not completed — force profile setup flow
        console.log("SETUP");
        navigate("/edit-profile");
      } else {
        // Profile is complete → send them back to the page they wanted
        // e.g. /home, /messages, /events/3, etc.
        navigate(from, { replace: true });
      }
    }
  } catch (err) {
    setServerError(err.message || "An error occurred");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="ps-page">
      <div className="ps-panel">
         <img src="/P.png" alt="Pride STEM Logo" className="ps-logo" />

          <h2 className="forgot-pass-text text-center">Sign in to your account</h2>

          {/* Feedback when user was redirected from a protected route */}
          {reason === "unauthenticated" && (
            <Box className="mb-2">
              <Alert severity="info">
                Please sign in to access that page.
              </Alert>
            </Box>
          )}

          {reason === "expired" && (
            <Box className="mb-2">
              <Alert severity="warning">
                Your session has expired. Please sign in again.
              </Alert>
            </Box>
          )}

          {serverError && (
            <Box className="mb-4">
              <Alert severity="error">{serverError}</Alert>
            </Box>
          )}

          <form className="w-10/12 mx-auto" onSubmit={handleSubmit} noValidate>

            {/* Email Field */}
            <Tooltip
              title={errors.email || "Enter your email"}
              arrow
              placement="top"
            >
              <Box className="mb-4 relative">
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input"
                />
              </Box>
            </Tooltip>

            {/* Password Field */}
            <Tooltip
              title={errors.password || "Enter your password"}
              arrow
              placement="top"
            >
              <Box className="mb-4 relative">
                <input
                  type={showPw ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium"
                  onClick={() => setShowPw((s) => !s)}
                >
                  {showPw ? "Hide" : "Show"}
                </button>
              </Box>
            </Tooltip>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="ps-btn"
            >
              {loading ? <CircularProgress size={20} sx={{ color: "white" }} /> : "Sign in"}
            </button>

            {/* Footer */}
            <Box className="text-center mt-4 text-sm text-gray-600">
              Don't have an account?{" "}
              <Link to="/register" className="text-blue-600 hover:underline">Sign up</Link>
            </Box>

            <Box className="text-center mt-2 text-sm text-gray-600">
              <Link to="/forgot-password" className="text-blue-600 hover:underline">Forgot Password?</Link>
            </Box>

          </form>
        </div>
    </div>
  );
}