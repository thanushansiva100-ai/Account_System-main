import { Link, useLocation } from "react-router-dom";
import "./InvoiceHeader.css";

export default function InvoiceHeader() {
  const { pathname } = useLocation();
  const isManage = pathname.includes("/manage");
  const isAdd = pathname.includes("/add");

  return (
    <div className="invoice-header-container">
      <Link
        className={`invoice-header-button ${
          isManage
            ? "invoice-header-button-active"
            : "invoice-header-button-inactive"
        }`}
        to="/sales/invoice/manage"
      >
        📋 Manage
      </Link>
      <Link
        className={`invoice-header-button ${
          isAdd
            ? "invoice-header-button-active"
            : "invoice-header-button-inactive"
        }`}
        to="/sales/invoice/add"
      >
        ➕ Add
      </Link>
    </div>
  );
}
