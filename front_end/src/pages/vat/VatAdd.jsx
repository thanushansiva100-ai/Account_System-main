import { useState, useEffect } from "react";
import { VATAPI } from "../../services/api";
import "./VatAdd.css";

export default function VatAdd() {
  // Calculator state
  const [calcAmount, setCalcAmount] = useState("");
  const [calcVatPercent, setCalcVatPercent] = useState("");

  // Add/Edit VAT rate state
  const [description, setDescription] = useState("");
  const [vatPercent, setVatPercent] = useState("");
  const [editingId, setEditingId] = useState(null);

  // VAT rates list
  const [rates, setRates] = useState([]);

  useEffect(() => {
    loadRates();
  }, []);

  const loadRates = async () => {
    const data = await VATAPI.rates();
    setRates(data);
  };

  // Calculator
  const calculatedVat = () => {
    const amt = parseFloat(calcAmount) || 0;
    const vat = parseFloat(calcVatPercent) || 0;
    return ((amt * vat) / 100).toFixed(2);
  };

  // Add or update VAT rate
  const handleSaveRate = async () => {
    if (!description || vatPercent === "") {
      return alert("Enter description and VAT %");
    }

    if (editingId) {
      await VATAPI.updateRate(editingId, {
        description,
        percent: Number(vatPercent),
      });
      setEditingId(null);
    } else {
      await VATAPI.addRate({ description, percent: Number(vatPercent) });
    }

    setDescription("");
    setVatPercent("");
    loadRates();
  };

  // Edit VAT rate
  const handleEditRate = (rate) => {
    setDescription(rate.description);
    setVatPercent(rate.percent);
    setEditingId(rate._id);
  };

  // Delete VAT rate
  const handleDeleteRate = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    await VATAPI.removeRate(id);
    loadRates();
  };

  return (
    <div className="vat-add-container">
      {/* Calculator Section */}
      <div className="vat-add-calculator-box">
        <div className="vat-add-box-header">
          <h3 className="vat-add-title">🧮 VAT Calculator</h3>
          <div className="vat-add-subtitle">Calculate VAT amount quickly</div>
        </div>

        <div className="vat-add-input-group">
          <label className="vat-add-label">Amount (Rs.)</label>
          <input
            type="number"
            placeholder="Enter amount"
            value={calcAmount}
            onChange={(e) => setCalcAmount(e.target.value)}
            className="vat-add-input"
          />
        </div>

        <div className="vat-add-input-group">
          <label className="vat-add-label">VAT Percentage (%)</label>
          <input
            type="number"
            placeholder="Enter VAT %"
            value={calcVatPercent}
            onChange={(e) => setCalcVatPercent(e.target.value)}
            className="vat-add-input"
          />
        </div>

        <div className="vat-add-result-container">
          <div className="vat-add-result-label">Calculated VAT:</div>
          <div className="vat-add-result-value">Rs. {calculatedVat()}</div>
        </div>
      </div>

      {/* Add/Edit VAT Rate Section */}
      <div className="vat-add-rates-box">
        <div className="vat-add-box-header">
          <h3 className="vat-add-title">
            {editingId ? "✏️ Edit VAT Rate" : "➕ Add VAT Rate"}
          </h3>
          <div className="vat-add-subtitle">
            {editingId ? "Update existing VAT rate" : "Create new VAT rate"}
          </div>
        </div>

        <div className="vat-add-form-section">
          <div className="vat-add-input-group">
            <label className="vat-add-label">Description *</label>
            <input
              type="text"
              placeholder="Enter description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="vat-add-input"
            />
          </div>

          <div className="vat-add-input-group">
            <label className="vat-add-label">VAT Percentage (%) *</label>
            <input
              type="number"
              placeholder="Enter VAT %"
              value={vatPercent}
              onChange={(e) => setVatPercent(e.target.value)}
              className="vat-add-input"
            />
          </div>

          <button className="vat-add-btn" onClick={handleSaveRate}>
            {editingId ? "🔄 Update Rate" : "➕ Add Rate"}
          </button>
        </div>

        {/* VAT Rates Table */}
        <div className="vat-add-table-section">
          <div className="vat-add-table-header">
            <h4 className="vat-add-table-title">📋 VAT Rates</h4>
            <div className="vat-add-table-subtitle">
              Manage your VAT rate configurations
            </div>
          </div>

          <div className="vat-add-table-container">
            <table className="vat-add-table">
              <thead>
                <tr className="vat-add-table-header-row">
                  <th className="vat-add-table-header-cell">Description</th>
                  <th className="vat-add-table-header-cell">Percentage</th>
                  <th className="vat-add-table-header-cell">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rates.length ? (
                  rates.map((r) => (
                    <tr key={r._id} className="vat-add-table-row">
                      <td className="vat-add-table-cell">{r.description}</td>
                      <td className="vat-add-table-cell">
                        <span className="vat-add-percent-badge">
                          {r.percent}%
                        </span>
                      </td>
                      <td className="vat-add-table-cell">
                        <div className="vat-add-action-buttons">
                          <button
                            className="vat-add-edit-btn"
                            onClick={() => handleEditRate(r)}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            className="vat-add-delete-btn"
                            onClick={() => handleDeleteRate(r._id)}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="vat-add-empty-state">
                      <div className="vat-add-empty-state-content">
                        <div className="vat-add-empty-state-icon">📊</div>
                        <div className="vat-add-empty-state-title">
                          No VAT rates found
                        </div>
                        <div className="vat-add-empty-state-subtitle">
                          Add your first VAT rate to get started
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
