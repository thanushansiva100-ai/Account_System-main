
import { useState, useEffect } from "react";
import { PaymentsAPI, BillPaymentsAPI } from "../../services/api";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

export default function MonthlyReport() {
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        // Fetch all invoice payments (income)
        const invoicePayments = await PaymentsAPI.list();
        // Fetch all bill payments (expenses)
        const billPayments = await BillPaymentsAPI.list();

        // Aggregate by month
        const monthsSet = new Set();
        const incomeByMonth = {};
        const expenseByMonth = {};

        invoicePayments.forEach((p) => {
          const date = new Date(p.date);
          const month = date.toLocaleString("default", { month: "short" });
          monthsSet.add(month);
          if (!incomeByMonth[month]) incomeByMonth[month] = 0;
          incomeByMonth[month] += p.amount || 0;
        });

        billPayments.forEach((p) => {
          const date = new Date(p.date);
          const month = date.toLocaleString("default", { month: "short" });
          monthsSet.add(month);
          if (!expenseByMonth[month]) expenseByMonth[month] = 0;
          expenseByMonth[month] += p.amount || 0;
        });

        // Build data array for table
        const months = Array.from(monthsSet);
        months.sort((a, b) => new Date(`1 ${a} 2020`) - new Date(`1 ${b} 2020`));
        const tableData = months.map((month) => ({
          month,
          income: incomeByMonth[month] || 0,
          expense: expenseByMonth[month] || 0,
          profit: (incomeByMonth[month] || 0) - (expenseByMonth[month] || 0),
        }));
        setData(tableData);
        setError(null);
      } catch (err) {
        setError("Failed to load monthly report");
        setData([]);
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  // Filter data by month
  const filteredData = data.filter(row =>
    (!selectedMonth || row.month === selectedMonth)
  );

  // Category options
  const categories = [
    { key: "income", label: "Income" },
    { key: "expense", label: "Expense" },
    { key: "profit", label: "Profit & Loss" }
  ];

  // Table columns to show
  const visibleColumns = selectedCategory
    ? categories.filter(c => c.key === selectedCategory)
    : categories;


  // Export PDF handler
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Monthly Financial Report", 14, 18);
    doc.setFontSize(12);
    doc.text(`Month: ${selectedMonth || 'All'}`, 14, 28);
    doc.text(`Category: ${selectedCategory ? categories.find(c => c.key === selectedCategory).label : 'All'}`, 14, 36);

    // Prepare table columns and rows
    const head = [
      ["Month", ...visibleColumns.map(col => col.label)]
    ];
    const body = filteredData.map(row => [
      row.month,
      ...visibleColumns.map(col => `Rs ${row[col.key].toLocaleString()}`)
    ]);

    autoTable(doc, {
      head,
      body,
      startY: 44,
      styles: { fontSize: 11, cellPadding: 3 },
      headStyles: { fillColor: [99, 102, 241], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [243, 244, 246] },
      margin: { left: 14, right: 14 },
      tableLineColor: [200, 200, 200],
      tableLineWidth: 0.1,
    });

    // Add totals at the end
    let finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : 44 + 10;
  

    doc.save(`monthly-report${selectedMonth ? '-' + selectedMonth : ''}.pdf`);
  };

  // Export Excel handler
  const exportExcel = () => {
    const rows = filteredData.map(row => {
      const obj = { Month: row.month };
      visibleColumns.forEach(col => {
        obj[col.label] = row[col.key];
      });
      return obj;
    });
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Monthly Report");
    XLSX.writeFile(wb, `monthly-report${selectedMonth ? '-' + selectedMonth : ''}.xlsx`);
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div style={{color: 'red'}}>{error}</div>;

  return (
    <div style={{ padding: 24, fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' } }>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginBottom: 8 }}>
        <button onClick={exportPDF} style={{ background: '#6366f1', color: '#fff', border: 'none', borderRadius: 6, padding: '8px 18px', fontWeight: 500, cursor: 'pointer' }}>📄 Export PDF</button>
        <button onClick={exportExcel} style={{ background: '#22d3ee', color: '#222', border: 'none', borderRadius: 6, padding: '8px 18px', fontWeight: 500, cursor: 'pointer' }}>📊 Export Excel</button>
      </div>
      <h3>📈 Monthly Financial Overview</h3>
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
          Month:
          <select
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
            style={{
              marginLeft: 10,
              padding: '6px 14px',
              border: '1px solid #cbd5e1',
              borderRadius: 6,
              background: '#fff',
              fontSize: '1rem',
              color: '#374151',
              outline: 'none',
              minWidth: 90
            }}
          >
            <option value="">All</option>
            {data.map(row => (
              <option key={row.month} value={row.month}>{row.month}</option>
            ))}
          </select>
        </label>
        <label style={{ fontWeight: 500, color: '#2563eb', fontSize: '1rem', display: 'flex', alignItems: 'center' }}>
          Category:
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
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
            {categories.map(cat => (
              <option key={cat.key} value={cat.key}>{cat.label}</option>
            ))}
          </select>
        </label>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 16 }}>
        <thead>
          <tr style={{ background: '#f0f0f0' }}>
            <th style={{ border: '1px solid #ccc', padding: '8px' }}>Month</th>
            {visibleColumns.map(col => (
              <th key={col.key} style={{ border: '1px solid #ccc', padding: '8px' }}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filteredData.map((row) => (
            <tr key={row.month}>
              <td style={{ border: '1px solid #ccc', padding: '8px' }}>{row.month}</td>
              {visibleColumns.map(col => (
                <td key={col.key} style={{ border: '1px solid #ccc', padding: '8px' }}>
                  Rs {row[col.key].toLocaleString()}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ marginTop: 16, fontWeight: 'bold' }}>
        {visibleColumns.map(col => (
          <span key={col.key} style={{ marginRight: 24 }}>
            Total {col.label}: Rs {filteredData.reduce((sum, row) => sum + row[col.key], 0).toLocaleString()}
          </span>
        ))}
      </div>
    </div>
  );
}
