import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import "./IncomeExpenseChart.css";


// Merge incomeData and expenseData by month
function mergeData(incomeData = [], expenseData = []) {
  const monthsSet = new Set([
    ...incomeData.map((d) => d.month),
    ...expenseData.map((d) => d.month),
  ]);
  const months = Array.from(monthsSet).sort((a, b) => {
    const monthOrder = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return monthOrder.indexOf(a) - monthOrder.indexOf(b);
  });
  return months.map((month) => ({
    month,
    income: incomeData.find((d) => d.month === month)?.income || 0,
    expenses: expenseData.find((d) => d.month === month)?.expenses || 0,
  }));
}

export default function IncomeExpenseChart({ incomeData, expenseData }) {
  const data = mergeData(incomeData, expenseData);
  return (
    <div className="income-expense-chart-container">
      <div className="income-expense-chart-header">
        <h3 className="income-expense-chart-title">💰 Income vs Expenses</h3>
        <p className="income-expense-chart-subtitle">
          Monthly financial overview
        </p>
      </div>
      <div className="income-expense-chart-wrapper">
        <BarChart
          width={400}
          height={250}
          data={data}
          className="income-expense-chart"
        >
          <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fill: "#6b7280" }}
            axisLine={{ stroke: "#d1d5db" }}
            tickLine={{ stroke: "#d1d5db" }}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "#6b7280" }}
            axisLine={{ stroke: "#d1d5db" }}
            tickLine={{ stroke: "#d1d5db" }}
            tickFormatter={(value) => `Rs. ${value.toLocaleString()}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#ffffff",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
              padding: "12px",
            }}
            formatter={(value, name) => [
              `Rs. ${value.toLocaleString()}`,
              name === "income" ? "Income" : "Expenses",
            ]}
            labelStyle={{
              color: "#374151",
              fontWeight: "500",
              fontSize: "14px",
            }}
          />
          <Bar
            dataKey="income"
            fill="url(#incomeGradient)"
            radius={[4, 4, 0, 0]}
            className="income-expense-chart-income-bar"
          />
          <Bar
            dataKey="expenses"
            fill="url(#expenseGradient)"
            radius={[4, 4, 0, 0]}
            className="income-expense-chart-expense-bar"
          />
          <defs>
            <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
            <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
        </BarChart>
      </div>
    </div>
  );
}
