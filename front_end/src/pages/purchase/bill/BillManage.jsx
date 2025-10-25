import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { BillsAPI ,PaymentsAPI } from "../../../services/api";
import BillHeader from "./BillHeader";
import "./BillManage.css";

export default function BillManage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [date, setDate] = useState("");

  // Load bills from API
  const load = useCallback(async () => {
  try {
    const bills = await BillsAPI.list({ search: q, status, date });
    const rowsData = Array.isArray(bills) ? bills : bills?.bills || [];

    // fetch payments for each bill
    const updatedRows = await Promise.all(
      rowsData.map(async (bill) => {
        try {
          const paymentRes = await PaymentsAPI.listByBill(bill._id);
          const paid = paymentRes.payments?.reduce((s, p) => s + Number(p.amount || 0), 0) || 0;
          const balance = Number(bill.grandTotal || 0) - paid;

          // derive status
          let derivedStatus = bill.status;
          const now = new Date();
          if (paid >= Number(bill.grandTotal || 0)) derivedStatus = "paid";
          else if (bill.dueDate && new Date(bill.dueDate) < now) derivedStatus = "overdue";
          else derivedStatus = "unpaid";

          return { ...bill, paid, balance, status: derivedStatus };
        } catch (err) {
          console.error("Failed to fetch payments for bill:", bill._id, err);
          return { ...bill, paid: 0, balance: bill.grandTotal, status: bill.status };
        }
      })
    );

    setRows(updatedRows);
    console.log("Loaded bills with payments:", updatedRows);
  } catch (err) {
    console.error("Failed to load bills:", err);
    setRows([]);
  }
}, [q, status, date]);


  useEffect(() => {
    load();
  }, [load]);

  // Delete bill
  async function handleDelete(id) {
    if (!window.confirm("Delete this bill?")) return;
    try {
      await BillsAPI.remove(id);
      load();
    } catch (err) {
      alert("Failed to delete bill: " + err.message);
    }
  }

  return (
    <div className="bill-manage-container">
      <div className="bill-manage-header">
        <h2 className="bill-manage-title">Bills</h2>
        <div className="bill-manage-subtitle">
          Manage your purchase bills and payments
        </div>
      </div>

      <BillHeader />

      {/* Toolbar */}
      <div className="bill-manage-toolbar">
        <div className="bill-manage-search-container">
          <input
            className="bill-manage-search-input"
            placeholder="Search by bill number or vendor name"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="bill-manage-date-input"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="bill-manage-status-select"
          >
            <option value="">All Status</option>
            <option value="unpaid">Unpaid</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </select>
          <button className="bill-manage-filter-button" onClick={load}>
            🔍 Filter
          </button>
        </div>
      </div>

      {/* Bills Table */}
      <div className="bill-manage-table-card">
        <div className="bill-manage-table-header">
          <h3 className="bill-manage-table-title">Purchase Bills</h3>
          <div className="bill-manage-table-subtitle">
            {rows.length} bill{rows.length !== 1 ? "s" : ""} found
          </div>
        </div>
        <div className="bill-manage-table-container">
          <table className="bill-manage-table">
            <thead>
              <tr className="bill-manage-table-header-row">
                <th className="bill-manage-table-header-cell">Bill #</th>
                <th className="bill-manage-table-header-cell">Vendor</th>
                <th className="bill-manage-table-header-cell">VAT ID</th>
                <th className="bill-manage-table-header-cell">Issue Date</th>
                <th className="bill-manage-table-header-cell">Due Date</th>
                <th className="bill-manage-table-header-cell">Amount</th>
                <th className="bill-manage-table-header-cell">Status</th>
                <th className="bill-manage-table-header-cell">
                  Record Payment
                </th>
                <th className="bill-manage-table-header-cell">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((bill) => {
                  let statusText = bill.status;
                  if (statusText !== "paid") {
                    const now = new Date();
                    if (bill.dueDate && new Date(bill.dueDate) < now)
                      statusText = "overdue";
                    else statusText = "unpaid";
                  }

                  return (
                    <tr key={bill._id} className="bill-manage-table-row">
                      <td className="bill-manage-table-cell">
                        <span className="bill-manage-bill-number">
                          {bill.billNo}
                        </span>
                      </td>
                      <td className="bill-manage-table-cell">
                        <div className="bill-manage-vendor-name">
                          {bill.vendor?.name || "—"}
                        </div>
                      </td>
                      <td className="bill-manage-table-cell">
                        {bill.vendor?.vatId || <span className="emptyField">—</span>}
                      </td>
                      <td className="bill-manage-table-cell">
                        {bill.issueDate?.slice(0, 10) || "—"}
                      </td>
                      <td className="bill-manage-table-cell">
                        {bill.dueDate?.slice(0, 10) || "—"}
                      </td>
                      <td className="bill-manage-table-cell">
                        <span className="bill-manage-amount">
                          Rs. {bill.grandTotal?.toFixed(2) || "0.00"}
                        </span>
                      </td>
                      <td className="bill-manage-table-cell">
                        <span
                          className={`bill-manage-status-badge ${
                            statusText === "paid"
                              ? "bill-manage-status-paid"
                              : statusText === "overdue"
                              ? "bill-manage-status-overdue"
                              : "bill-manage-status-unpaid"
                          }`}
                        >
                          {statusText}
                        </span>
                      </td>
                      <td className="bill-manage-table-cell">
                        {statusText !== "paid" && (
                          <button
                            className="bill-manage-record-button"
                            onClick={() =>
                              navigate(`/purchases/bill/payment/${bill._id}`)
                            }
                          >
                            💰 Record
                          </button>
                        )}{" "}
                      {statusText === "paid" && (
                        <button
                          className="invoice-manage-record-button"
                          onClick={() =>
                            navigate(`/purchases/bill/payment/${bill._id}`)
                          }
                        >
                          💰 Paid
                        </button>
                      )}
                      </td>
                      <td className="bill-manage-table-cell">
                        <div className="bill-manage-action-buttons">
                          <button
                            className="bill-manage-view-button"
                            onClick={() =>
                              navigate(`/purchases/bill/view/${bill._id}`)
                            }
                          >
                            👁️ View
                          </button>
                          <button
                            className="bill-manage-edit-button"
                            onClick={() =>
                              navigate(`/purchases/bill/add?id=${bill._id}`)
                            }
                          >
                            ✏️ Edit
                          </button>
                          <button
                            className="bill-manage-delete-button"
                            onClick={() => handleDelete(bill._id)}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr className="bill-manage-table-row">
                  <td colSpan="8" className="bill-manage-empty-cell">
                    <div className="bill-manage-empty-state">
                      <div className="bill-manage-empty-icon">📄</div>
                      <div className="bill-manage-empty-text">
                        No bills found
                      </div>
                      <div className="bill-manage-empty-subtext">
                        Create your first purchase bill to get started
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
  );
}
