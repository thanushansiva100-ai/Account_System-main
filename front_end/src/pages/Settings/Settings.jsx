
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./UserManagement.css";


export default function Settings() {
  const navigate = useNavigate();
  const [company, setCompany] = useState({
    name: "",
    address: "",
    city: "",
    postalCode: "",
    phone: "",
    email: "",
    vatId: "",
  });

  useEffect(() => {
    fetch("http://localhost:5001/api/company")
      .then((res) => res.json())
      .then((data) => {
        if (data) setCompany(prev => ({ ...prev, ...data }));
      });
  }, []);

  const handleChange = (e) => {
    setCompany({ ...company, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await fetch("http://localhost:5001/api/company", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(company),
    });
    navigate("/settings/company-info");
  };

  return (
    <div className="user-management-container">
      <div className="user-management-header">
        <h2 className="user-management-title">⚙️ Settings</h2>
        <div className="user-management-subtitle">
          Manage your account and company information
        </div>
        <div className="user-management-navigation">
          <button
            className="user-management-nav-button-active"
            onClick={() => {}}
          >
           General Settings
          </button>
          <button
            className="user-management-nav-button"
            onClick={() => navigate("/settings/user-management")}
          >
             User Management
          </button>
          <button
            className="user-management-nav-button"
            onClick={() => navigate("/settings/privacy-policy")}
          >
            Notes & Terms
          </button>
        </div>
      </div>

      <div className="user-management-form-section">
        <div className="user-management-form-header">
          <h3 className="user-management-form-title">Company Information</h3>
          <div className="user-management-form-subtitle">
            Update your company details and contact information
          </div>
        </div>
        <form className="user-management-user-form" onSubmit={handleSubmit}>
          <div className="user-management-form-row">
            <div className="user-management-input-group">
              <label className="user-management-label">Company Name</label>
              <input
                type="text"
                name="name"
                value={company.name}
                onChange={handleChange}
                required
                className="user-management-input"
                placeholder="Enter company name"
              />
            </div>
            <div className="user-management-input-group">
              <label className="user-management-label">Address</label>
              <input
                type="text"
                name="address"
                value={company.address}
                onChange={handleChange}
                required
                className="user-management-input"
                placeholder="Enter company address"
              />
            </div>
          </div>
          <div className="user-management-form-row">
            <div className="user-management-input-group">
              <label className="user-management-label">City</label>
              <input
                type="text"
                name="city"
                value={company.city}
                onChange={handleChange}
                required
                className="user-management-input"
                placeholder="Enter city"
              />
            </div>
            <div className="user-management-input-group">
              <label className="user-management-label">Postal Code</label>
              <input
                type="text"
                name="postalCode"
                value={company.postalCode}
                onChange={handleChange}
                required
                className="user-management-input"
                placeholder="Enter postal code"
              />
            </div>
          </div>
          <div className="user-management-form-row">
            <div className="user-management-input-group">
              <label className="user-management-label">Phone</label>
              <input
                type="text"
                name="phone"
                value={company.phone}
                onChange={handleChange}
                required
                className="user-management-input"
                placeholder="Enter phone number"
              />
            </div>
            <div className="user-management-input-group">
              <label className="user-management-label">Email</label>
              <input
                type="email"
                name="email"
                value={company.email}
                onChange={handleChange}
                required
                className="user-management-input"
                placeholder="Enter email address"
              />
            </div>
          </div>
          <div className="user-management-form-row">
            <div className="user-management-input-group">
              <label className="user-management-label">VAT ID</label>
              <input
                type="text"
                name="vatId"
                value={company.vatId}
                onChange={handleChange}
                className="user-management-input"
                placeholder="Enter VAT ID"
                required
              />
            </div>
          </div>
          <div className="user-management-form-actions">
            <button
              type="submit"
              className="user-management-submit-button"
            >
              💾 Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
