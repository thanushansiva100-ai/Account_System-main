// src/pages/Purchase/VendorForm.jsx
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { VendorsAPI } from "../../services/api";
import "./VendorForm.css";


export default function VendorForm() {
  const [form, setForm] = useState({
    name: "",
    vatId: "",
    address: "",
    email: "",
    phone: "",
    city: "",
    country: "",
    postalCode: "",
    description: "",
  });

  const navigate = useNavigate();
  const { id } = useParams();

  // Load vendor data if editing
  useEffect(() => {
    if (id) {
      const load = async () => {
        try {
          const data = await VendorsAPI.get(id);
          if (data) {
            setForm(data);
          } else {
            console.error("Vendor not found");
          }
        } catch (err) {
          console.error("Failed to load vendor:", err);
        }
      };
      load();
    }
  }, [id]);

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (id) await VendorsAPI.update(id, form);
      else await VendorsAPI.create(form);
      navigate("/purchases/vendors");
    } catch (err) {
      console.error("Failed to save vendor:", err);
      alert("Error saving vendor. Check console.");
    }
  };

  return (
    <div className="vendor-form-container">
      <div className="vendor-form-header">
        <h2 className="vendor-form-title">
          {id ? "Edit Vendor" : "Add Vendor"}
        </h2>
        <div className="vendor-form-subtitle">
          {id ? "Update vendor information" : "Add a new vendor to your system"}
        </div>
      </div>
      
      <form className="vendor-form-form" onSubmit={handleSubmit}>
        <div className="vendor-form-sections">
          <div className="vendor-form-section">
            <h4 className="vendor-form-section-title">🏢 Basic Information</h4>
            <div className="vendor-form-grid">
              <div className="vendor-form-field-group">
                <label className="vendor-form-label">Vendor Name *</label>
                <input
                  className="vendor-form-input"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter vendor name"
                />
              </div>
              <div className="vendor-form-field-group">
                <label className="vendor-form-label">VAT ID</label>
                <input
                  className="vendor-form-input"
                  name="vatId"
                  value={form.vatId}
                  onChange={handleChange}
                  placeholder="Enter VAT ID"
                />
              </div>
              <div className="vendor-form-field-group">
                <label className="vendor-form-label">Address</label>
                <input
                  className="vendor-form-input"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter vendor address"
                />
              </div>
            </div>
          </div>

          <div className="vendor-form-section">
            <h4 className="vendor-form-section-title">
              📞 Contact Information
            </h4>
            <div className="vendor-form-grid">
              <div className="vendor-form-field-group">
                <label className="vendor-form-label">Email</label>
                <input
                  className="vendor-form-input"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                />
              </div>
              <div className="vendor-form-field-group">
                <label className="vendor-form-label">Phone</label>
                <input
                  className="vendor-form-input"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </div>
            </div>
          </div>

          <div className="vendor-form-section">
            <h4 className="vendor-form-section-title">🌍 Location Details</h4>
            <div className="vendor-form-grid">
              <div className="vendor-form-field-group">
                <label className="vendor-form-label">City</label>
                <input
                  className="vendor-form-input"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="Enter city"
                />
              </div>
              <div className="vendor-form-field-group">
                <label className="vendor-form-label">Country</label>
                <input
                  className="vendor-form-input"
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  placeholder="Enter country"
                />
              </div>
            </div>
          </div>

          <div className="vendor-form-section">
            <h4 className="vendor-form-section-title">
              📝 Additional Information
            </h4>
            <div className="vendor-form-grid">
              <div className="vendor-form-field-group">
                <label className="vendor-form-label">Postal Code</label>
                <input
                  className="vendor-form-input"
                  name="postalCode"
                  value={form.postalCode}
                  onChange={handleChange}
                  placeholder="Enter postal code"
                />
              </div>
              <div className="vendor-form-field-group">
                <label className="vendor-form-label">Description</label>
                <textarea
                  className="vendor-form-textarea"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Enter vendor description"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="vendor-form-actions">
          <button
            type="button"
            className="vendor-form-back-button"
            onClick={() => navigate("/purchases/vendors")}
          >
            ← Back to Vendors
          </button>
          <button type="submit" className="vendor-form-submit-button">
            {id ? "✏️ Update Vendor" : "➕ Add Vendor"}
          </button>
        </div>
      </form>
    </div>
  );
}
