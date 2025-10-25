import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import "./BankManage.css";

export default function BankManage() {
  const [banks, setBanks] = useState([]);
  const [mode, setMode] = useState("list"); // "list", "add", "edit"
  const [editBankId, setEditBankId] = useState(null);
  const [bankForm, setBankForm] = useState({
    name: "",
    accountNumber: "",
    owner: "",
    branch: "",
    accountType: "",
  });

  useEffect(() => {
    fetch("http://localhost:5001/api/banks")
      .then((res) => res.json())
      .then((data) => setBanks(data))
      .catch((err) => console.error("Failed to fetch banks:", err));
  }, []);

  useEffect(() => {
    if (mode === "edit" && editBankId) {
      fetch(`http://localhost:5001/api/banks/${editBankId}`)
        .then((res) => res.json())
        .then((data) => setBankForm(data))
        .catch((err) => console.error("Failed to fetch bank:", err));
    } else if (mode === "add") {
      setBankForm({
        name: "",
        accountNumber: "",
        owner: "",
        branch: "",
        accountType: "",
      });
    }
  }, [mode, editBankId]);

  const handleChange = (e) => {
    setBankForm({ ...bankForm, [e.target.name]: e.target.value });
  };

  const handleAdd = (e) => {
    e.preventDefault();
    fetch("http://localhost:5001/api/banks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bankForm),
    })
      .then((res) => res.json())
      .then(() => {
        // ✅ Re-fetch full bank list
        return fetch("http://localhost:5001/api/banks");
      })
      .then((res) => res.json())
      .then((data) => {
        setBanks(data);
        setMode("list");
      })
      .catch((err) => console.error("Failed to fetch", err));
  };

  const handleEdit = (_id) => {
    setEditBankId(_id);
    setMode("edit");
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    fetch(`http://localhost:5001/api/banks/${editBankId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bankForm),
    })
      .then((res) => res.json())
      .then((updatedBank) => {
        setBanks(banks.map((b) => (b._id === editBankId ? updatedBank : b)));
        setMode("list");
        setEditBankId(null);
      });
  };

  const handleDelete = async (_id) => {
    // Check if bank is used in any payment
    try {
      const res = await fetch(`http://localhost:5001/api/payments?bank=${_id}`);
      const payments = await res.json();
      if (Array.isArray(payments) && payments.length > 0) {
        Swal.fire({
          icon: 'warning',
          title: 'Cannot delete',
          text: 'This bank is used in one or more payments. Delete those payments first.',
          confirmButtonText: 'OK',
          allowOutsideClick: true,
          allowEscapeKey: true,
          position: 'center',
        });
        return;
      }
    } catch (err) {
      // fallback: allow delete if check fails
      console.error("Failed to check payments for bank:", err);
    }
    const result = await Swal.fire({
      icon: 'question',
      title: 'Are you sure?',
      text: 'Are you sure you want to delete this bank?',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      allowOutsideClick: true,
      allowEscapeKey: true,
      position: 'center',
    });
    if (!result.isConfirmed) return;
    fetch(`http://localhost:5001/api/banks/${_id}`, { method: "DELETE" })
      .then((res) => res.json())
      .then(() => setBanks(banks.filter((bank) => bank._id !== _id)));
  };

  const handleCancel = () => {
    setMode("list");
    setEditBankId(null);
  };

  return (
    <div className="container">
      <div className="header">
        <h2 className="title">Bank Management</h2>
        <p className="subtitle">
          Manage your bank accounts and financial information
        </p>
      </div>

      {/* Bank Table */}
      <div className="tableContainer">
        <div className="tableHeader">
          <h3 className="tableTitle">Bank Accounts</h3>
          {mode === "list" && (
            <button className="addButton" onClick={() => setMode("add")}>
              ➕ Add New Bank
            </button>
          )}
        </div>

        <div className="tableWrapper">
          <table className="bank-table">
            <thead>
              <tr className="tableHeaderRow">
                <th className="tableHeaderCell">Bank Name</th>
                <th className="tableHeaderCell">Account Number</th>
                <th className="tableHeaderCell">Owner</th>
                <th className="tableHeaderCell">Branch</th>
                <th className="tableHeaderCell">Account Type</th>
                <th className="tableHeaderCell">Actions</th>
              </tr>
            </thead>
            <tbody>
              {banks.length > 0 ? (
                banks.map((bank) => (
                  <tr key={bank._id} className="tableRow">
                    <td className="tableCell">{bank.name}</td>
                    <td className="tableCell">{bank.accountNumber}</td>
                    <td className="tableCell">{bank.owner}</td>
                    <td className="tableCell">{bank.branch}</td>
                    <td className="tableCell">
                      <span className="accountTypeBadge">
                        {bank.accountType}
                      </span>
                    </td>
                    <td className="tableCell">
                      <div className="actionButtons">
                        <button
                          className="editButton"
                          onClick={() => handleEdit(bank._id)}
                        >
                           Edit
                        </button>
                        <button
                          className="deleteButton"
                          onClick={() => handleDelete(bank._id)}
                        >
                           Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="noDataCell">
                    <div className="noDataContainer">
                      <div className="noDataIcon">🏦</div>
                      <p className="noDataText">No bank accounts found</p>
                      <p className="noDataSubtext">
                        Add your first bank account to get started
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {(mode === "add" || mode === "edit") && (
        <div className="modalOverlay">
          <div className="modalContainer">
            <div className="modalHeader">
              <h3 className="modalTitle">
                {mode === "add"
                  ? "➕ Add New Bank Account"
                  : "✏️ Edit Bank Account"}
              </h3>
              <button className="closeButton" onClick={handleCancel}>
                ✕
              </button>
            </div>

            <div className="modalBody">
              <p className="modalDescription">
                {mode === "add"
                  ? "Enter the details of your new bank account"
                  : "Update the bank account information"}
              </p>

              <form
                className="bank-add-form modalForm"
                onSubmit={mode === "add" ? handleAdd : handleUpdate}
              >
                <div className="formRow">
                  <div className="formField">
                    <label className="label">Bank Name</label>
                    <input
                      type="text"
                      name="name"
                      value={bankForm.name}
                      onChange={handleChange}
                      required
                      className="input"
                      placeholder="Enter bank name"
                    />
                  </div>
                  <div className="formField">
                    <label className="label">Owner Name</label>
                    <input
                      type="text"
                      name="owner"
                      value={bankForm.owner}
                      onChange={handleChange}
                      required
                      className="input"
                      placeholder="Enter account holder name"
                    />
                  </div>
                </div>

                <div className="formRow">
                  <div className="formField">
                    <label className="label">Account Number</label>
                    <input
                      type="text"
                      name="accountNumber"
                      value={bankForm.accountNumber}
                      onChange={handleChange}
                      required
                      className="input"
                      placeholder="Enter account number"
                    />
                  </div>
                  <div className="formField">
                    <label className="label">Branch Name</label>
                    <input
                      type="text"
                      name="branch"
                      value={bankForm.branch}
                      onChange={handleChange}
                      required
                      className="input"
                      placeholder="Enter branch name"
                    />
                  </div>
                </div>

                <div className="formRow">
                  <div className="formField">
                    <label className="label">Account Type</label>
                    <select
                      name="accountType"
                      value={bankForm.accountType}
                      onChange={handleChange}
                      required
                      className="select"
                    >
                      <option value="">Select Account Type</option>
                      <option value="Savings">Savings</option>
                      <option value="Current">Current</option>
                      <option value="Fixed Deposit">Fixed Deposit</option>
                    </select>
                  </div>
                </div>
              </form>
            </div>

            <div className="modalFooter">
              <button
                type="button"
                className="modalCancelButton"
                onClick={handleCancel}
              >
                ❌ Cancel
              </button>
              <button
                type="submit"
                className="modalSubmitButton"
                onClick={mode === "add" ? handleAdd : handleUpdate}
              >
                {mode === "add" ? "💾 Add Bank" : "💾 Update Bank"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
