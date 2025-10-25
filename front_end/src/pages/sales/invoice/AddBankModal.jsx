import { useState } from "react";
import { BanksAPI } from "../../../services/api";

export default function AddBankModal({ onClose, onAdded }) {
  const [form, setForm] = useState({
    name: "",
    owner: "",
    accountNumber: "",
    branch: "",
    accountType: "Savings"
  });

  const change = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    try {
      const newBank = await BanksAPI.create(form);
      onAdded?.(newBank); // send back to parent
      onClose?.();
    } catch (err) {
      alert("Failed to save bank: " + err.message);
    }
  };

  return (
    <div className="modal">
      <div className="modal-content" style={{ maxWidth: 520 }}>
        <h3>Add Bank</h3>
        <form onSubmit={submit}>
          <input name="name" placeholder="Bank Name" value={form.name} onChange={change} required />
          <input name="owner" placeholder="Owner Name" value={form.owner} onChange={change} required />
          <input name="accountNumber" placeholder="Account Number" value={form.accountNumber} onChange={change} required />
          <input name="branch" placeholder="Branch" value={form.branch} onChange={change} />
          <select name="accountType" value={form.accountType} onChange={change} required>
            <option value="Savings">Savings</option>
            <option value="Current">Current</option>
            <option value="Fixed Deposit">Fixed Deposit</option>
          </select>
          <div style={{ marginTop: 10 }}>
            <button type="submit" className="btn-primary">Save</button>
            <button type="button" className="btn" onClick={onClose} style={{ marginLeft: 8 }}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
