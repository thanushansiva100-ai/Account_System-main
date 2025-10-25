import { PieChart, Pie, Cell, Tooltip } from "recharts";
import { useEffect, useState } from "react";
import VATAPI from "../../services/vat";
import "./ExpensePieChart.css";

const COLORS = ["#6366f1", "#10b981"];

export default function ExpensePieChart() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    VATAPI.getSummary()
      .then(setSummary)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  let data = [
    { name: "Input VAT", value: summary?.inputVat || 0 },
    { name: "Output VAT", value: summary?.outputVat || 0 },
  ];

  return (
    <div className="expense-pie-chart-container">
      <div className="expense-pie-chart-header">
        <h3 className="expense-pie-chart-title">🧾 VAT Breakdown</h3>
        <p className="expense-pie-chart-subtitle">
          Input VAT vs Output VAT
        </p>
      </div>
      {loading ? (
        <div style={{ textAlign: "center", padding: 32 }}>Loading...</div>
      ) : error ? (
        <div style={{ color: "#dc2626", textAlign: "center", padding: 32 }}>{error}</div>
      ) : (
        <>
          <div className="expense-pie-chart-wrapper">
            <PieChart width={300} height={250} className="expense-pie-chart">
              <Pie
                data={data}
                cx={150}
                cy={120}
                labelLine={false}
                outerRadius={100}
                innerRadius={40}
                dataKey="value"
                className="expense-pie-chart-pie"
              >
                {data.map((entry, i) => (
                  <Cell
                    key={i}
                    fill={COLORS[i % COLORS.length]}
                    className="expense-pie-chart-cell"
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                  padding: "12px",
                }}
                formatter={(value, name) => [`Rs ${value.toLocaleString()}`, name]}
                labelStyle={{
                  color: "#374151",
                  fontWeight: "500",
                  fontSize: "14px",
                }}
              />
            </PieChart>
          </div>
          <div className="expense-pie-chart-legend">
            {data.map((entry, i) => (
              <div key={i} className="expense-pie-chart-legend-item">
                <div
                  className="expense-pie-chart-legend-color"
                  style={{ background: COLORS[i % COLORS.length] }}
                />
                <span className="expense-pie-chart-legend-label">{entry.name}</span>
                <span className="expense-pie-chart-legend-value">
                  Rs {entry.value.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
