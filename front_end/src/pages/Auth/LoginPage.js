import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../../assets/logo.png";
import accountingImg from "../../assets/accounting.jpg";
import styles from "./LoginPageStyles";

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false); // State for toggling password visibility

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(""); // Clear previous errors
    try {
      const res = await fetch("http://localhost:5001/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        // Store the user object exactly as received from backend (includes sidebarAccess)
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate("/dashboard"); // Redirect to dashboard after login
      } else {
        setError(data.error || "Login failed");
        localStorage.removeItem("user"); // Remove invalid user
      }
    } catch (err) {
      setError("Network error");
    }
  };

  return (
    <div style={styles.container}>
      {/* Logo and brand in the top-left corner */}
      <div style={styles.logoContainer}>
        <img src={logo} alt="Logo" style={styles.logo} />
        <span style={styles.brand}>Accounting System</span>
      </div>

      {/* Left panel */}
      <div style={styles.left}>
        <div style={styles.formWrapper}>
          <div style={styles.welcomeSection}>
            <h1 style={styles.welcomeTitle}>Welcome Back! 👋</h1>
          </div>

          {error && (
            <div style={styles.errorContainer}>
              <span style={styles.errorIcon}>⚠️</span>
              <p style={styles.error}>{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <span style={styles.labelText}>📧 Email Address</span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  style={styles.input}
                  placeholder="Enter your email address"
                  required
                />
              </label>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>
                <div style={styles.passwordHeader}>
                  <span style={styles.labelText}>🔒 Password</span>
                  <a href="/forgot-password" style={styles.forgotLink}>
                    Forgot password?
                  </a>
                </div>
                <div style={styles.passwordContainer}>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    style={styles.input}
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={styles.eyeButton}
                  >
                    {showPassword ? "👁️" : "🙈"}
                  </button>
                </div>
              </label>
            </div>

            <div style={styles.buttonContainer}>
              <button type="submit" style={styles.button}>
                <span style={styles.buttonIcon}>🚀</span>
                <span style={styles.buttonText}>Sign In</span>
              </button>
            </div>
          </form>

          <div style={styles.footer}>
            <p style={styles.footerText}>
              Contact your administrator for account access
            </p>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div style={styles.right}>
        <div style={styles.imageContainer}>
          <img src={accountingImg} alt="Accounting" style={styles.image} />
          <div style={styles.imageOverlay}>
            <h2 style={styles.overlayTitle}>Streamline Your Accounting</h2>
            <p style={styles.overlaySubtitle}>
              Manage your finances with ease and precision
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
