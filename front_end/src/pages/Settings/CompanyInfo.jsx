import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
export default function CompanyInfo() {
  const [company, setCompany] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://localhost:5001/api/company")
      .then((res) => res.json())
      .then((data) => setCompany(data));
  }, []);

  if (!company) {
    return (
      <div className="user-management-container" style={{ minHeight: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>⏳</div>
          <div style={{ color: '#64748b', fontSize: 18 }}>Loading company information...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="user-management-container">
      <div className="user-management-header">
        <h2 className="user-management-title">🏢 Company Information</h2>
        <div className="user-management-subtitle">
          View and manage your company details
        </div>
        <div className="user-management-navigation">
          <button
            className="user-management-nav-button-active"
            onClick={() => navigate("/settings")}
          >
             Settings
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

      <div className="user-management-form-section" style={{ maxWidth: 700, margin: '0 auto' }}>
        <div className="user-management-form-header">
          <h3 className="user-management-form-title">Company Details</h3>
          <div className="user-management-form-subtitle">All your company information at a glance</div>
        </div>
        <div style={{ display: 'grid', gap: 24 }}>
          <div className="user-management-form-row">
            <div className="user-management-input-group">
              <label className="user-management-label">Company Name</label>
              <div className="user-management-input" style={{ background: '#f8fafc', fontWeight: 600 }}>{company.name}</div>
            </div>
            <div className="user-management-input-group">
              <label className="user-management-label">Address</label>
              <div className="user-management-input" style={{ background: '#f8fafc' }}>{company.address}</div>
            </div>
          </div>
          <div className="user-management-form-row">
            <div className="user-management-input-group">
              <label className="user-management-label">City</label>
              <div className="user-management-input" style={{ background: '#f8fafc' }}>{company.city}</div>
            </div>
            <div className="user-management-input-group">
              <label className="user-management-label">Postal Code</label>
              <div className="user-management-input" style={{ background: '#f8fafc' }}>{company.postalCode}</div>
            </div>
          </div>
          <div className="user-management-form-row">
            <div className="user-management-input-group">
              <label className="user-management-label">Phone</label>
              <div className="user-management-input" style={{ background: '#f8fafc' }}>{company.phone}</div>
            </div>
            <div className="user-management-input-group">
              <label className="user-management-label">Email</label>
              <div className="user-management-input" style={{ background: '#f8fafc' }}>{company.email}</div>
            </div>
          </div>
          <div className="user-management-form-row">
            <div className="user-management-input-group">
              <label className="user-management-label">VAT ID</label>
              <div className="user-management-input" style={{ background: '#f8fafc' }}>{company.vatId}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
