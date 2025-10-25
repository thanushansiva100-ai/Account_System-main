import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CustomersAPI } from "../../services/api";
import "./CustomerForm.css";

export default function CustomerForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    description: "",
  });

  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    if (id) {
      const load = async () => {
        const data = await CustomersAPI.get(id);
        setForm(data);
      };
      load();
    }
  }, [id]);

  const change = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    console.log("Submitting customer:", form); // debug
    try {
      if (id) await CustomersAPI.update(id, form);
      else await CustomersAPI.create(form);
      navigate("/sales/customers");
    } catch (err) {
      console.error("Failed to submit:", err.response?.data || err.message);
    }
  };

  return (
    <div className="customer-form-container">
      <div className="customer-form-header">
        <h2 className="customer-form-title">
          {id ? "Edit Customer" : "Add Customer"}
        </h2>
        <div className="customer-form-subtitle">
          {id ? "Update customer information" : "Create a new customer profile"}
        </div>
      </div>

      <form className="customer-form-form" onSubmit={submit}>
        <div className="customer-form-section">
          <h3 className="customer-form-section-title">🏢 Basic Information</h3>
          <div className="customer-form-grid">
            <div className="customer-form-field-group">
              <label className="customer-form-label">Full Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={change}
                required
                className="customer-form-input"
                placeholder="Enter customer's full name"
              />
            </div>
            <div className="customer-form-field-group">
              <label className="customer-form-label">Email Address</label>
              <input
                name="email"
                value={form.email}
                onChange={change}
                className="customer-form-input"
                placeholder="customer@example.com"
                type="email"
              />
            </div>
          </div>
        </div>

        <div className="customer-form-section">
          <h3 className="customer-form-section-title">📞 Contact Details</h3>
          <div className="customer-form-grid">
            <div className="customer-form-field-group">
              <label className="customer-form-label">Phone Number</label>
              <input
                name="phone"
                value={form.phone}
                onChange={change}
                className="customer-form-input"
                placeholder="+1 (555) 123-4567"
                type="tel"
              />
            </div>
            <div className="customer-form-field-group">
              <label className="customer-form-label">Location</label>
              <input
                name="location"
                value={form.location}
                onChange={change}
                className="customer-form-input"
                placeholder="City, State, Country"
              />
            </div>
          </div>
        </div>

        <div className="customer-form-section">
          <h3 className="customer-form-section-title">
           📝 Additional Information
          </h3>
          <div className="customer-form-field-group">
            <label className="customer-form-label">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={change}
              className="customer-form-textarea"
              placeholder="Add any additional notes or information about this customer..."
              rows={4}
            />
          </div>
        </div>

        <div className="customer-form-actions">
          <button
            type="button"
            className="customer-form-back-button"
            onClick={() => navigate("/sales/customers")}
          >
            ← Back to Customers
          </button>
          <button
            type="button"
            className="customer-form-cancel-button"
            onClick={() => navigate("/sales/customers")}
          >
            Cancel
          </button>
          <button type="submit" className="customer-form-submit-button">
            {id ? "✏️ Update Customer" : "➕ Add Customer"}
          </button>
        </div>
      </form>
    </div>
  );
}
