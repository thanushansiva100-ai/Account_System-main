import { useState, useEffect } from "react";
import "./ProductForm.css";

export default function ProductForm({ type, onSubmit, editing }) {
  const [form, setForm] = useState({
    name: "",
    category: "",
    description: "",
    type: type || "sales", // ensure type is always defined
  });

  // Load editing data if available
  useEffect(() => {
    if (editing) setForm({ ...editing, type: editing.type || type });
  }, [editing, type]);

  const change = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name || !form.type) {
      alert("Product name and type are required");
      return;
    }
    // Ensure type is always sent to backend
    onSubmit({ ...form, type: form.type });
  };

  return (
    <div className="product-form-container">
      <div className="product-form-header">
        <h3 className="product-form-title">
          {editing ? "Edit Product" : "Add New Product"}
        </h3>
        <div className="product-form-subtitle">
          {editing
            ? "Update product information"
            : "Create a new product for your inventory"}
        </div>
      </div>

      <form className="product-form-form" onSubmit={submit}>
        <div className="product-form-section">
          <h4 className="product-form-section-title">Basic Information</h4>
          <div className="product-form-grid">
            <div className="product-form-field-group">
              <label className="product-form-label">Product Name *</label>
              <input
                className="product-form-input"
                name="name"
                value={form.name}
                onChange={change}
                required
                placeholder="Enter product name"
              />
            </div>
            <div className="product-form-field-group">
              <label className="product-form-label">Product ID</label>
              <input
                className="product-form-disabled-input"
                value={editing?.productId ?? "Auto increment"}
                disabled
              />
            </div>
          </div>
        </div>

        <div className="product-form-section">
          <h4 className="product-form-section-title">Additional Details</h4>
          <div className="product-form-grid">
            <div className="product-form-field-group">
              <label className="product-form-label">Category</label>
              <input
                className="product-form-input"
                name="category"
                value={form.category}
                onChange={change}
                placeholder="Enter category (e.g., Electronics, Clothing)"
              />
            </div>
            <div className="product-form-field-group">
              <label className="product-form-label">Description</label>
              <textarea
                className="product-form-textarea"
                name="description"
                value={form.description}
                onChange={change}
                placeholder="Enter product description"
                rows="3"
              />
            </div>
          </div>
        </div>

        <div className="product-form-actions">
          <button type="submit" className="product-form-submit-button">
            {editing ? "✏️ Update Product" : "➕ Add Product"}
          </button>
        </div>
      </form>
    </div>
  );
}
