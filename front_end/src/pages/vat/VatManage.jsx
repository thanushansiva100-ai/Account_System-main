import { useEffect, useState } from "react";
import { VATAPI } from "../../services/api";
import "./VatManage.css";

export default function VatManage() {
  const [summary, setSummary] = useState({
    inputVat: 0,
    outputVat: 0,
    vatPayable: 0,
    netAmount: 0,
  });
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        // Fetch VAT summary from backend
        const summaryData = await VATAPI.summary();
        setSummary(summaryData);

        // Fetch VAT transactions from backend
        const txs = await VATAPI.listTransactions();
        // Sort by date descending
        txs.sort((a, b) => new Date(b.date) - new Date(a.date));
        setTransactions(txs);
      } catch (err) {
        console.error("Error loading VAT data:", err);
      }
    }
    loadData();
  }, []);

  return (
    <div className="vat-manage-container">
      {/* Summary Cards Section */}
      <div className="vat-manage-summary-section">
        <div className="vat-manage-summary-header">
          <h3 className="vat-manage-summary-title">📊 VAT Summary</h3>
          <div className="vat-manage-summary-subtitle">
            Current VAT overview and calculations
          </div>
        </div>

        <div className="vat-manage-cards-container">
          <div className="vat-manage-summary-card">
            <div className="vat-manage-card-icon">📥</div>
            <div className="vat-manage-card-content">
              <div className="vat-manage-card-label">Input VAT</div>
              <div className="vat-manage-card-value">Rs. {summary.inputVat.toFixed(2)}</div>
            </div>
          </div>

          <div className="vat-manage-summary-card">
            <div className="vat-manage-card-icon">📤</div>
            <div className="vat-manage-card-content">
              <div className="vat-manage-card-label">Output VAT</div>
              <div className="vat-manage-card-value">Rs. {summary.outputVat.toFixed(2)}</div>
            </div>
          </div>

          <div className="vat-manage-summary-card">
            <div className="vat-manage-card-icon">💰</div>
            <div className="vat-manage-card-content">
              <div className="vat-manage-card-label">VAT Payable</div>
              <div className="vat-manage-card-value">Rs. {summary.vatPayable.toFixed(2)}</div>
            </div>
          </div>

          <div className="vat-manage-summary-card">
            <div className="vat-manage-card-icon">💵</div>
            <div className="vat-manage-card-content">
              <div className="vat-manage-card-label">Net Amount</div>
              <div className="vat-manage-card-value">Rs. {summary.netAmount.toFixed(2)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Transactions Table Section */}
      <div className="vat-manage-table-section">
        <div className="vat-manage-table-header">
          <h3 className="vat-manage-table-title">📋 VAT Transactions</h3>
          <div className="vat-manage-table-subtitle">
            All VAT-related transactions and records
          </div>
        </div>

        <div className="vat-manage-table-container">
          <table className="vat-manage-table">
            <thead>
              <tr className="vat-manage-table-header-row">
                <th>ID</th>
                <th>VAT ID</th>
                <th>Amount</th>
                <th>Input VAT</th>
                <th>Output VAT</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length ? (
                transactions.map(tx => (
                  <tr key={tx._id} className="vat-manage-table-row">
                    <td>{tx.referenceNo || tx.transactionId}</td>
                    <td>{tx.vatId || "-"}</td>
                    <td>Rs. {tx.amount.toFixed(2)}</td>
                    <td>Rs. {tx.inputVat.toFixed(2)}</td>
                    <td>Rs. {tx.outputVat.toFixed(2)}</td>
                    <td>{new Date(tx.date).toLocaleDateString()}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="vat-manage-empty-state">
                    <div className="vat-manage-empty-state-content">
                      <div className="vat-manage-empty-state-icon">📊</div>
                      <div className="vat-manage-empty-state-title">
                        No VAT transactions yet
                      </div>
                      <div className="vat-manage-empty-state-subtitle">
                        Start by creating invoices or bills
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
