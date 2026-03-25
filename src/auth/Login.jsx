import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import "./Login.css";
import logoSrc from "../assets/Untitled12.png";

const Login = () => {

  const [activeTab, setActiveTab] = useState("public");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    // You might want to clear inputs or change behavior based on tab
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return;

    if (!agreeToTerms) {
      alert("Please agree to the Terms of Use.");
      return;
    }

    if (password !== "1234") {
      alert("Invalid password");
      return;
    }

    const lowerEmail = email.toLowerCase();
    let expectedRole = null;

    if (lowerEmail === "abishek") {
      expectedRole = "public";
    } else if (lowerEmail === "akeel") {
      expectedRole = "asha";
    } else if (lowerEmail === "aishu") {
      expectedRole = "admin";
    } else {
      alert("Access denied: No permission to enter");
      return;
    }

    if (activeTab !== expectedRole) {
      alert(`Access denied: ${email} is not authorized for the selected role.`);
      return;
    }

    // Call login from AuthContext
    login({ email, role: activeTab });

    // Navigate based on role
    if (activeTab === 'asha') {
      navigate("/worker-dashboard");
    } else if (activeTab === 'admin') {
      navigate("/official-dashboard");
    } else {
      navigate("/dashboard");
    }
  };

  return (
    <div className="login-container">
      {/* Top Logo Section */}
      <div className="login-header-logo">
        <img
          src={logoSrc}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Ministry_of_Health_India.svg/640px-Ministry_of_Health_India.svg.png"; // Fallback
          }}
          alt="Ministry of Health and Family Welfare"
          className="ministry-logo"
        />
      </div>

      <div className="login-card">
        <h2 className="login-heading">Sign In to your account via</h2>
        <h1 className="login-title">Community Health</h1>

        {/* Tabs */}
        <div className="login-tabs">
          <button
            className={`tab-btn ${activeTab === 'public' ? 'active' : ''}`}
            onClick={() => handleTabChange('public')}
          >
            Public
          </button>
          <button
            className={`tab-btn ${activeTab === 'asha' ? 'active' : ''}`}
            onClick={() => handleTabChange('asha')}
          >
            Worker
          </button>
          <button
            className={`tab-btn ${activeTab === 'admin' ? 'active' : ''}`}
            onClick={() => handleTabChange('admin')}
          >
            Official
          </button>
        </div>

        {/* Login Form */}
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group floating-label">
            <label className="input-label">Username / Mobile</label>
            <input
              type="text"
              placeholder="Enter username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group floating-label">
            <label className="input-label">Password</label>
            <input
              type="password"
              placeholder="Enter password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="form-links">
            <a href="#" className="forgot-link">Forgot User ID</a>
            <a href="#" className="forgot-link">Forgot Password</a>
          </div>

          <div className="form-consent">
            <input
              type="checkbox"
              id="consent"
              checked={agreeToTerms}
              onChange={(e) => setAgreeToTerms(e.target.checked)}
            />
            <label htmlFor="consent">
              I consent to Community Health <a href="#">terms of use</a>.
            </label>
          </div>

          <button type="submit" className="login-btn">
            Sign In
          </button>
        </form>

        {/* Footer */}
        <div className="login-footer">
          <p>Don't have an account? <a href="#">Sign up</a></p>
        </div>
      </div>
    </div>
  );
};

export default Login;
