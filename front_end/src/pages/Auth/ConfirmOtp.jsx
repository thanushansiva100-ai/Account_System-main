import React, { useState } from "react";
import { AuthAPI } from "../../services/api";
import styles from "./LoginPageStyles";
import { useNavigate, useLocation } from "react-router-dom";

export default function ConfirmOtp() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || "";
  React.useEffect(() => {
    if (!location.state?.email) {
      navigate("/forgot-password");
    }
  }, [location.state, navigate]);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      // Call backend API to verify OTP
      const res = await AuthAPI.verifyOtp({ email, otp });
      if (res && res.success) {
        navigate("/reset-password", { state: { email } });
      } else {
        setError(res?.error || "Invalid OTP");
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
          <h1 style={{ marginBottom: 8 }}>Confirm OTP</h1>
          <p style={{ marginBottom: 16, color: '#555' }}>Enter the OTP sent to your email.</p>
          {error && <p style={styles.error}>{error}</p>}
          <form onSubmit={handleSubmit}>
            <label style={styles.label}>
              <span>🔑 OTP</span>
              <input
                type="text"
                name="otp"
                value={otp}
                onChange={e => setOtp(e.target.value)}
                style={styles.input}
                required
              />
            </label>
            <div style={{ textAlign: "center" }}>
              <button type="submit" style={styles.button} disabled={loading}>
                {loading ? "Verifying..." : "Verify OTP"}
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
