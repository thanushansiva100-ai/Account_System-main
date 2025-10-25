
import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { PaymentsAPI, InvoicesAPI, BanksAPI } from "../../../services/api";
import jsPDF from "jspdf";

export default function PaymentRecordPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    amount: "",
    method: "cash",
    bank: "",
    note: "",
  });     
  
  const [list, setList] = useState([]);
  const [paid, setPaid] = useState(0);
  const [grandTotal, setGrandTotal] = useState(0);
  const [banks, setBanks] = useState([]);
  const [showBankForm, setShowBankForm] = useState(false);
  const [bankForm, setBankForm] = useState({
    name: "",
    owner: "",
    accountNumber: "",
    branch: "",
    accountType: "Savings",
  });

  // Modal states
  const [viewPayment, setViewPayment] = useState(null); // For view modal
  const [editPayment, setEditPayment] = useState(null); // For edit modal

  // Load banks
  const loadBanks = useCallback(async () => {
    const data = await BanksAPI.list();
    setBanks(data || []);
  }, []);

  // Load payments and invoice
  const [isDeleted, setIsDeleted] = useState(false);

  const loadPayments = useCallback(async () => {
    if (!id) return;
    const res = await PaymentsAPI.listByInvoice(id);
    const payments = Array.isArray(res) ? res : res?.payments || [];
    setList(payments);
    setPaid(payments.reduce((a, b) => a + (b.amount || 0), 0));
    const inv = await InvoicesAPI.get(id);
    setGrandTotal(inv.grandTotal || 0);
    setIsDeleted(inv.deleted || false);
  }, [id]);

  useEffect(() => {
    loadBanks();
    loadPayments();
  }, [loadBanks, loadPayments]);

  // Add Payment
  const handleSubmit = async () => {
    if (!form.amount || Number(form.amount) <= 0) {
      alert("Enter a valid amount");
      return;
    }
    try {
      const selectedBank = banks.find((b) => b._id === form.bank);
      const bankSnapshot = selectedBank
        ? {
            name: selectedBank.name,
            owner: selectedBank.owner,
            accountNumber: selectedBank.accountNumber,
            branch: selectedBank.branch,
          }
        : null;

      await PaymentsAPI.create({ ...form, invoice: id, bankSnapshot });
      setForm({ amount: "", method: "cash", bank: "", note: "" });
      loadPayments();
    } catch (err) {
      alert("Error saving payment: " + err.message);
    }
  };

  // Edit Payment
  const handleEditSubmit = async () => {
    if (!editPayment.amount || Number(editPayment.amount) <= 0) {
      alert("Enter a valid amount");
      return;
    }
    try {
      const selectedBank = banks.find((b) => b._id === editPayment.bank);
      const bankSnapshot = selectedBank
        ? {
            name: selectedBank.name,
            owner: selectedBank.owner,
            accountNumber: selectedBank.accountNumber,
            branch: selectedBank.branch,
          }
        : null;

      await PaymentsAPI.update(editPayment._id, {
        ...editPayment,
        bankSnapshot,
      });
      setEditPayment(null);
      loadPayments();
    } catch (err) {
      alert("Error updating payment: " + err.message);
    }
  };

  // Delete Payment
  const handleDelete = async (paymentId) => {
    if (!window.confirm("Are you sure you want to delete this payment?")) return;
    try {
      await PaymentsAPI.delete(paymentId);
      loadPayments();
    } catch (err) {
      alert("Failed to delete payment: " + err.message);
    }
  };

  // Add new bank
  const handleBankSubmit = async (e) => {
    e.preventDefault();
    try {
      const newBank = await BanksAPI.create(bankForm);
      loadBanks();
      if (editPayment) setEditPayment((f) => ({ ...f, bank: newBank._id }));
      else setForm((f) => ({ ...f, bank: newBank._id }));
      setShowBankForm(false);
      setBankForm({
        name: "",
        owner: "",
        accountNumber: "",
        branch: "",
        accountType: "Savings",
      });
    } catch (err) {
      alert("Failed to save bank: " + err.message);
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h2 style={styles.title}>Record Payment - Invoice #{id}</h2>
        <div style={styles.subtitle}>Add payment records for this invoice</div>
      </div>

      {/* Totals */}
      <div style={styles.summaryCard}>
        <div style={styles.summaryHeader}>
          <h3 style={styles.summaryTitle}>Payment Summary</h3>
        </div>
        <div style={styles.summaryGrid}>
          <div style={styles.summaryItem}>
            <div style={styles.summaryLabel}>Total Amount</div>
            <div style={styles.summaryValue}>Rs. {grandTotal.toFixed(2)}</div>
          </div>
          <div style={styles.summaryItem}>
            <div style={styles.summaryLabel}>Amount Paid</div>
            <div style={styles.summaryValue}>Rs. {paid.toFixed(2)}</div>
          </div>
          <div style={styles.summaryItem}>
            <div style={styles.summaryLabel}>Balance Due</div>
            <div
              style={{
                ...styles.summaryValue,
                color: grandTotal - paid > 0 ? "#dc2626" : "#059669",
                fontWeight: "700",
              }}
            >
              Rs. {(grandTotal - paid).toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Add Payment Form - Only show for non-deleted invoices */}
      {!isDeleted && (
        <div style={styles.formCard}>
          <div style={styles.formHeader}>
            <h3 style={styles.formTitle}>Add New Payment</h3>
          </div>
          <div style={styles.formBody}>
            <div style={styles.formGrid}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Amount *</label>
              <input
                type="number"
                placeholder="Enter payment amount"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                style={styles.input}
                min="0"
                step="0.01"
              />
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Payment Method</label>
              <select
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value })}
                style={styles.select}
              >
                <option value="cash">💵 Cash</option>
                <option value="bank">🏦 Bank Transfer</option>
                <option value="other">📄 Other</option>
              </select>
            </div>

            {form.method === "bank" && (
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Select Bank</label>
                <select
                  value={form.bank}
                  onChange={(e) => {
                    if (e.target.value === "__new") {
                      setShowBankForm(true);
                      return;
                    }
                    setForm((f) => ({ ...f, bank: e.target.value }));
                  }}
                  style={styles.select}
                >
                  <option value="">Choose a bank account</option>
                  {banks.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name} - {b.accountNumber} ({b.owner})
                    </option>
                  ))}
                  <option value="__new">➕ Add New Bank Account</option>
                </select>
              </div>
            )}

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Note</label>
              <input
                placeholder="Add payment note (optional)"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                style={styles.input}
              />
            </div>
          </div>

          {/* Inline Bank Form */}
          {showBankForm && (
            <div style={styles.bankFormModal}>
              <div style={styles.bankFormHeader}>
                <h4 style={styles.bankFormTitle}>Add New Bank Account</h4>
                <button
                  type="button"
                  onClick={() => setShowBankForm(false)}
                  style={styles.closeButton}
                >
                  ✕
                </button>
              </div>
              <form onSubmit={handleBankSubmit} style={styles.bankForm}>
                <div style={styles.bankFormGrid}>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Bank Name *</label>
                    <input
                      name="name"
                      placeholder="Enter bank name"
                      value={bankForm.name}
                      onChange={(e) =>
                        setBankForm({ ...bankForm, name: e.target.value })
                      }
                      required
                      style={styles.input}
                    />
                  </div>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Account Holder *</label>
                    <input
                      name="owner"
                      placeholder="Enter account holder name"
                      value={bankForm.owner}
                      onChange={(e) =>
                        setBankForm({ ...bankForm, owner: e.target.value })
                      }
                      required
                      style={styles.input}
                    />
                  </div>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Account Number *</label>
                    <input
                      name="accountNumber"
                      placeholder="Enter account number"
                      value={bankForm.accountNumber}
                      onChange={(e) =>
                        setBankForm({
                          ...bankForm,
                          accountNumber: e.target.value,
                        })
                      }
                      required
                      style={styles.input}
                    />
                  </div>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Branch</label>
                    <input
                      name="branch"
                      placeholder="Enter branch name"
                      value={bankForm.branch}
                      onChange={(e) =>
                        setBankForm({ ...bankForm, branch: e.target.value })
                      }
                      style={styles.input}
                    />
                  </div>
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Account Type</label>
                    <select
                      name="accountType"
                      value={bankForm.accountType}
                      onChange={(e) =>
                        setBankForm({
                          ...bankForm,
                          accountType: e.target.value,
                        })
                      }
                      required
                      style={styles.select}
                    >
                      <option value="Savings">Savings Account</option>
                      <option value="Current">Current Account</option>
                      <option value="Fixed Deposit">Fixed Deposit</option>
                    </select>
                  </div>
                </div>
                <div style={styles.bankFormActions}>
                  <button
                    type="button"
                    onClick={() => setShowBankForm(false)}
                    style={styles.cancelButton}
                  >
                    Cancel
                  </button>
                  <button type="submit" style={styles.saveButton}>
                    💾 Save Bank Account
                  </button>
                </div>
              </form>
            </div>
          )}

          <div style={styles.formActions}>
            <button
              onClick={() => navigate("/sales/invoice")}
              style={styles.backButton}
            >
              ← Back
            </button>
            <button onClick={handleSubmit} style={styles.submitButton}>
              💰 Add Payment
            </button>
          </div>
        </div>
      </div>
      )}

      {/* Payment History Table */}
      <div style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <h3 style={styles.tableTitle}>Payment History</h3>
          <div style={styles.tableSubtitle}>
            {list.length} payment{list.length !== 1 ? "s" : ""} recorded
          </div>
        </div>
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.tableHeaderCell}>Payment ID</th>
                <th style={styles.tableHeaderCell}>Date</th>
                <th style={styles.tableHeaderCell}>Amount</th>
                <th style={styles.tableHeaderCell}>Method</th>
                <th style={styles.tableHeaderCell}>Note</th>
                <th style={styles.tableHeaderCell}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.length ? (
                list.map((p) => (
                  <tr key={p._id} style={styles.tableRow}>
                    <td style={styles.tableCell}>#{p.paymentNo}</td>
                    <td style={styles.tableCell}>{p.date?.slice(0, 10)}</td>
                    <td style={styles.tableCell}>Rs. {p.amount}</td>
                    <td style={styles.tableCell}>
                      <span style={styles.methodBadge}>
                        {p.method === "cash"
                          ? "💵"
                          : p.method === "bank"
                          ? "🏦"
                          : "📄"}{" "}
                        {p.method}
                      </span>
                    </td>
                    <td style={styles.tableCell}>{p.note || "—"}</td>
                    <td style={styles.tableCell}>
                      <button
                        style={styles.viewBtn}
                        onClick={() => setViewPayment(p)}
                      >
                        👁 View
                      </button>
                      {!isDeleted && (
                        <>
                          <button
                            style={styles.editBtn}
                            onClick={() => setEditPayment({ ...p })}
                          >
                            ✏ Edit
                          </button>
                          <button
                            style={styles.deleteBtn}
                            onClick={() => handleDelete(p._id)}
                          >
                            🗑 Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr style={styles.tableRow}>
                  <td colSpan="6" style={styles.emptyCell}>
                    <div style={styles.emptyState}>
                      <div style={styles.emptyIcon}>💳</div>
                      <div style={styles.emptyText}>
                        No payments recorded yet
                      </div>
                      <div style={styles.emptySubtext}>
                        Add a payment using the form above
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Payment Modal */}
      {viewPayment && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent} id="payment-view-modal">
            <h3>Payment Details - #{viewPayment.paymentNo}</h3>
            {/* Add Invoice/Bill Details */}
            <p><b>Invoice No:</b> {
              viewPayment.invoice && viewPayment.invoice.invoiceNo
                ? viewPayment.invoice.invoiceNo
                : (viewPayment.invoiceNo || '-')
            }</p>
            <p><b>Date:</b> {viewPayment.date?.slice(0, 10)}</p>
            <p><b>Amount:</b> Rs. {viewPayment.amount}</p>
            <p><b>Method:</b> {viewPayment.method}</p>
            <p><b>Note:</b> {viewPayment.note || "—"}</p>
            <div style={{ marginTop: "16px", display: "flex", gap: "12px" }}>
              <button style={styles.backButton} onClick={() => setViewPayment(null)}>Back</button>
              <button style={styles.submitButton} onClick={() => {
                // Print only the modal content, without bank details
                const modal = document.getElementById('payment-view-modal');
                if (!modal) return;
                // Remove any bank details from the printout (none rendered now)
                const printContents = modal.innerHTML;
                const printWindow = window.open('', '', 'height=600,width=500');
                printWindow.document.write('<html><head><title>Payment Print</title>');
                printWindow.document.write('<style>body{font-family:sans-serif;padding:24px;} h3{margin-bottom:12px;} p{margin:4px 0;} h4{margin-top:16px;}</style>');
                printWindow.document.write('</head><body>');
                printWindow.document.write(printContents);
                printWindow.document.write('</body></html>');
                printWindow.document.close();
                printWindow.focus();
                setTimeout(() => {
                  printWindow.print();
                  printWindow.close();
                }, 500);
              }}>Print</button>
              <button style={styles.submitButton} onClick={() => {
                // Download as PDF, without bank details, but with invoice no
                const doc = new jsPDF();
                let y = 20;
                doc.setFontSize(16);
                doc.text(`Payment Details - #${viewPayment.paymentNo}`, 14, y);
                doc.setFontSize(12);
                y += 10;
                doc.text(`Invoice No: ${
                  viewPayment.invoice && viewPayment.invoice.invoiceNo
                    ? viewPayment.invoice.invoiceNo
                    : (viewPayment.invoiceNo || '-')
                }`, 14, y);
                y += 8;
                doc.text(`Date: ${viewPayment.date?.slice(0, 10) || '-'}`, 14, y);
                y += 8;
                doc.text(`Amount: Rs. ${viewPayment.amount}`, 14, y);
                y += 8;
                doc.text(`Method: ${viewPayment.method}`, 14, y);
                y += 8;
                doc.text(`Note: ${viewPayment.note || '—'}`, 14, y);
                doc.save(`Payment_${viewPayment.paymentNo}.pdf`);
              }}>Download</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Payment Modal */}
      {editPayment && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent} id="payment-view-modal">
            <h3>Edit Payment - #{editPayment.paymentNo}</h3>
            <div style={styles.formGrid}>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Amount *</label>
                <input
                  type="number"
                  value={editPayment.amount}
                  onChange={(e) =>
                    setEditPayment((f) => ({ ...f, amount: e.target.value }))
                  }
                  style={styles.input}
                />
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Method</label>
                <select
                  value={editPayment.method}
                  onChange={(e) =>
                    setEditPayment((f) => ({ ...f, method: e.target.value }))
                  }
                  style={styles.select}
                >
                  <option value="cash">💵 Cash</option>
                  <option value="bank">🏦 Bank Transfer</option>
                  <option value="other">📄 Other</option>
                </select>
              </div>
              {editPayment.method === "bank" && (
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Select Bank</label>
                  <select
                    value={editPayment.bank || ""}
                    onChange={(e) => {
                      if (e.target.value === "__new") {
                        setShowBankForm(true);
                        return;
                      }
                      setEditPayment((f) => ({ ...f, bank: e.target.value }));
                    }}
                    style={styles.select}
                  >
                    <option value="">Choose a bank account</option>
                    {banks.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name} - {b.accountNumber} ({b.owner})
                      </option>
                    ))}
                    <option value="__new">➕ Add New Bank Account</option>
                  </select>
                </div>
              )}
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Note</label>
                <input
                  value={editPayment.note || ""}
                  onChange={(e) =>
                    setEditPayment((f) => ({ ...f, note: e.target.value }))
                  }
                  style={styles.input}
                />
              </div>
            </div>
            <div style={{ marginTop: "16px", display: "flex", gap: "12px" }}>
              <button style={styles.backButton} onClick={() => setEditPayment(null)}>Cancel</button>
              <button style={styles.submitButton} onClick={handleEditSubmit}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// Add view modal style

