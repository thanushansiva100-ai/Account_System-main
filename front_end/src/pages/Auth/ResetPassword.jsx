import React, { useState } from "react";
import { AuthAPI } from "../../services/api";
import styles from "./LoginPageStyles";
import { useNavigate, useLocation } from "react-router-dom";

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || "";
  React.useEffect(() => {
    if (!location.state?.email) {
      navigate("/login");
    }
  }, [location.state, navigate]);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      // Call backend API to reset password
      const res = await AuthAPI.resetPassword({ email, password });
      if (res && res.success) {
        setSuccess("Password reset successful. You can now login.");
        setTimeout(() => navigate("/login"), 2000);
      } else {
        setError(res?.error || "Failed to reset password");
      }
    } catch (err) {
      setError("Network error");
    }
    setLoading(false);
  };

  return (
    <div style={styles.container}>
      {/* Logo and brand in the top-left corner */}
      <div style={styles.logoContainer}>
        <img src={require('../../assets/logo.png')} alt="Logo" style={styles.logo} />
        <span style={styles.brand}>Accounting System</span>
      </div>
      {/* Left panel */}
      <div style={styles.left}>
        <div style={styles.formWrapper}>
          <h1 style={{ marginBottom: 8 }}>Reset Password</h1>
          <p style={{ marginBottom: 16, color: '#555' }}>Enter your new password.</p>
          {success && <p style={{ color: 'green', fontSize: 14 }}>{success}</p>}
          {error && <p style={styles.error}>{error}</p>}
          <form onSubmit={handleSubmit}>
            <label style={styles.label}>
              <span>🔒 New Password</span>
              <input
                type="password"
                name="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={styles.input}
                required
              />
            </label>
            <label style={styles.label}>
              <span>🔒 Confirm Password</span>
              <input
                type="password"
                name="confirm"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                style={styles.input}
                required
              />
            </label>
            <div style={{ textAlign: "center" }}>
              <button type="submit" style={styles.button} disabled={loading}>
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </div>
          </form>
        </div>
      </div>
      {/* Right panel */}
      <div style={styles.right}>
        <div style={styles.imageContainer}>
          <img src={require('../../assets/accounting.jpg')} alt="Accounting" style={styles.image} />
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
