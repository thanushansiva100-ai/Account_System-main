import { useState } from "react";
import { CustomersAPI } from "../../../services/api";

export default function AddCustomerModal({ onClose, onAdd }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    description: "",
  });

  const change = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (!form.name) return alert("Customer name is required");
    try {
      const customer = await CustomersAPI.create(form);
      onAdd(customer);  // pass new customer to parent (InvoiceAdd)
      onClose();
    } catch (err) {
      console.error("Failed to add customer:", err.response?.data || err.message);
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <h3>Add Customer</h3>
        <form onSubmit={submit}>
          <input name="name" placeholder="Name" value={form.name} onChange={change} required />
          <input name="email" placeholder="Email" value={form.email} onChange={change} />
          <input name="phone" placeholder="Phone" value={form.phone} onChange={change} />
          <input name="location" placeholder="Location" value={form.location} onChange={change} />
          <input name="description" placeholder="Description" value={form.description} onChange={change} />
          <div style={{ marginTop: 10 }}>
            <button type="submit" className="btn-primary">Add Customer</button>
            <button type="button" onClick={onClose} className="btn" style={{ marginLeft: 10 }}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
