import { useState, useEffect } from "react";
import { VATAPI } from "../../../services/api";

export default function AddVatModal({ onClose, onAdded }) {
  const [description, setDescription] = useState("");
  const [vatPercent, setVatPercent] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [rates, setRates] = useState([]);

  useEffect(() => {
    loadRates();
  }, []);

  const loadRates = async () => {
    try {
      const data = await VATAPI.rates();
      setRates(data || []);
    } catch (err) {
      console.error("Failed to load VAT rates:", err);
    }
  };

  const handleSave = async () => {
    if (!description || vatPercent === "") return alert("Enter description and VAT %");
    try {
      const payload = { description, percentage: Number(vatPercent) }; // backend expects 'percentage'
      let saved;
      if (editingId) {
        saved = await VATAPI.updateRate(editingId, payload);
        setEditingId(null);
      } else {
        saved = await VATAPI.addRate(payload);
        onAdded?.(saved); // send new rate back to parent
      }
      setDescription("");
      setVatPercent("");
      loadRates();
    } catch (err) {
      console.error("Failed to save VAT rate:", err.response?.data || err.message);
      alert("Error saving VAT rate. Check console for details.");
    }
  };

  const handleEdit = (rate) => {
    setDescription(rate.description);
    setVatPercent(rate.percentage);
    setEditingId(rate._id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await VATAPI.removeRate(id);
      loadRates();
    } catch (err) {
      console.error("Failed to delete VAT rate:", err);
      alert("Error deleting VAT rate.");
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <h3>{editingId ? "Edit VAT Rate" : "Add VAT Rate"}</h3>
        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />
        <input
          type="number"
          placeholder="VAT %"
          value={vatPercent}
          onChange={e => setVatPercent(e.target.value)}
        />
        <div style={{ marginTop: 10 }}>
          <button className="btn-primary" onClick={handleSave}>
            {editingId ? "Update" : "Add"}
          </button>
          <button className="btn" onClick={onClose} style={{ marginLeft: 10 }}>Cancel</button>
        </div>

        <table className="report-table" style={{ marginTop: 20 }}>
          <thead>
            <tr>
              <th>Description</th>
              <th>Percent</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rates.length ? rates.map(r => (
              <tr key={r._id}>
                <td>{r.description}</td>
                <td>{r.percentage}</td>
                <td>
                  <button onClick={() => handleEdit(r)}>Edit</button>
                  <button className="btn-danger" onClick={() => handleDelete(r._id)}>Delete</button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="3" style={{ textAlign: "center" }}>No VAT rates</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
