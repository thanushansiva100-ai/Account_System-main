import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { InvoicesAPI, PrivacyPolicyAPI, CompanyAPI } from "../../../services/api";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./InvoiceView.css";


export default function InvoiceView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [policyText, setPolicyText] = useState("");
  const [company, setCompany] = useState(null);

  useEffect(() => {
    const loadAll = async () => {
      try {
        const [invoiceData, companyData, policyData] = await Promise.all([
          InvoicesAPI.get(id),
          CompanyAPI.get(),
          PrivacyPolicyAPI.get()
        ]);
        setInvoice(invoiceData);
        setCompany(companyData);
        if (policyData && policyData.text) setPolicyText(policyData.text);
      } catch (err) {
        setPolicyText("");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, [id]);

  const handlePrint = () => {
  const printContents = document.getElementById("invoice-print-area");
  if (!printContents) return;

  const printWindow = window.open("", "", "height=800,width=900");
  printWindow.document.write("<html><head><title>Invoice Print</title>");

  // Copy styles
  const styles = Array.from(document.styleSheets)
    .map(sheet => {
      try {
        return Array.from(sheet.cssRules)
          .map(rule => rule.cssText)
          .join("\n");
      } catch (e) {
        return "";
      }
    })
    .join("\n");

  printWindow.document.write(`<style>
    body { font-family: Arial, sans-serif; color: #334155; background: #fff; margin: 15px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
    th { background-color: #1e40af; color: #fff; font-weight: bold; padding: 6px; border: 1px solid #e2e8f0; text-align: center; }
    td { padding: 6px; border: 1px solid #e2e8f0; text-align: center; }
    .invoice-view-grandtotal-row td { font-weight: 700; color: #dc2626; font-size: 1.08rem; }
    h2, h3 { color: #1e40af; margin: 4px 0; }
    .status-badge { padding: 2px 6px; border-radius: 4px; background: #fef3c7; color: #b45309; font-weight: 600; }
    .invoice-view-section { margin-bottom: 12px; }
    .notes-terms { background: #f9fafb; border-radius: 6px; padding: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.03); white-space: pre-wrap; color: #374151; }
    /* Hide buttons */
    .invoice-view-print-button,
    .invoice-view-download-button,
    .invoice-view-back-button { display: none; }
    ${styles}
    /* Compact header */
    .invoice-title { text-align: center; color: #1e40af; margin: 0 0 6px 0; }
    .print-company { margin: 0 0 10px 0; line-height: 1.3; }
    .print-company p { margin: 2px 0; }
  </style>`);

  printWindow.document.write("</head><body>");

  // Invoice Heading
  printWindow.document.write(`
    <div class="invoice-title">
      <h2>INVOICE #${invoice.invoiceNo}</h2>
    </div>
  `);

  // Company details
  if (company) {
    printWindow.document.write(`
      <div class="print-company">
        <h3>${company.name || ""}</h3>
        ${company.address ? `<p>${company.address}</p>` : ""}
        ${(company.city || company.postalCode) ? `<p>${[company.city, company.postalCode].filter(Boolean).join(", ")}</p>` : ""}
        ${company.phone ? `<p>Phone: ${company.phone}</p>` : ""}
        ${company.email ? `<p>Email: ${company.email}</p>` : ""}
      </div>
    `);
  }

  // Insert main invoice content
  const cloneContent = printContents.cloneNode(true);
  cloneContent.querySelectorAll(".invoice-view-print-button, .invoice-view-download-button, .invoice-view-back-button").forEach(btn => btn.remove());
  printWindow.document.write(cloneContent.outerHTML);

  printWindow.document.write("</body></html>");
  printWindow.document.close();
  printWindow.focus();

  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 500);
};


  const handleDownload = () => {
  if (!invoice) return;

  const doc = new jsPDF();
  let y = 20;

  // --- 1. Invoice Heading ---
  doc.setFontSize(24);
  doc.setTextColor("#1e40af"); // Professional blue
  doc.text("INVOICE", 105, y, { align: "center" });
  y += 10;

  doc.setFontSize(16);
  doc.text(`#${invoice.invoiceNo}`, 105, y, { align: "center" });
  y += 15;

  // --- 2. Customer and Company Details ---
  doc.setFontSize(10);
  doc.setTextColor("#334155"); // Slate gray

  const rightX = 200; // Customer info (right)
  let customerY = y;
  doc.setFontSize(11);
  doc.text("Bill To:", rightX, customerY, { align: "right" });
  customerY += 6;

  doc.setFontSize(10);
  doc.text(invoice.customer?.name || "-", rightX, customerY, { align: "right" });
  customerY += 5;
  doc.text(invoice.customer?.email || "-", rightX, customerY, { align: "right" });
  customerY += 5;
  doc.text(invoice.customer?.phone || "-", rightX, customerY, { align: "right" });

  // Company Details (left)
  let companyY = y;
  doc.setFontSize(11);
  doc.text("From:", 14, companyY);
  companyY += 6;
  doc.setFontSize(10);

  if (company) {
    doc.text(company.name || "", 14, companyY);
    companyY += 5;
    if (company.address) { doc.text(company.address, 14, companyY); companyY += 5; }
    const cityLine = [company.city, company.postalCode].filter(Boolean).join(", ");
    if (cityLine) { doc.text(cityLine, 14, companyY); companyY += 5; }
    if (company.phone) { doc.text(`Phone: ${company.phone}`, 14, companyY); companyY += 5; }
    if (company.email) { doc.text(`Email: ${company.email}`, 14, companyY); }
  }

  // --- 3. Dates & Status Box ---
  y = Math.max(customerY, companyY) + 10;
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(241, 245, 249);
  const dateBoxY = y;
  const dateBoxHeight = 25;
  doc.roundedRect(10, dateBoxY, 190, dateBoxHeight, 3, 3, "FD");

  doc.setFontSize(10);
  const dateY = dateBoxY + 8;
  doc.text(`Issue Date: ${invoice.issueDate?.slice(0, 10) || "-"}`, 20, dateY + 5);
  doc.text(`Due Date: ${invoice.dueDate?.slice(0, 10) || "-"}`, 105, dateY + 5);
  doc.setFontSize(11);
  doc.text(`Status: ${(invoice.status || "unpaid").toUpperCase()}`, 180, dateY + 5, { align: "right" });

  // --- 4. Items Table ---
  y = dateBoxY + dateBoxHeight + 10;
  const tableColumn = ["Item", "Qty", "Price", "Total", "VAT", "Grand Total"];
  const tableRows = invoice.items?.map(item => {
    const total = (item.qty * item.unitPrice) || 0;
    const vat = item.vatPercent ? (total * item.vatPercent / 100) : 0;
    const grand = total + vat;
    return [
      item.name || "-",
      item.qty || 0,
      (item.unitPrice?.toFixed(2) || "0.00"),
      total.toFixed(2),
      vat.toFixed(2),
      grand.toFixed(2),
    ];
  }) || [];

  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: y,
    headStyles: { fillColor: "#1e40af", textColor: "#ffffff", fontStyle: "bold", fontSize: 10 },
    bodyStyles: { fontSize: 9, textColor: "#334155", lineColor: "#e2e8f0" },
    alternateRowStyles: { fillColor: "#f1f5f9" },
    styles: { halign: "center", cellPadding: 3 },
    margin: { left: 10, right: 10 },
    tableLineColor: "#e2e8f0",
    tableLineWidth: 0.5,
  });

  // --- 5. Grand Total ---
  const finalY = doc.lastAutoTable.finalY || y + 30;
  const grandTotal = (invoice.items?.reduce((sum, item) => {
    const total = (item.qty * item.unitPrice) || 0;
    const vat = item.vatPercent ? (total * item.vatPercent / 100) : 0;
    return sum + total + vat;
  }, 0) || 0).toFixed(2);

  doc.setFontSize(11);
  doc.setTextColor("#dc2626"); // Red
  doc.text(`Grand Total: Rs. ${grandTotal}`, 200, finalY + 10, { align: "right" });

  // --- 6. Payments ---
  if (invoice.payments?.length) {
    const paymentY = finalY + 25;
    doc.setFontSize(11);
    doc.setTextColor("#1e40af"); // Blue
    doc.text("Payment History", 14, paymentY);

    const paymentColumns = ["Date", "Amount", "Method", "Note"];
    const paymentRows = invoice.payments.map(p => [
      (p.date || p.createdAt || "").slice(0, 10) || "-",
      `Rs. ${(Number(p.amount) || 0).toFixed(2)}`,
      p.method || "-",
      p.note || "-"
    ]);

    autoTable(doc, {
      head: [paymentColumns],
      body: paymentRows,
      startY: paymentY + 5,
      headStyles: { fillColor: "#1e40af", textColor: "#ffffff", fontStyle: "bold", fontSize: 9 },
      bodyStyles: { fontSize: 8, textColor: "#334155", lineColor: "#e2e8f0" },
      alternateRowStyles: { fillColor: "#f1f5f9" },
      styles: { halign: "center", cellPadding: 2 },
      margin: { left: 10, right: 10 },
      tableLineColor: "#e2e8f0",
      tableLineWidth: 0.5,
    });

    const paymentTableY = doc.lastAutoTable.finalY || paymentY + 20;
    const totalPaid = invoice.payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const balance = (Number(grandTotal) || 0) - totalPaid;

    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    doc.text(`Total Paid: Rs. ${totalPaid.toFixed(2)}`, 200, paymentTableY + 8, { align: "right" });

    doc.setTextColor(...(balance > 0 ? [220, 38, 38] : [16, 185, 129])); // Red if due, green if paid
    doc.text(`Balance: Rs. ${balance.toFixed(2)}`, 200, paymentTableY + 16, { align: "right" });
    y = paymentTableY + 25;
  } else {
    y = finalY + 25;
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    doc.text("No payments recorded.", 14, y);
    y += 10;
  }

  // --- 7. Terms & Conditions ---
  if (policyText) {
    y += 5;
    const policyY = y;
    doc.setFontSize(11);
    doc.setTextColor("#1e40af");
    doc.text("Terms & Conditions", 14, policyY);

    doc.setFontSize(9);
    doc.setTextColor("#334155");
    const splitPolicy = doc.splitTextToSize(policyText, 180);
    doc.text(splitPolicy, 14, policyY + 8);
  }

  // --- Save PDF ---
  doc.save(`Invoice_${invoice.invoiceNo}.pdf`);
};

  if (loading) {
    return <div className="invoice-view-loading">Loading invoice...</div>;
  }

  if (!invoice) {
    return <div className="invoice-view-loading">Invoice not found</div>;
  }

  return (
    <div className="invoice-view-container" id="invoice-print-area">
      {/* Header */}
      <div className="invoice-view-header">
        <h2>Invoice #{invoice.invoiceNo}</h2>
        <div>
          <button className="invoice-view-print-button" onClick={handlePrint}>
            🖨️ Print
          </button>
          <button className="invoice-view-download-button" onClick={handleDownload}>
            ⬇️ Download
          </button>
        </div>
      </div>

      {/* Customer Details */}
      <div className="invoice-view-section">
        <h3>Customer Details</h3>
        <p><strong>Name:</strong> {invoice.customer?.name || "-"}</p>
        <p><strong>Email:</strong> {invoice.customer?.email || "-"}</p>
        <p><strong>Phone:</strong> {invoice.customer?.phone || "-"}</p>
      </div>

      {/* Invoice Details */}
      <div className="invoice-view-section">
        <h3>Invoice Details</h3>
        <p><strong>Issue Date:</strong> {invoice.issueDate?.slice(0, 10) || "-"}</p>
        <p><strong>Due Date:</strong> {invoice.dueDate?.slice(0, 10) || "-"}</p>
        <p>
          <strong>Status:</strong>{" "}
          <span className={`status-badge ${invoice.status || "unpaid"}`}>
            {invoice.status || "unpaid"}
          </span>
        </p>
      </div>


      {/* Items Table with VAT and Grand Total */}
      <div className="invoice-view-section">
        <h3>Items</h3>
        <table className="invoice-view-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Total</th>
              <th>VAT</th>
              <th>Grand Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items?.map((item, idx) => {
              const total = (item.qty * item.unitPrice) || 0;
              const vat = item.vatPercent ? (total * item.vatPercent / 100) : 0;
              const grand = total + vat;
              return (
                <tr key={idx}>
                  <td>{item.name || "-"}</td>
                  <td>{item.qty || 0}</td>
                  <td>Rs. {item.unitPrice?.toFixed(2) || "0.00"}</td>
                  <td>Rs. {total.toFixed(2)}</td>
                  <td>Rs. {vat.toFixed(2)}</td>
                  <td>Rs. {grand.toFixed(2)}</td>
                </tr>
              );
            })}
            {/* Grand Total Row (bold and highlighted) */}
            <tr className="invoice-view-grandtotal-row">
              <td colSpan={5} style={{ textAlign: 'right', fontWeight: 700, fontSize: '1.08rem', letterSpacing: '0.5px' }}>Grand Total</td>
              <td style={{ fontWeight: 700, fontSize: '1.08rem', color: '#dc2626' }}>
                Rs. {(
                  invoice.items?.reduce((sum, item) => {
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

      {/* // InvoiceView.jsx: add new Payments section below Totals (before Notes & Terms) */}
<div className="invoice-view-section">
  <h3>Payments</h3>
  {invoice.payments?.length ? (
    <table className="invoice-view-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Amount</th>
          <th>Method</th>
          <th>Note</th>
        </tr>
      </thead>
      <tbody>
        {invoice.payments.map((p, idx) => (
          <tr key={idx}>
            <td>{(p.date || p.createdAt || "").toString().slice(0, 10) || "-"}</td>
            <td>Rs. {(Number(p.amount) || 0).toFixed(2)}</td>
            <td>{p.method || "-"}</td>
            <td>{p.note || "-"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  ) : (
    <p>No payments recorded.</p>
  )}
</div>

      {/* Privacy Policy Section */}
      {policyText && (
        <div className="invoice-view-section">
          <h3>Notes & Terms</h3>
          <div style={{ background: '#f9fafb', borderRadius: 6, padding: 12, color: '#374151', fontSize: '1rem', boxShadow: '0 1px 4px rgba(0,0,0,0.03)' }}>
            <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{policyText}</p>
          </div>
        </div>
      )}

      {/* Back button */}
      <div className="invoice-view-back-container">
        <button className="invoice-view-back-button" onClick={() => navigate(-1)}>
          🔙 Back
        </button>
      </div>
    </div>
  );
}
