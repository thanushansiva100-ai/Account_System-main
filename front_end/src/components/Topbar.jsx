import React from "react";
import admin from "../assets/admin.png";
import { useNavigate } from "react-router-dom";
import "./Topbar.css";

export default function Topbar() {
  const [isOpen, setIsOpen] = React.useState(false);
  const navigate = useNavigate();

  const toggleDropdown = () => setIsOpen(!isOpen);

  const handleLogout = () => {
    localStorage.removeItem("user"); // Clear user session
    navigate("/login"); // Redirect to login page
  };

  // ✅ Get user info from localStorage
  const userStr = localStorage.getItem("user");
  const user = userStr && userStr !== "undefined" ? JSON.parse(userStr) : {};
  const displayName = user.name || "User";
  const displayEmail = user.email || "";

  return (
    <div className="topbar-container">
      <h3 className="topbar-welcome-title">Welcome to Innovay Financial</h3>

      {/* User Box */}
      <div className="topbar-user-box" onClick={toggleDropdown}>
        <span className="topbar-user-name">{displayName}</span>
        <img src={admin} alt="admin" className="topbar-admin-image" />
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div className="topbar-dropdown">
          {/* Profile Image */}
          <div className="topbar-profile-image-wrapper">
            <img src={admin} alt="admin" className="topbar-profile-image" />
          </div>

          {/* User Details */}
          <div className="topbar-details">
            <div className="topbar-greeting">Hi, {displayName}!</div>
            <div className="topbar-email">{displayEmail}</div>
          </div>

          {/* Divider */}
          <div className="topbar-divider"></div>

          {/* Logout */}
          <div className="topbar-logout" onClick={handleLogout}>
            Logout
          </div>
        </div>
      )}
    </div>
  );
}
