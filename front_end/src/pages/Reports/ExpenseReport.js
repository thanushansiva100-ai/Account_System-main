import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import "./ExpenseReport.css";

const data = [
  { month: "Jan", expense: 5000 },
  { month: "Feb", expense: 7000 },
  { month: "Mar", expense: 12222 },
];

export default function ExpenseReport() {
  return (
    <div className="expense-report-container">
      <div className="expense-report-header">
        <h3 className="expense-report-title">💸 Expense Summary</h3>
        <div className="expense-report-subtitle">
          Track your monthly expense patterns and trends
        </div>
      </div>

      {/* Summary Cards */}
      <div className="expense-report-summary-cards">
        <div className="expense-report-summary-card">
          <div className="expense-report-summary-icon">💸</div>
          <div className="expense-report-summary-content">
            <div className="expense-report-summary-label">Total Expenses</div>
            <div className="expense-report-summary-value">Rs. 24,222</div>
          </div>
        </div>

        <div className="expense-report-summary-card">
          <div className="expense-report-summary-icon">📊</div>
          <div className="expense-report-summary-content">
            <div className="expense-report-summary-label">Average Monthly</div>
            <div className="expense-report-summary-value">Rs. 8,074</div>
          </div>
        </div>

        <div className="expense-report-summary-card">
          <div className="expense-report-summary-icon">⚠️</div>
          <div className="expense-report-summary-content">
            <div className="expense-report-summary-label">Highest Month</div>
            <div className="expense-report-summary-value">Mar (Rs. 12,222)</div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="expense-report-table-card">
        <h4 className="expense-report-section-title">
          Monthly Expense Breakdown
        </h4>
        <div className="expense-report-table-container">
          <table className="expense-report-table">
            <thead>
              <tr className="expense-report-table-header-row">
                <th className="expense-report-table-header-cell">Month</th>
                <th className="expense-report-table-header-cell">Expense</th>
                <th className="expense-report-table-header-cell">Trend</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i} className="expense-report-table-row">
                  <td className="expense-report-table-cell">
                    <span className="expense-report-month-badge">
                      {row.month}
                    </span>
                  </td>
                  <td className="expense-report-table-cell">
                    <span className="expense-report-expense-value">
                      Rs. {row.expense.toLocaleString()}
                    </span>
                  </td>
                  <td className="expense-report-table-cell">
                    <span className="expense-report-trend-badge">
                      {i === 0
                        ? "—"
                        : row.expense > data[i - 1].expense
                        ? "📈 Up"
                        : "📉 Down"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="expense-report-chart-container">
        <h4 className="expense-report-section-title">
          Expense Trend Visualization
        </h4>
        <div className="expense-report-chart-card">
          <BarChart
            width={600}
            height={300}
            data={data}
            className="expense-report-chart"
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 12, fill: "#64748b" }}
              axisLine={{ stroke: "#e2e8f0" }}
              tickLine={{ stroke: "#e2e8f0" }}
            />
            <YAxis
              tick={{ fontSize: 12, fill: "#64748b" }}
              axisLine={{ stroke: "#e2e8f0" }}
              tickLine={{ stroke: "#e2e8f0" }}
            />
            <Tooltip
              contentStyle={{
                background: "rgba(255, 255, 255, 0.95)",
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                padding: "12px",
                fontSize: "12px",
              }}
              labelStyle={{
                color: "#374151",
                fontWeight: "600",
                marginBottom: "4px",
              }}
              formatter={(value) => [
                `Rs. ${value.toLocaleString()}`,
                "Expense",
              ]}
            />
            <Bar
              dataKey="expense"
              fill="#ef4444"
              radius={[4, 4, 0, 0]}
              stroke="#dc2626"
              strokeWidth={1}
            />
          </BarChart>
        </div>
      </div>
    </div>
  );
}
