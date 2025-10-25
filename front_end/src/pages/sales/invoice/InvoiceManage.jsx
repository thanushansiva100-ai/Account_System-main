import { useEffect, useState, useCallback } from "react";
import { InvoicesAPI } from "../../../services/api";
import { useNavigate, useLocation } from "react-router-dom";
import InvoiceHeader from "./InvoiceHeader";
import "./InvoiceManage.css";
import InvoiceView from "./InvoiceView.jsx";

export default function InvoiceManage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [deletedRows, setDeletedRows] = useState([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [date, setDate] = useState("");
  const location = useLocation();
  const [showDeleted, setShowDeleted] = useState(() => {
    const stored = sessionStorage.getItem('invoiceShowDeleted');
    if (stored !== null) return stored === 'true';
    return false;
  });
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Load active and deleted invoices
  const load = useCallback(async () => {
    const data = await InvoicesAPI.list({ search: q, status, date });
    const processedRows = data.map(inv => {
      const paid = inv.paid || 0;
      const balance = inv.balance || inv.grandTotal;
      let derivedStatus = inv.status;

      if (inv.deleted) {
        // For deleted invoices, we just show the status it had.
      } else {
        const now = new Date();
        if (paid >= inv.grandTotal) {
          derivedStatus = "paid";
        } else if (inv.dueDate && new Date(inv.dueDate) < now) {
          derivedStatus = "overdue";
        } else {
          derivedStatus = "unpaid";
        }
      }
      return { ...inv, paid, balance, status: derivedStatus };
    });

    setRows(processedRows.filter((inv) => !inv.deleted));
    setDeletedRows(processedRows.filter((inv) => inv.deleted));
  }, [q, status, date]);

  useEffect(() => {
    load();
  }, [load]);

  // Persist showDeleted state
  useEffect(() => {
    sessionStorage.setItem('invoiceShowDeleted', showDeleted);
  }, [showDeleted]);

  // Soft delete
  const handleDelete = async (id) => {
    await InvoicesAPI.update(id, { deleted: true });
    setConfirmDeleteId(null);
    load();
  };

  // Hard delete
  const handlePermanentDelete = async (id) => {
    await InvoicesAPI.remove(id);
    setConfirmDeleteId(null);
    load();
  };

  

  return (
    <div className="invoice-manage-container">
      <div className="invoice-manage-header">
        <h2 className="invoice-manage-title">Invoices</h2>
        <div className="invoice-manage-subtitle">
          Manage your sales invoices and payments
        </div>
      </div>

      <InvoiceHeader />

      {/* Filters */}
      <div className="invoice-manage-toolbar">
        <div className="invoice-manage-search-container">
          <input
            className="invoice-manage-search-input"
            placeholder="Search by invoice number or customer name"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
          />
          <input
            type="date"
            className="invoice-manage-date-input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <select
            className="invoice-manage-select-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="unpaid">Unpaid</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </select>
          <button className="invoice-manage-filter-button" onClick={load}>
            🔍 Filter
          </button>
        </div>
      </div>

      {/* invoice Table */}
      <div className="invoice-manage-table-container">
        <div className="invoice-manage-table-header1">
  <h3 className="invoice-manage-table-title">
    {showDeleted ? "Recycle Bin" : "Sales Invoices"}
  </h3>
  <div className="invoice-manage-table-subtitle">
    {(showDeleted ? deletedRows.length : rows.length)}{" "}
    {showDeleted ? "deleted bill" : "bill"}
    {(showDeleted ? deletedRows.length : rows.length) !== 1 ? "s" : ""} found
  </div>
</div>

        <table className="invoice-manage-table">
          <thead>
            <tr className="invoice-manage-table-header">
              <th className="invoice-manage-th">Invoice #</th>
              <th className="invoice-manage-th">Customer</th>
              <th className="invoice-manage-th">Issue Date</th>
              <th className="invoice-manage-th">Due Date</th>
              <th className="invoice-manage-th">Amount</th>
              <th className="invoice-manage-th">Status</th>
              <th className="invoice-manage-th">Record Payment</th>
              <th className="invoice-manage-th invoice-manage-actions-header">
                <div className="invoice-manage-actions-header-content">
                  <span>Actions</span>
                  <button
                    className="invoice-manage-recyclebin-button"
                    onClick={() => setShowDeleted((v) => !v)}
                    title={
                      showDeleted
                        ? "Back to Active Invoices"
                        : "View Deleted Invoices"
                    }
                  >
                    {showDeleted ? "♻️" : "🗑️"}
                  </button>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {(showDeleted ? deletedRows : rows).length ? (
              (showDeleted ? deletedRows : rows).map((inv) => {
                let statusText = inv.status;
                if (statusText !== "paid") {
                  const now = new Date();
                  if (new Date(inv.dueDate) < now) {
                    statusText = "overdue";
                  } else {
                    statusText = "unpaid";
                  }
                }

                return (
                  <tr key={inv._id} className={`invoice-manage-table-row${showDeleted ? ' invoice-manage-deleted-row' : ''}`}> 
                    <td className="bill-manage-table-cell">
                      <span className={showDeleted ? "invoice-manage-td-No" : "invoice-manage-td-No"}>{inv.invoiceNo}</span>
                    </td>
                    <td className={showDeleted ? "invoice-manage-td-name" : "invoice-manage-td-name"}>{inv.customer?.name}</td>
                    <td className={showDeleted ? "invoice-manage-td" : "invoice-manage-td"}>
                      {inv.issueDate?.slice(0, 10)}
                    </td>
                    <td className={showDeleted ? "invoice-manage-td" : "invoice-manage-td"}>
                      {inv.dueDate?.slice(0, 10)}
                    </td>
                    <td className={showDeleted ? "invoice-manage-td-amount" : "invoice-manage-td-amount"}>
                      Rs. {inv.grandTotal?.toFixed(2)}
                    </td>
                    <td className="invoice-manage-td">
                      <span
                        className={`invoice-manage-status-badge ${
                          statusText === "paid"
                            ? "invoice-manage-status-paid"
                            : statusText === "overdue"
                            ? "invoice-manage-status-overdue"
                            : "invoice-manage-status-unpaid"
                        }`}
                      >
                        {statusText}
                      </span>
                    </td>
                    <td className="invoice-manage-td">
                      <button
                        className="invoice-manage-record-button"
                        onClick={() => navigate(`/sales/invoice/payment/${inv._id}`, { state: { fromRecycleBin: showDeleted } })}
                      >
                        💰 Record
                      </button>
                    </td>
                    <td className="invoice-manage-td">
                      <div className="invoice-manage-action-buttons">
                        {!showDeleted && (
                          <>
                            <button
                              className="invoice-manage-view-button"
                              onClick={() =>
                                navigate(`/sales/invoice/view/${inv._id}`)
                              }
                            >
                              👁️ View
                            </button>
                            <button
                              className="invoice-manage-edit-button"
                              onClick={() =>
                                navigate(`/sales/invoice/add?id=${inv._id}`)
                              }
                            >
                              ✏️ Edit
                            </button>
                            <button
                              className="invoice-manage-delete-button"
                              onClick={() => setConfirmDeleteId(inv._id)}
                            >
                              🗑️ Delete
                            </button>
                          </>
                        )}

                        {showDeleted && (
                          <>
                            <button
                              className="invoice-manage-view-button"
                              onClick={() =>
                                navigate(`/sales/invoice/view/${inv._id}`)
                              }
                            >
                              👁️ View
                            </button>
                            <button
                              className="invoice-manage-restore-button"
                              onClick={async () => {
                                await InvoicesAPI.update(inv._id, { deleted: false });
                                load();
                              }}
                            >
                              ♻️ Restore
                            </button>
                            <button
                              className="invoice-manage-delete-button"
                              onClick={() => setConfirmDeleteId(inv._id)}
                            >
                              ❌ Delete
                            </button>
                          </>
                        )}

                        {/* Themed Confirm Modal */}
                        {confirmDeleteId === inv._id && (
                          <div className="themed-modal-overlay">
                            <div className="themed-modal">
                              <div className="themed-modal-header">
                                <span className="themed-modal-title">{showDeleted ? 'Permanent Delete' : 'Move to Recycle Bin'}</span>
                                <button className="themed-modal-close" onClick={() => setConfirmDeleteId(null)} aria-label="Close">×</button>
                              </div>
                              <div className="themed-modal-body">
                                <div className="themed-modal-icon">{showDeleted ? '🗑️' : '⚠️'}</div>
                                <div className="themed-modal-message">
                                  {showDeleted
                                    ? "Delete this invoice permanently?"
                                    : "Move this invoice to Recycle Bin?"}
                                </div>
                              </div>
                              <div className="themed-modal-footer">
                                <button
                                  className="themed-modal-confirm"
                                  onClick={() => {
                                    if (showDeleted)
                                      handlePermanentDelete(inv._id);
                                    else handleDelete(inv._id);
                                  }}
                                >
                                  {showDeleted ? 'Delete Permanently' : 'Move to Recycle Bin'}
                                </button>
                                <button
                                  className="themed-modal-cancel"
                                  onClick={() => setConfirmDeleteId(null)}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="8" className="invoice-manage-empty-state">
                  <div className="invoice-manage-empty-content">
                    <div className="invoice-manage-empty-icon">📄</div>
                    <div className="invoice-manage-empty-text">
                      {showDeleted
                        ? "Recycle Bin is Empty"
                        : "No invoices found"}
                    </div>
                    <div className="invoice-manage-empty-subtext">
                      {showDeleted
                        ? "Deleted invoices will appear here."
                        : "Create your first invoice to get started"}
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
