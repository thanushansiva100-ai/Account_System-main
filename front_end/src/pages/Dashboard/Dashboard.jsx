import { useEffect, useState } from "react";
import Card from "../../components/Card";
import IncomeExpenseChart from "../../components/Charts/IncomeExpenseChart";
import ExpensePieChart from "../../components/Charts/ExpensePieChart";
import { PaymentsAPI, BillPaymentsAPI, VATAPI } from "../../services/api";
import "./Dashboard.css";

export default function Dashboard() {
  const [income, setIncome] = useState(0);
  const [expenses, setExpenses] = useState(0);
  const [vatOwed, setVatOwed] = useState(0);

  const [incomeData, setIncomeData] = useState([]);
  const [expenseData, setExpenseData] = useState([]);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        // 1️⃣ Income = sum of all invoice payments
        const invoicePayments = await PaymentsAPI.list();
        const totalIncome = invoicePayments.reduce(
          (sum, p) => sum + (p.amount || 0),
          0
        );
        setIncome(totalIncome);

        const incomeByMonth = {};
        invoicePayments.forEach((p) => {
          const month = new Date(p.date).toLocaleString("default", { month: "short" });
          if (!incomeByMonth[month]) incomeByMonth[month] = 0;
          incomeByMonth[month] += p.amount || 0;
        });
        setIncomeData(
          Object.entries(incomeByMonth).map(([month, amount]) => ({
            month,
            income: amount,
          }))
        );

        // 2️⃣ Expenses = sum of all bill payments
        const billPayments = await BillPaymentsAPI.list();
        const totalExpenses = billPayments.reduce(
          (sum, p) => sum + (p.amount || 0),
          0
        );
        setExpenses(totalExpenses);

        const expenseByMonth = {};
        billPayments.forEach((p) => {
          const month = new Date(p.date).toLocaleString("default", { month: "short" });
          if (!expenseByMonth[month]) expenseByMonth[month] = 0;
          expenseByMonth[month] += p.amount || 0;
        });
        setExpenseData(
          Object.entries(expenseByMonth).map(([month, amount]) => ({
            month,
            expenses: amount,
          }))
        );

        // 3️⃣ VAT owed = output VAT from payments - input VAT from bill payments (from backend summary)
        const summary = await VATAPI.summary();
        setVatOwed(summary.vatPayable || 0);
      } catch (err) {
        console.error("Error loading dashboard data:", err);
      }
    }
    loadDashboardData();
  }, []);

  return (
    <div className="dashboard-container">
      <div className="dashboard-cards">
        <Card title="Total Income" value={`Rs. ${income.toLocaleString()}`} />
        <Card title="Total Expenses" value={`Rs. ${expenses.toLocaleString()}`} />
        <Card
          title="Net Profit"
          value={`Rs. ${(income - expenses).toLocaleString()}`}
        />
        <Card title="VAT Owed" value={`Rs. ${vatOwed.toLocaleString()}`} />
      </div>

      <div className="dashboard-charts">
        <IncomeExpenseChart incomeData={incomeData} expenseData={expenseData} />
        <ExpensePieChart data={expenseData} />
      </div>
    </div>
  );
}
