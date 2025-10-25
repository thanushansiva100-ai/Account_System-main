
import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BillsAPI, BillPaymentsAPI, BanksAPI } from "../../../services/api";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./BillView.css";


export default function BillView() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [bill, setBill] = useState(null);
  // Payment management state
  const [form, setForm] = useState({ amount: "", method: "cash", bank: "", note: "" });
  const [list, setList] = useState([]);
  const [paid, setPaid] = useState(0);
  const [grandTotal, setGrandTotal] = useState(0);
  const [banks, setBanks] = useState([]);
  const [showBankForm, setShowBankForm] = useState(false);
  const [bankForm, setBankForm] = useState({ name: "", owner: "", accountNumber: "", branch: "", accountType: "Savings" });
  const [viewPayment, setViewPayment] = useState(null);
  const [editPayment, setEditPayment] = useState(null);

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
      setBill(bill);
      setGrandTotal(bill.grandTotal || bill.total || 0);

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


  const handlePrint = () => {
    // Print only the bill view area for a clean printout
    const printContents = document.getElementById("bill-print-area").innerHTML;
    const originalContents = document.body.innerHTML;
    document.body.innerHTML = printContents;
    window.print();
    document.body.innerHTML = originalContents;
    window.location.reload();
  };

  const handleDownload = () => {
    if (!bill) return;

    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text(`Bill #${bill.billNo}`, 14, 20);
  doc.text(`Vendor: ${bill.vendor?.name || "-"}`, 14, 28);
  doc.text(`VAT ID: ${bill.vendor?.vatId || "-"}`, 14, 36);
  doc.text(`Email: ${bill.vendor?.email || "-"}`, 14, 44);
  doc.text(`Phone: ${bill.vendor?.phone || "-"}`, 14, 52);
  doc.text(`Issue Date: ${bill.issueDate?.slice(0, 10) || "-"}`, 14, 60);
  doc.text(`Due Date: ${bill.dueDate?.slice(0, 10) || "-"}`, 14, 68);
  doc.text(`Status: ${bill.status || "-"}`, 14, 76);
  // (moved up for VAT ID)

    // Items Table
    const tableColumn = ["Item", "Qty", "Price", "Total", "VAT", "Grand Total"];
    const tableRows = bill.items?.map((item) => {
      const qty = Number(item.qty || 0);
      const price = Number(item.unitPrice || 0);
      const total = qty * price;
      const vat = item.vatPercent ? (total * item.vatPercent) / 100 : 0;
      const grand = total + vat;
      return [
        item.name || "-",
        qty,
        price.toFixed(2),
        total.toFixed(2),
        vat.toFixed(2),
        grand.toFixed(2),
      ];
    }) || [];

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 78,
      headStyles: { fillColor: "#1e40af", textColor: "#ffffff", fontStyle: "bold", fontSize: 10 },
      bodyStyles: { fontSize: 9, textColor: "#334155", lineColor: "#e2e8f0" },
      alternateRowStyles: { fillColor: "#f1f5f9" },
      styles: { halign: "center", cellPadding: 3 },
      margin: { left: 10, right: 10 },
    });

    const finalY = doc.lastAutoTable.finalY || 78;
    const grandTotal = bill.items?.reduce((sum, item) => {
      const total = (item.qty * item.unitPrice) || 0;
      const vat = item.vatPercent ? (total * item.vatPercent / 100) : 0;
      return sum + total + vat;
    }, 0) || 0;

    doc.setFontSize(11);
    doc.setTextColor("#dc2626");
    doc.text(`Grand Total: Rs. ${grandTotal.toFixed(2)}`, 200, finalY + 10, { align: "right" });

    // Payments Table
    const paymentRows = list.map(p => [
      p.paymentNo ? `#${p.paymentNo}` : "-",
      (p.date || p.createdAt || "").slice(0, 10) || "-",
      `Rs. ${(Number(p.amount) || 0).toFixed(2)}`,
      p.method || "-"
    ]);
    if (paymentRows.length) {
      autoTable(doc, {
        head: [["Payment ID", "Date", "Amount", "Method"]],
        body: paymentRows,
        startY: finalY + 20,
        headStyles: { fillColor: "#1e40af", textColor: "#ffffff", fontStyle: "bold", fontSize: 9 },
        bodyStyles: { fontSize: 8, textColor: "#334155", lineColor: "#e2e8f0" },
        alternateRowStyles: { fillColor: "#f1f5f9" },
        styles: { halign: "center", cellPadding: 2 },
        margin: { left: 10, right: 10 },
      });
    }

    // Additional Information
    if (bill.note) {
      doc.setFontSize(11);
      doc.setTextColor("#1e40af");
      doc.text("Additional Information", 14, doc.lastAutoTable.finalY + 15 || 200);
      doc.setFontSize(9);
      doc.setTextColor("#334155");
      const splitNotes = doc.splitTextToSize(bill.note, 180);
      doc.text(splitNotes, 14, (doc.lastAutoTable.finalY || 200) + 20);
    }

    doc.save(`Bill_${bill.billNo}.pdf`);
  };

  if (!bill) {
    return <div className="bill-view-loading">Loading...</div>;
  }

  return (
    <div className="bill-view-container" id="bill-print-area">
      {/* Header */}
      <div className="bill-view-header">
        <h2>Bill #{bill.billNo}</h2>
        <div>
          <button className="bill-view-print-button" onClick={handlePrint}>🖨️ Print</button>
          <button className="bill-view-download-button" onClick={handleDownload}>⬇️ Download</button>
        </div>
      </div>

      {/* Vendor & Bill Details */}
      <div className="bill-view-section">
        <h3>Vendor Details</h3>
        <p><strong>Name:</strong> {bill.vendor?.name || "-"}</p>
        <p><strong>VAT ID:</strong> {bill.vendor?.vatId || "-"}</p>
        <p><strong>Email:</strong> {bill.vendor?.email || "-"}</p>
        <p><strong>Phone:</strong> {bill.vendor?.phone || "-"}</p>
      </div>

      <div className="bill-view-section">
        <h3>Bill Details</h3>
        <p><strong>Issue Date:</strong> {bill.issueDate?.slice(0, 10) || "-"}</p>
        <p><strong>Due Date:</strong> {bill.dueDate?.slice(0, 10) || "-"}</p>
        <p>
          <strong>Status:</strong>{" "}
          <span className={`status-badge ${bill.status || "unpaid"}`}>
            {bill.status || "unpaid"}
          </span>
        </p>
      </div>

      {/* Items Table */}
      <div className="bill-view-section">
        <h3>Items</h3>
        <table className="bill-view-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
              <th>VAT</th>
              <th>Grand Total</th>
            </tr>
          </thead>
          <tbody>
            {bill.items?.map((item, idx) => {
              const qty = Number(item.qty || 0);
              const price = Number(item.unitPrice || 0);
              const total = qty * price;
              const vat = item.vatPercent ? (total * item.vatPercent) / 100 : 0;
              const grand = total + vat;
              return (
                <tr key={idx}>
                  <td>{item.name || "-"}</td>
                  <td>{qty}</td>
                  <td>Rs. {price.toFixed(2)}</td>
                  <td>Rs. {total.toFixed(2)}</td>
                  <td>Rs. {vat.toFixed(2)}</td>
                  <td>Rs. {grand.toFixed(2)}</td>
                </tr>
              );
            })}
            {/* Grand Total Row */}
            <tr className="bill-view-grandtotal-row">
              <td colSpan={5} style={{ textAlign: "right", fontWeight: 700 }}>Grand Total</td>
              <td style={{ fontWeight: 700, color: "#dc2626" }}>
                Rs. {(
                  bill.items?.reduce((sum, item) => {
                    const total = (item.qty * item.unitPrice) || 0;
                    const vat = item.vatPercent ? (total * item.vatPercent / 100) : 0;
                    return sum + total + vat;
                  }, 0) || 0
                ).toFixed(2)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Payments - Payment History Only */}
      <div className="bill-view-section">
        <h3>Payments</h3>
        <table className="bill-view-table">
          <thead>
            <tr>
              <th>Payment ID</th>
              <th>Date</th>
              <th>Amount</th>
              <th>Method</th>
            </tr>
          </thead>
          <tbody>
            {list.length ? list.map(p=>(
              <tr key={p._id}>
                <td>#{p.paymentNo}</td>
                <td>{p.date?.slice(0,10)}</td>
                <td>Rs. {p.amount}</td>
                <td><span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 8px', background: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)', borderRadius: 6, fontSize: 12, fontWeight: 500 }}>{p.method==="cash"?"💵":p.method==="bank"?"🏦":"📄"} {p.method}</span></td>
              </tr>
            )):<tr><td colSpan="4" style={{ padding: '32px 0', textAlign: 'center', color: '#64748b' }}>No payments yet</td></tr>}
          </tbody>
        </table>
        {/* No modal needed for view, as only table info is shown */}
      </div>


      {/* Additional Information Section (matches BillAdd) */}
      <div className="bill-view-section">
        <h3 className="bill-add-section-title">Additional Information</h3>
        <div className="bill-add-field-group">
          <textarea
            className="bill-add-textarea"
            value={bill.note || ""}
            readOnly
            style={{ minHeight: 80, background: '#f8fafc', color: '#334155', border: '1px solid #e2e8f0', borderRadius: 8, width: '100%', resize: 'vertical', padding: 12 }}
          />
        </div>
      </div>

      {/* Back Button */}
      <div className="bill-view-back-container">
        <button className="bill-view-back-button" onClick={() => navigate(-1)}>🔙 Back</button>
      </div>
    </div>
  );
}
