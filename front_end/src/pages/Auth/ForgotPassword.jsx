import React, { useState } from "react";
import { AuthAPI } from "../../services/api";
import styles from "./LoginPageStyles";
import { useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await AuthAPI.forgotPassword({ email });
      if (res && res.success) {
        setMessage("OTP sent to your email. Please enter it to continue.");
        navigate("/confirm-otp", { state: { email } });
      } else {
        setError(res?.error || "Failed to send reset instructions.");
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
          <h1 style={{ marginBottom: 8 }}>Forgot Password</h1>
          <p style={{ marginBottom: 16, color: '#555' }}>Enter your email to receive password reset instructions.</p>
          {message && <p style={{ color: 'green', fontSize: 14 }}>{message}</p>}
          {error && <p style={styles.error}>{error}</p>}
          <form onSubmit={handleSubmit}>
            <label style={styles.label}>
              <span>📧 Email</span>
              <input
                type="email"
                name="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                style={styles.input}
                required
              />
            </label>
            <div style={{ textAlign: "center" }}>
              <button type="submit" style={styles.button} disabled={loading}>
                {loading ? "Sending..." : "Send Reset Link"}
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
