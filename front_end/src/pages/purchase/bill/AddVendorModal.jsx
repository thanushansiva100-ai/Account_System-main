// src/pages/purchase/bill/AddVendorModal.jsx
import { useState } from "react";
import { VendorsAPI } from '../../../services/api';


export default function AddVendorModal({ onClose, onAdd }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    description: "",
  });

  const change = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name) return alert("Vendor name is required");
    try {
      const vendor = await VendorsAPI.create(form);
      onAdd(vendor); // send newly added vendor back to parent
      onClose();
    } catch (err) {
      console.error("Failed to add vendor:", err.response?.data || err.message);
      alert("Failed to add vendor. Check console.");
    }
  };

  return (
    <div className="modal">
      <div className="modal-content" style={{ maxWidth: 500 }}>
        <h3>Add Vendor</h3>
        <form onSubmit={submit}>
          <input name="name" placeholder="Vendor Name" value={form.name} onChange={change} required />
          <input name="email" placeholder="Email" value={form.email} onChange={change} />
          <input name="phone" placeholder="Phone" value={form.phone} onChange={change} />
          <input name="location" placeholder="Location" value={form.location} onChange={change} />
          <input name="description" placeholder="Description" value={form.description} onChange={change} />
          <div style={{ marginTop: 10 }}>
            <button type="submit" className="btn-primary">Add Vendor</button>
            <button type="button" onClick={onClose} className="btn" style={{ marginLeft: 10 }}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
