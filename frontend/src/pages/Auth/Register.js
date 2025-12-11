import React, { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import { Box, CircularProgress, Tooltip } from "@mui/material";
import InputAdornment from "@mui/material/InputAdornment";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import IconButton from "@mui/material/IconButton";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

function isEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim().toLowerCase());
}

function isPhone(v) {
  return /^\+?[0-9\s\-()]{7,20}$/.test(v.trim());
}

export default function Register() {
  const navigate = useNavigate();

  // Form state
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [pronouns, setPronouns] = useState(""); // NEW
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [securityQuestion, setSecurityQuestion] = useState("");
  const [securityAnswer, setSecurityAnswer] = useState("");

  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  // Validation
  const validate = () => {
    const e = {};
    if (!isEmail(email)) e.email = "Please enter a valid email address.";
    if (!isPhone(phone)) e.phone = "Please enter a valid phone number (include country code if needed).";
    if (!pronouns.trim()) e.pronouns = "Please enter your pronouns (e.g., he/him, she/her, they/them).";
    if (password.length < 8) e.password = "Password must be at least 8 characters long.";
    if (password !== confirm) e.confirm = "Passwords do not match.";
    if (!securityQuestion.trim()) e.securityQuestion = "Please provide a security question for account recovery.";
    if (!securityAnswer.trim()) e.securityAnswer = "Please provide an answer to your security question.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // Form submission
  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setServerError("");
    console.log("GOOD2");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:4000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email: email.trim(),
          phone_number: phone.trim(),
          pronouns: pronouns.trim(), // NEW
          password,
          security_question: securityQuestion.trim(),
          security_answer: securityAnswer.trim()
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Registration failed. Please try again.");
      }

      localStorage.setItem("userId", data.id);
      navigate("/profile-setup");
    } catch (err) {
      setServerError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ps-page">
      <div className="ps-panel">
         <img src="/P.png" alt="Pride STEM Logo" className="ps-logo" />

        <h2 className="forgot-pass-text">Create your account</h2>

        {serverError && (
          <Box className="mb-4">
            <div className="text-red-500 font-medium">{serverError}</div>
          </Box>
        )}

        <form className="w-10/12 mx-auto" onSubmit={handleSubmit} noValidate>

          {/* Email */}
          <Box className="mb-4 relative">
            <Tooltip title={errors.email || "Enter your email address"} placement="top">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`input ${errors.email ? 'input-error' : ''}`}
              />
            </Tooltip>
            {errors.email && <div className="text-red-500 text-sm mt-1">{errors.email}</div>}
          </Box>

          {/* Phone */}
          <Box className="mb-4 relative">
            <Tooltip title={errors.phone || "Include country code if outside Canada (e.g., +1)"} placement="top">
              <input
                type="tel"
                placeholder="Phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`input ${errors.phone ? 'input-error' : ''}`}
              />
            </Tooltip>
            {errors.phone && <div className="text-red-500 text-sm mt-1">{errors.phone}</div>}
          </Box>

          {/* Pronouns */}
          <Box className="mb-4 relative">
            <Tooltip title={errors.pronouns || "Your pronouns (e.g., he/him, she/her, they/them)"} placement="top">
              <input
                type="text"
                placeholder="Pronouns"
                value={pronouns}
                onChange={(e) => setPronouns(e.target.value)}
                className={`input ${errors.pronouns ? 'input-error' : ''}`}
              />
            </Tooltip>
            {errors.pronouns && <div className="text-red-500 text-sm mt-1">{errors.pronouns}</div>}
          </Box>

          {/* Password */}
          <Box className="mb-4 relative">
            <Tooltip title={errors.password || "Min 8 characters"} placement="top">
              <input
                type={showPw ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`input ${errors.password ? 'input-error' : ''}`}
              />
            </Tooltip>
            {errors.password && <div className="text-red-500 text-sm mt-1">{errors.password}</div>}
            <button
              type="button"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium"
              onClick={() => setShowPw((s) => !s)}
            >
              {showPw ? "Hide" : "Show"}
            </button>
          </Box>

          {/* Confirm Password */}
          <Box className="mb-4 relative">
            <Tooltip title={errors.confirm || "Re-enter your password"} placement="top">
              <input
                type={showConfirm ? "text" : "password"}
                placeholder="Confirm Password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className={`input ${errors.confirm ? 'input-error' : ''}`}
              />
            </Tooltip>
            {errors.confirm && <div className="text-red-500 text-sm mt-1">{errors.confirm}</div>}
            <button
              type="button"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium"
              onClick={() => setShowConfirm((s) => !s)}
            >
              {showConfirm ? "Hide" : "Show"}
            </button>
          </Box>

          {/* Security Question */}
          <Box className="mb-4 relative">
            <Tooltip title={errors.securityQuestion || "Create a security question for recovery"} placement="top">
              <input
                type="text"
                placeholder="Security Question"
                value={securityQuestion}
                onChange={(e) => setSecurityQuestion(e.target.value)}
                className={`input ${errors.securityQuestion ? 'input-error' : ''}`}
              />
            </Tooltip>
            {errors.securityQuestion && <div className="text-red-500 text-sm mt-1">{errors.securityQuestion}</div>}
          </Box>

          {/* Security Answer */}
          <Box className="mb-6 relative">
            <Tooltip title={errors.securityAnswer || "Answer to your security question"} placement="top">
              <input
                type="text"
                placeholder="Security Answer"
                value={securityAnswer}
                onChange={(e) => setSecurityAnswer(e.target.value)}
                className={`input ${errors.securityAnswer ? 'input-error' : ''}`}
              />
            </Tooltip>
            {errors.securityAnswer && <div className="text-red-500 text-sm mt-1">{errors.securityAnswer}</div>}
          </Box>

          {/* Submit */}
          <button type="submit" disabled={loading} className="ps-btn">
            {loading ? <CircularProgress size={20} sx={{ color: "white" }} /> : "Create Account"}
          </button>
        </form>

        <Box className="text-center text-sm text-gray-600 mt-4">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600 hover:underline">Sign in</Link>
        </Box>

      </div>
    </div>
  );
}