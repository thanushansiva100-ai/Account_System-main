import { Link, useLocation } from "react-router-dom";
import "./BillHeader.css";

export default function BillHeader() {
  const { pathname } = useLocation();
  const isManage = pathname.includes("/manage");
  const isAdd = pathname.includes("/add");

  return (
    <div className="bill-header-container">
      <Link
        className={`bill-header-button ${
          isManage ? "bill-header-active-button" : "bill-header-inactive-button"
        }`}
        to="/purchases/bill/manage"
      >
        📋 Manage Bills
      </Link>
      <Link
        className={`bill-header-button ${
          isAdd ? "bill-header-active-button" : "bill-header-inactive-button"
        }`}
        to="/purchases/bill/add"
      >
        ➕ Add Bill
      </Link>
    </div>
  );
}
