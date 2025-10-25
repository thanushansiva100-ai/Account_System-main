import { useState, useEffect } from "react";
import { VATAPI } from "../../services/api";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

export default function VatReport() {
  const [selectedPeriod, setSelectedPeriod] = useState("");
  const [vatData, setVatData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchVatData() {
      setLoading(true);
      try {
        // Fetch all VAT transactions (real data)
        const transactions = await VATAPI.listTransactions();
        // Group by period (e.g., 'Jan 2025')
        const vatByPeriod = {};
        transactions.forEach(tx => {
          const date = new Date(tx.date || new Date());
          const period = `${date.toLocaleString("default", { month: "short" })} ${date.getFullYear()}`;
          if (!vatByPeriod[period]) vatByPeriod[period] = { input: 0, output: 0, payable: 0 };
          vatByPeriod[period].input += tx.inputVat || 0;
          vatByPeriod[period].output += tx.outputVat || 0;
        });
        // Calculate payable for each period
        Object.keys(vatByPeriod).forEach(period => {
          vatByPeriod[period].payable = vatByPeriod[period].output - vatByPeriod[period].input;
        });
        // Convert to array and sort by date
        const periods = Object.keys(vatByPeriod).sort((a, b) => {
          const [ma, ya] = a.split(" ");
          const [mb, yb] = b.split(" ");
          return new Date(`${ma} 1, ${ya}`) - new Date(`${mb} 1, ${yb}`);
        });
        const tableData = periods.map(period => ({
          period,
          input: vatByPeriod[period].input,
          output: vatByPeriod[period].output,
          payable: vatByPeriod[period].payable
        }));
        setVatData(tableData);
        setError(null);
      } catch (err) {
        setError("Failed to load VAT report");
        setVatData([]);
      }
      setLoading(false);
    }
    fetchVatData();
  }, []);

  const filtered = selectedPeriod
    ? vatData.filter(row => row.period === selectedPeriod)
    : vatData;

  // Calculate totals for summary cards
  const totalInput = filtered.reduce((sum, row) => sum + row.input, 0);
  const totalOutput = filtered.reduce((sum, row) => sum + row.output, 0);
  const totalPayable = filtered.reduce((sum, row) => sum + row.payable, 0);


  // Export PDF handler
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("VAT Report", 14, 18);
    doc.setFontSize(12);
    doc.text(`Period: ${selectedPeriod || 'All'}`, 14, 28);

    // Prepare table columns and rows
    const head = [["Period", "Input VAT", "Output VAT", "VAT Payable"]];
    const body = filtered.map(row => [
      row.period,
      `Rs ${row.input.toLocaleString()}`,
      `Rs ${row.output.toLocaleString()}`,
      `Rs ${row.payable.toLocaleString()}`
    ]);

    autoTable(doc, {
      head,
      body,
      startY: 36,
      styles: { fontSize: 11, cellPadding: 3 },
      headStyles: { fillColor: [99, 102, 241], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [243, 244, 246] },
      margin: { left: 14, right: 14 },
      tableLineColor: [200, 200, 200],
      tableLineWidth: 0.1,
    });

    // Add totals at the end
   

    doc.save(`vat-report${selectedPeriod ? '-' + selectedPeriod : ''}.pdf`);
  };

  // Export Excel handler
  const exportExcel = () => {
    const rows = filtered.map(row => ({
      Period: row.period,
      'Input VAT': row.input,
      'Output VAT': row.output,
      'VAT Payable': row.payable
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "VAT Report");
    XLSX.writeFile(wb, `vat-report${selectedPeriod ? '-' + selectedPeriod : ''}.xlsx`);
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div style={{color: 'red'}}>{error}</div>;

  return (
    <div style={{ padding: 24, fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' } }>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginBottom: 8 }}>
        <button onClick={exportPDF} style={{ background: '#6366f1', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 18px', fontWeight: 500, cursor: 'pointer' }}>📄 Export PDF</button>
        <button onClick={exportExcel} style={{ background: '#22d3ee', color: '#222', border: 'none', borderRadius: 6, padding: '8px 18px', fontWeight: 500, cursor: 'pointer' }}>📊 Export Excel</button>
      </div>
      <h3>🧾 VAT Summary</h3>
      <div style={{
        display: 'flex',
        gap: 24,
        margin: '20px 0',
        background: '#f3f4f6',
        padding: '16px 20px',
        borderRadius: 10,
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
        alignItems: 'center',
        flexWrap: 'wrap'
      }}>
        <label style={{ fontWeight: 500, color: '#2563eb', fontSize: '1rem', display: 'flex', alignItems: 'center' }}>
          Period:
          <select
            value={selectedPeriod}
            onChange={e => setSelectedPeriod(e.target.value)}
            style={{
              marginLeft: 10,
              padding: '6px 14px',
              border: '1px solid #cbd5e1',
              borderRadius: 6,
              background: '#fff',
              fontSize: '1rem',
              color: '#374151',
              outline: 'none',
              minWidth: 120
            }}
          >
            <option value="">All</option>
            {vatData.map(row => (
              <option key={row.period} value={row.period}>{row.period}</option>
            ))}
          </select>
        </label>
        <div style={{ background: '#e0e7ff', padding: '16px', borderRadius: '8px', minWidth: '120px' }}>Input VAT: Rs {totalInput.toLocaleString()}</div>
        <div style={{ background: '#fef9c3', padding: '16px', borderRadius: '8px', minWidth: '120px' }}>Output VAT: Rs {totalOutput.toLocaleString()}</div>
        <div style={{ background: '#fee2e2', padding: '16px', borderRadius: '8px', minWidth: '120px', fontWeight: 'bold' }}>VAT Payable: Rs {totalPayable.toLocaleString()}</div>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
        <thead>
          <tr style={{ background: '#f0f0f0' }}>
            <th style={{ border: '1px solid #ccc', padding: '8px' }}>Period</th>
            <th style={{ border: '1px solid #ccc', padding: '8px' }}>Input VAT</th>
            <th style={{ border: '1px solid #ccc', padding: '8px' }}>Output VAT</th>
            <th style={{ border: '1px solid #ccc', padding: '8px' }}>VAT Payable</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map(row => (
            <tr key={row.period}>
              <td style={{ border: '1px solid #ccc', padding: '8px' }}>{row.period}</td>
              <td style={{ border: '1px solid #ccc', padding: '8px' }}>Rs {row.input.toLocaleString()}</td>
              <td style={{ border: '1px solid #ccc', padding: '8px' }}>Rs {row.output.toLocaleString()}</td>
              <td style={{ border: '1px solid #ccc', padding: '8px' }}>Rs {row.payable.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}