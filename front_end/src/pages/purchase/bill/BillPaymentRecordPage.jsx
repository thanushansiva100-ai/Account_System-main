
import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { BillsAPI, BillPaymentsAPI, BanksAPI } from "../../../services/api";


export default function BillPaymentRecordPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({ amount: "", method: "cash", bank: "", note: "" });
  const [list, setList] = useState([]);
  const [paid, setPaid] = useState(0);
  const [grandTotal, setGrandTotal] = useState(0);
  const [banks, setBanks] = useState([]);
  const [showBankForm, setShowBankForm] = useState(false);
  const [bankForm, setBankForm] = useState({ name: "", owner: "", accountNumber: "", branch: "", accountType: "Savings" });
  const [viewPayment, setViewPayment] = useState(null);
  const [editPayment, setEditPayment] = useState(null);
  const [billInfo, setBillInfo] = useState({ billNo: '', vendorName: '' });

  // Load Banks
  const loadBanks = useCallback(async () => {
    const data = await BanksAPI.list();
    setBanks(data || []);
  }, []);


  // Load Bill & Payments
  const loadBillAndPayments = useCallback(async () => {
    if (!id) return;
    try {
      const bill = await BillsAPI.get(id);
      setGrandTotal(bill.grandTotal || bill.total || 0);

      // Set bill number and vendor name for modal
      let billNo = bill.billNo || bill.billNumber || bill.number || id;
      let vendorName = '';
      if (bill.vendor && (typeof bill.vendor === 'object')) {
        vendorName = bill.vendor.name || bill.vendor.companyName || bill.vendor.vendorName || '';
      } else if (bill.vendorName) {
        vendorName = bill.vendorName;
      }
      setBillInfo({ billNo, vendorName });

      const payments = await BillPaymentsAPI.listByBill(id);
      setList(payments || []);

      const paidAmount = (payments || []).reduce(
        (sum, p) => sum + Number(p.amount || 0),
        0
      );
      setPaid(paidAmount);
    } catch (err) {
      console.error(err);
      alert("Failed to load bill or payments");
    }
  }, [id]);

  useEffect(() => {
    loadBanks();
    loadBillAndPayments();
  }, [loadBanks, loadBillAndPayments]);

  // Add Payment
  const handleSubmit = async () => {
    if (!form.amount || Number(form.amount) <= 0) return alert("Enter a valid amount");
    try {
      const selectedBank = banks.find((b) => b._id === form.bank);
      const bankSnapshot = selectedBank ? {
        bankName: selectedBank.name,
        accName: selectedBank.owner,
        accNumber: selectedBank.accountNumber,
        branch: selectedBank.branch
      } : null;

      await BillPaymentsAPI.create({ ...form, bill: id, bankSnapshot });
      setForm({ amount: "", method: "cash", bank: "", note: "" });
      loadBillAndPayments();
    } catch (err) {
      console.error(err);
      alert("Failed to add payment");
    }
  };

  // Edit Payment
  const handleEditSubmit = async () => {
    if (!editPayment.amount || Number(editPayment.amount) <= 0) return alert("Enter valid amount");
    try {
      const selectedBank = banks.find((b) => b._id === editPayment.bank);
      const bankSnapshot = selectedBank ? {
        bankName: selectedBank.name,
        accName: selectedBank.owner,
        accNumber: selectedBank.accountNumber,
        branch: selectedBank.branch
      } : null;

      await BillPaymentsAPI.update(editPayment._id, { ...editPayment, bankSnapshot });
      setEditPayment(null);
      loadBillAndPayments();
    } catch (err) {
      console.error(err);
      alert("Failed to update payment");
    }
  };

  // Delete Payment
  const handleDelete = async (paymentId) => {
    if (!window.confirm("Are you sure you want to delete this payment?")) return;
    try {
      await BillPaymentsAPI.remove(paymentId);
      loadBillAndPayments();
    } catch (err) {
      console.error(err);
      alert("Failed to delete payment");
    }
  };

  // Add Bank Inline
  const handleBankSubmit = async (e) => {
    e.preventDefault();
    try {
      const newBank = await BanksAPI.create(bankForm);
      loadBanks();
      if (editPayment) setEditPayment((f) => ({ ...f, bank: newBank._id }));
      else setForm((f) => ({ ...f, bank: newBank._id }));
      setShowBankForm(false);
      setBankForm({ name: "", owner: "", accountNumber: "", branch: "", accountType: "Savings" });
    } catch (err) {
      console.error(err);
      alert("Failed to save bank");
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h2 style={styles.title}>💳 Bill Payment - Bill {id}</h2>
        <div style={styles.subtitle}>Manage payments for this bill</div>
      </div>

      {/* Summary */}
      <div style={styles.summaryCard}>
        <div style={styles.summaryHeader}><h3 style={styles.summaryTitle}>Payment Summary</h3></div>
        <div style={styles.summaryGrid}>
          <div style={styles.summaryItem}><div style={styles.summaryLabel}>Total Amount</div><div style={styles.summaryValue}>Rs. {grandTotal.toFixed(2)}</div></div>
          <div style={styles.summaryItem}><div style={styles.summaryLabel}>Amount Paid</div><div style={styles.summaryValue}>Rs. {paid.toFixed(2)}</div></div>
          <div style={styles.summaryItem}><div style={styles.summaryLabel}>Balance Due</div><div style={{...styles.summaryValue,color: grandTotal-paid>0?"#dc2626":"#059669",fontWeight:"700"}}>Rs. {(grandTotal-paid).toFixed(2)}</div></div>
        </div>
      </div>

      {/* Add Payment Form */}
      <div style={styles.formCard}>
        <div style={styles.formHeader}><h3 style={styles.formTitle}>Add New Payment</h3></div>
        <div style={styles.formBody}>
          <div style={styles.formGrid}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Amount *</label>
              <input type="number" min="0" step="0.01" placeholder="Enter payment amount" value={form.amount} onChange={(e)=>setForm({...form, amount:e.target.value})} style={styles.input}/>
            </div>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Payment Method</label>
              <select style={styles.select} value={form.method} onChange={(e)=>setForm({...form, method:e.target.value})}>
                <option value="cash">💵 Cash</option>
                <option value="bank">🏦 Bank Transfer</option>
                <option value="other">📄 Other</option>
              </select>
            </div>
            {form.method==="bank" && <div style={styles.fieldGroup}>
              <label style={styles.label}>Select Bank</label>
              <select style={styles.select} value={form.bank} onChange={(e)=>{
                if(e.target.value==="__new"){setShowBankForm(true);return;}
                setForm(f=>({...f, bank:e.target.value}));
              }}>
                <option value="">Choose bank</option>
                {banks.map(b=><option key={b._id} value={b._id}>{b.name} - {b.accountNumber} ({b.owner})</option>)}
                <option value="__new">➕ Add New Bank</option>
              </select>
            </div>}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Note</label>
              <input placeholder="Add note (optional)" value={form.note} onChange={(e)=>setForm({...form, note:e.target.value})} style={styles.input}/>
            </div>
          </div>

          {/* Inline Bank Form */}
          {showBankForm && (
            <div style={styles.bankFormModal}>
              <div style={styles.bankFormHeader}>
                <h4 style={styles.bankFormTitle}>Add Bank Account</h4>
                <button style={styles.closeButton} onClick={()=>setShowBankForm(false)}>✕</button>
              </div>
              <form onSubmit={handleBankSubmit} style={styles.bankForm}>
                <div style={styles.bankFormGrid}>
                  {["name","owner","accountNumber","branch"].map(field=>(
                    <div style={styles.fieldGroup} key={field}>
                      <label style={styles.label}>{field==="owner"?"Account Holder":field==="accountNumber"?"Account Number":field==="branch"?"Branch":"Bank Name"} *</label>
                      <input required placeholder={`Enter ${field}`} value={bankForm[field]} onChange={e=>setBankForm(f=>({...f,[field]:e.target.value}))} style={styles.input}/>
                    </div>
                  ))}
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Account Type</label>
                    <select required value={bankForm.accountType} onChange={e=>setBankForm(f=>({...f,accountType:e.target.value}))} style={styles.select}>
                      <option value="Savings">Savings</option>
                      <option value="Current">Current</option>
                      <option value="Fixed Deposit">Fixed Deposit</option>
                    </select>
                  </div>
                </div>
                <div style={styles.bankFormActions}>
                  <button type="button" onClick={()=>setShowBankForm(false)} style={styles.cancelButton}>Cancel</button>
                  <button type="submit" style={styles.saveButton}>💾 Save Bank</button>
                </div>
              </form>
            </div>
          )}

          <div style={styles.formActions}>
            <button style={styles.backButton} onClick={()=>navigate(-1)}>← Back</button>
            <button style={styles.submitButton} onClick={handleSubmit}>💰 Add Payment</button>
          </div>
        </div>
      </div>

      {/* Payment History Table */}
      <div style={styles.tableCard}>
        <div style={styles.tableHeader}>
          <h3 style={styles.tableTitle}>Payment History</h3>
          <div style={styles.tableSubtitle}>{list.length} payment{list.length!==1?"s":""}</div>
        </div>
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                {["Payment ID","Date","Amount","Method","Note","Actions"].map(h=><th key={h} style={styles.tableHeaderCell}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {list.length ? list.map(p=>(
                <tr key={p._id} style={styles.tableRow}>
                  <td style={styles.tableCell}>#{p.paymentNo}</td>
                  <td style={styles.tableCell}>{p.date?.slice(0,10)}</td>
                  <td style={styles.tableCell}>Rs. {p.amount}</td>
                  <td style={styles.tableCell}><span style={styles.methodBadge}>{p.method==="cash"?"💵":p.method==="bank"?"🏦":"📄"} {p.method}</span></td>
                  <td style={styles.tableCell}>{p.note||"—"}</td>
                  <td style={styles.tableCell}>
                    <button style={styles.viewBtn} onClick={()=>setViewPayment(p)}>👁 View</button>
                    <button style={styles.editBtn} onClick={()=>setEditPayment({...p, bank:p.bank||""})}>✏ Edit</button>
                    <button style={styles.deleteBtn} onClick={()=>handleDelete(p._id)}>🗑 Delete</button>
                  </td>
                </tr>
              )):<tr><td colSpan="6" style={styles.emptyCell}><div style={styles.emptyState}><div style={styles.emptyIcon}>💳</div><div style={styles.emptyText}>No payments yet</div><div style={styles.emptySubtext}>Add using form above</div></div></td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* View & Edit Modals */}
      {viewPayment && <div style={styles.modalOverlay}>
        <div style={styles.modalContent}>
          <h3>Payment #{viewPayment.paymentNo}</h3>
          <p><b>Bill Number:</b> {billInfo.billNo || id}</p>
          <p><b>Vendor Name:</b> {billInfo.vendorName || "—"}</p>
          <p><b>Date:</b> {viewPayment.date?.slice(0,10)}</p>
          <p><b>Amount:</b> Rs. {viewPayment.amount}</p>
          <p><b>Method:</b> {viewPayment.method}</p>
          <p><b>Note:</b> {viewPayment.note||"—"}</p>
          <div style={{marginTop:"16px",display:"flex",gap:"12px"}}>
            <button style={styles.backButton} onClick={()=>setViewPayment(null)}>Back</button>
            <button style={styles.submitButton} onClick={()=>window.print()}>Print</button>
          </div>
        </div>
      </div>}

      {editPayment && <div style={styles.modalOverlay}>
        <div style={styles.modalContent}>
          <h3>Edit Payment #{editPayment.paymentNo}</h3>
          <div style={styles.formGrid}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Amount *</label>
              <input type="number" min="0" step="0.01" value={editPayment.amount} onChange={e=>setEditPayment(f=>({...f, amount:e.target.value}))} style={styles.input}/>
            </div>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Method</label>
              <select value={editPayment.method} onChange={e=>setEditPayment(f=>({...f, method:e.target.value}))} style={styles.select}>
                <option value="cash">💵 Cash</option>
                <option value="bank">🏦 Bank Transfer</option>
                <option value="other">📄 Other</option>
              </select>
            </div>
            {editPayment.method==="bank" && <div style={styles.fieldGroup}>
              <label style={styles.label}>Select Bank</label>
              <select value={editPayment.bank} onChange={e=>{
                if(e.target.value==="__new"){setShowBankForm(true);return;}
                setEditPayment(f=>({...f, bank:e.target.value}));
              }}>
                <option value="">Choose bank</option>
                {banks.map(b=><option key={b._id} value={b._id}>{b.name} - {b.accountNumber} ({b.owner})</option>)}
                <option value="__new">➕ Add New Bank</option>
              </select>
            </div>}
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Note</label>
              <input value={editPayment.note} onChange={e=>setEditPayment(f=>({...f, note:e.target.value}))} style={styles.input}/>
            </div>
          </div>
          <div style={{marginTop:"16px",display:"flex",gap:"12px"}}>
            <button style={styles.backButton} onClick={()=>setEditPayment(null)}>Cancel</button>
            <button style={styles.submitButton} onClick={handleEditSubmit}>💾 Update</button>
          </div>
        </div>
      </div>}
    </div>
  );
}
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
