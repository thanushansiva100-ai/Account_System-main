import { useEffect, useState } from "react";
import { VendorsAPI } from "../../services/api";
import { useParams, useNavigate } from "react-router-dom";
import "./VendorView.css";

export default function VendorView() {
  const { id } = useParams();
  const [vendor, setVendor] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    VendorsAPI.get(id).then(setVendor);
  }, [id]);

  if (!vendor)
    return (
      <div className="vendor-view-loading-container">
        <div className="vendor-view-loading-spinner"></div>
        <div className="vendor-view-loading-text">
          Loading vendor details...
        </div>
      </div>
    );

  return (
    <div className="vendor-view-container">
      <div className="vendor-view-header">
        <h2 className="vendor-view-title">Vendor Details</h2>
        <div className="vendor-view-subtitle">
          View vendor information and details
        </div>
      </div>

      <div className="vendor-view-content">
        <div className="vendor-view-card">
          <div className="vendor-view-card-header">
            <div className="vendor-view-vendor-avatar">
              <span className="vendor-view-avatar-text">
                {vendor.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="vendor-view-vendor-info">
              <h3 className="vendor-view-vendor-name">{vendor.name}</h3>
              <div className="vendor-view-vendor-id">#{vendor.vendorId}</div>
              {vendor.vatId && (
                <div className="vendor-view-vendor-vatid">VAT ID: {vendor.vatId}</div>
              )}
            </div>
          </div>

          <div className="vendor-view-details-grid">
            <div className="vendor-view-detail-item">
              <div className="vendor-view-detail-icon">📧</div>
              <div className="vendor-view-detail-content">
                <div className="vendor-view-detail-label">Email</div>
                <div className="vendor-view-detail-value">
                  {vendor.email || "Not provided"}
                </div>
              </div>
            </div>

            <div className="vendor-view-detail-item">
              <div className="vendor-view-detail-icon">📞</div>
              <div className="vendor-view-detail-content">
                <div className="vendor-view-detail-label">Phone</div>
                <div className="vendor-view-detail-value">
                  {vendor.phone || "Not provided"}
                </div>
              </div>
            </div>

            <div className="vendor-view-detail-item">
              <div className="vendor-view-detail-icon">📍</div>
              <div className="vendor-view-detail-content">
                <div className="vendor-view-detail-label">Address</div>
                <div className="vendor-view-detail-value">
                  {vendor.address || "Not provided"}
                </div>
              </div>
            </div>

            <div className="vendor-view-detail-item">
              <div className="vendor-view-detail-icon">🏙️</div>
              <div className="vendor-view-detail-content">
                <div className="vendor-view-detail-label">City</div>
                <div className="vendor-view-detail-value">
                  {vendor.city || "Not provided"}
                </div>
              </div>
            </div>

            <div className="vendor-view-detail-item">
              <div className="vendor-view-detail-icon">🌍</div>
              <div className="vendor-view-detail-content">
                <div className="vendor-view-detail-label">Country</div>
                <div className="vendor-view-detail-value">
                  {vendor.country || "Not provided"}
                </div>
              </div>
            </div>

            <div className="vendor-view-detail-item">
              <div className="vendor-view-detail-icon">📮</div>
              <div className="vendor-view-detail-content">
                <div className="vendor-view-detail-label">Postal Code</div>
                <div className="vendor-view-detail-value">
                  {vendor.postalCode || "Not provided"}
                </div>
              </div>
            </div>

            <div className="vendor-view-detail-item-full">
              <div className="vendor-view-detail-icon">📝</div>
              <div className="vendor-view-detail-content">
                <div className="vendor-view-detail-label">Description</div>
                <div className="vendor-view-detail-value">
                  {vendor.description || "No description provided"}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="vendor-view-actions">
          <button
            className="vendor-view-edit-button"
            onClick={() => navigate(`/purchases/vendors/edit/${id}`)}
          >
            ✏️ Edit Vendor
          </button>
          <button
            className="vendor-view-back-button"
            onClick={() => navigate("/purchases/vendors")}
          >
            ← Back to Vendors
          </button>
        </div>
      </div>
    </div>
  );
}
