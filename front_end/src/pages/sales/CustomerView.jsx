import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { CustomersAPI } from "../../services/api";
import "./CustomerView.css";

export default function CustomerView() {
  const [customer, setCustomer] = useState(null);
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      const data = await CustomersAPI.get(id);
      setCustomer(data);
    };
    load();
  }, [id]);

  if (!customer)
    return (
      <div className="customer-view-loading-container">
        <div className="customer-view-loading-spinner"></div>
        <div className="customer-view-loading-text">
          Loading customer details...
        </div>
      </div>
    );

  return (
    <div className="customer-view-container">
      <div className="customer-view-header">
        <h2 className="customer-view-title">Customer Details</h2>
        <div className="customer-view-subtitle">
          View customer information and details
        </div>
      </div>

      <div className="customer-view-content">
        <div className="customer-view-card">
          <div className="customer-view-card-header">
            <div className="customer-view-customer-avatar">
              <span className="customer-view-avatar-text">
                {customer.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="customer-view-customer-info">
              <h3 className="customer-view-customer-name">{customer.name}</h3>
              <div className="customer-view-customer-id">
                #{customer.customerId}
              </div>
            </div>
          </div>

          <div className="customer-view-details-grid">
            <div className="customer-view-detail-item">
              <div className="customer-view-detail-label">
                <span className="customer-view-detail-icon">📧</span>
                Email Address
              </div>
              <div className="customer-view-detail-value">
                {customer.email || (
                  <span className="customer-view-empty-value">
                    Not provided
                  </span>
                )}
              </div>
            </div>

            <div className="customer-view-detail-item">
              <div className="customer-view-detail-label">
                <span className="customer-view-detail-icon">📞</span>
                Phone Number
              </div>
              <div className="customer-view-detail-value">
                {customer.phone || (
                  <span className="customer-view-empty-value">
                    Not provided
                  </span>
                )}
              </div>
            </div>

            <div className="customer-view-detail-item">
              <div className="customer-view-detail-label">
                <span className="customer-view-detail-icon">📍</span>
                Location
              </div>
              <div className="customer-view-detail-value">
                {customer.location || (
                  <span className="customer-view-empty-value">
                    Not provided
                  </span>
                )}
              </div>
            </div>

            <div className="customer-view-detail-item">
              <div className="customer-view-detail-label">
                <span className="customer-view-detail-icon">📝</span>
                Description
              </div>
              <div className="customer-view-detail-value">
                {customer.description || (
                  <span className="customer-view-empty-value">
                    No description provided
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="customer-view-actions">
          <button
            className="customer-view-edit-button"
            onClick={() => navigate(`/sales/customers/edit/${id}`)}
          >
            ✏️ Edit Customer
          </button>
          <button
            className="customer-view-back-button"
            onClick={() => navigate(-1)}
          >
            ← Back to Customers
          </button>
        </div>
      </div>
    </div>
  );
}
