import { useState } from "react";
import { ProductsAPI } from "../../../services/api";
import "./AddProductModal.css";

export default function AddProductModal({ type = "sales", onClose, onAdd }) {
  const [form, setForm] = useState({
    name: "",
    category: "",
    description: "",
    type,
  });

  const change = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name) return alert("Product name is required");
    try {
      const product = await ProductsAPI.create(form);
      onAdd(product); // pass new product to parent
      onClose();
    } catch (err) {
      console.error(
        "Failed to add product:",
        err.response?.data || err.message
      );
    }
  };

  return (
    <div className="add-product-modal-overlay">
      <div className="add-product-modal-container">
        <div className="add-product-modal-header">
          <h3 className="add-product-modal-title">Add New Product</h3>
          <button
            type="button"
            className="add-product-modal-close-button"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="add-product-modal-body">
          <div className="add-product-modal-description">
            Create a new product for your {type} inventory
          </div>

          <form className="add-product-modal-form" onSubmit={submit}>
            <div className="add-product-modal-field-group">
              <label className="add-product-modal-label">Product Name *</label>
              <input
                name="name"
                placeholder="Enter product name"
                value={form.name}
                onChange={change}
                required
                className="add-product-modal-input"
              />
            </div>

            <div className="add-product-modal-field-group">
              <label className="add-product-modal-label">Category</label>
              <input
                name="category"
                placeholder="Enter product category"
                value={form.category}
                onChange={change}
                className="add-product-modal-input"
              />
            </div>

            <div className="add-product-modal-field-group">
              <label className="add-product-modal-label">Description</label>
              <textarea
                name="description"
                placeholder="Enter product description"
                value={form.description}
                onChange={change}
                className="add-product-modal-textarea"
                rows={3}
              />
            </div>

            <div className="add-product-modal-actions">
              <button
                type="button"
                onClick={onClose}
                className="add-product-modal-cancel-button"
              >
                Cancel
              </button>
              <button type="submit" className="add-product-modal-submit-button">
                ➕ Add Product
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