const styles = {
  container: {
    padding: "24px",
    background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
    minHeight: "100vh",
    fontFamily:
      "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif",
  },
  header: {
    marginBottom: "32px",
    textAlign: "center",
  },
  title: {
    fontSize: "32px",
    fontWeight: "700",
    color: "#1e293b",
    margin: "0 0 8px 0",
    background: "linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)",
    backgroundClip: "text",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  subtitle: {
    fontSize: "16px",
    color: "#64748b",
    fontWeight: "500",
    margin: "0",
  },
  summaryCard: {
    background: "rgba(255, 255, 255, 0.9)",
    borderRadius: "20px",
    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.1), 0 4px 10px rgba(0, 0, 0, 0.05)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    marginBottom: "32px",
    overflow: "hidden",
  },
  summaryHeader: {
    background: "linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)",
    padding: "20px 24px",
    color: "#ffffff",
  },
  summaryTitle: {
    fontSize: "18px",
    fontWeight: "600",
    margin: "0",
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "24px",
    padding: "24px",
  },
  summaryItem: {
    textAlign: "center",
  },
  summaryLabel: {
    fontSize: "14px",
    color: "#64748b",
    fontWeight: "500",
    marginBottom: "8px",
  },
  summaryValue: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#1e293b",
  },
  formCard: {
    background: "rgba(255, 255, 255, 0.9)",
    borderRadius: "20px",
    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.1), 0 4px 10px rgba(0, 0, 0, 0.05)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    marginBottom: "32px",
    overflow: "hidden",
  },
  formHeader: {
    background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
    padding: "20px 24px",
    borderBottom: "1px solid #e2e8f0",
  },
  formTitle: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#1e293b",
    margin: "0",
  },
  formBody: {
    padding: "24px",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
    marginBottom: "24px",
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  label: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#374151",
    margin: "0",
  },
  input: {
    padding: "12px 16px",
    border: "2px solid #e2e8f0",
    borderRadius: "12px",
    fontSize: "14px",
    transition: "all 0.3s ease",
    background: "#f8fafc",
    outline: "none",
    fontFamily: "inherit",
  },
  select: {
    padding: "12px 16px",
    border: "2px solid #e2e8f0",
    borderRadius: "12px",
    fontSize: "14px",
    background: "#f8fafc",
    outline: "none",
    transition: "all 0.3s ease",
    fontFamily: "inherit",
    cursor: "pointer",
  },
  bankFormModal: {
    background: "rgba(255, 255, 255, 0.95)",
    borderRadius: "16px",
    boxShadow: "0 8px 20px rgba(0, 0, 0, 0.15), 0 4px 8px rgba(0, 0, 0, 0.1)",
    border: "1px solid #e2e8f0",
    margin: "20px 0",
    overflow: "hidden",
  },
  bankFormHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 20px",
    background: "linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)",
    borderBottom: "1px solid #e2e8f0",
  },
  bankFormTitle: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#1e293b",
    margin: "0",
  },
  closeButton: {
    background: "none",
    border: "none",
    fontSize: "18px",
    cursor: "pointer",
    color: "#6b7280",
    padding: "4px",
    borderRadius: "6px",
    transition: "all 0.3s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "28px",
    height: "28px",
  },
  bankForm: {
    padding: "20px",
  },
  bankFormGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "16px",
    marginBottom: "20px",
  },
  bankFormActions: {
    display: "flex",
    gap: "12px",
    justifyContent: "flex-end",
    paddingTop: "16px",
    borderTop: "1px solid #f1f5f9",
  },
  cancelButton: {
    padding: "10px 16px",
    background: "#f3f4f6",
    color: "#374151",
    border: "none",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s ease",
  },
  saveButton: {
    padding: "10px 20px",
    background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 12px rgba(5, 150, 105, 0.3)",
  },
  formActions: {
    display: "flex",
    gap: "12px",
    justifyContent: "flex-end",
    paddingTop: "20px",
    borderTop: "1px solid #f1f5f9",
  },
  backButton: {
    padding: "12px 20px",
    background: "#f3f4f6",
    color: "#374151",
    border: "none",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s ease",
    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
  },
  submitButton: {
    padding: "12px 24px",
    background: "linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s ease",
    boxShadow:
      "0 4px 12px rgba(30, 64, 175, 0.3), 0 2px 4px rgba(30, 64, 175, 0.2)",
  },
  tableCard: {
    background: "rgba(255, 255, 255, 0.9)",
    borderRadius: "20px",
    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.1), 0 4px 10px rgba(0, 0, 0, 0.05)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    overflow: "hidden",
  },
  tableHeader: {
    background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
    padding: "20px 24px",
    borderBottom: "1px solid #e2e8f0",
  },
  tableTitle: {
    fontSize: "18px",
    fontWeight: "600",
    color: "#1e293b",
    margin: "0 0 4px 0",
  },
  tableSubtitle: {
    fontSize: "14px",
    color: "#64748b",
    fontWeight: "500",
  },
  tableContainer: {
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  tableHeaderRow: {
    background: "linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)",
  },
  tableHeaderCell: {
    padding: "16px 20px",
    textAlign: "left",
    fontSize: "14px",
    fontWeight: "600",
    color: "#ffffff",
    borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
  },
  tableRow: {
    borderBottom: "1px solid #f1f5f9",
    transition: "background-color 0.2s ease",
  },
  tableCell: {
    padding: "16px 20px",
    fontSize: "14px",
    color: "#374151",
  },
  methodBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "4px 8px",
    background: "linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "500",
    color: "#374151",
  },
  emptyCell: {
    padding: "40px 20px",
    textAlign: "center",
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
  },
  emptyIcon: {
    fontSize: "48px",
    opacity: "0.5",
  },
  emptyText: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#64748b",
  },
  emptySubtext: {
    fontSize: "14px",
    color: "#9ca3af",
  },
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
    overflowY: "auto",
    padding: "20px",
  },
  modalContent: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "24px",
    maxWidth: "600px",
    width: "100%",
    boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
  },
  viewBtn: {
    background: "#3b82f6",
    color: "#fff",
    border: "none",
    padding: "6px 12px",
    borderRadius: "8px",
    marginRight: "6px",
    cursor: "pointer",
  },
  editBtn: {
    background: "#fbbf24",
    color: "#fff",
    border: "none",
    padding: "6px 12px",
    borderRadius: "8px",
    marginRight: "6px",
    cursor: "pointer",
  },
  deleteBtn: {
    background: "#ef4444",
    color: "#fff",
    border: "none",
    padding: "6px 12px",
    borderRadius: "8px",
    cursor: "pointer",
  },
};

Object.assign(styles, {
  viewModal: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    background: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
  },
  viewModalContent: {
    background: "#fff",
    padding: "24px",
    borderRadius: "16px",
    minWidth: "320px",
    maxWidth: "400px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
  },
  actionButton: {
    marginRight: "6px",
    padding: "4px 8px",
    background: "#f3f4f6",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600",
    transition: "all 0.3s ease",
  },
  actionButtonDelete: {
    marginRight: "6px",
    padding: "4px 8px",
    background: "#dc2626",
    border: "none",
    borderRadius: "6px",
    color: "#fff",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600",
  },
  actionButtonView: {
    padding: "4px 8px",
    background: "#1e40af",
    border: "none",
    borderRadius: "6px",
    color: "#fff",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600",
  },
  dropdown: {
    display: "flex",
    flexDirection: "column",
    marginTop: "6px",
  },
  dropdownItem: {
    padding: "4px 6px",
    fontSize: "12px",
    background: "#f3f4f6",
    border: "1px solid #e2e8f0",
    borderRadius: "6px",
    marginBottom: "4px",
    cursor: "pointer",
  },
});
