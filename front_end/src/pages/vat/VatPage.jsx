import { Outlet, useNavigate, useLocation } from "react-router-dom";
import "./VatPage.css";

export default function VatPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const isManage =
    location.pathname.endsWith("/manage") || location.pathname === "/vat";
  const isAdd = location.pathname.endsWith("/add");

  return (
    <div className="vat-page-container">
      <div className="vat-page-header">
        <h2 className="vat-page-title">VAT Management</h2>
        <div className="vat-page-subtitle">
          Manage VAT rates and configurations
        </div>
      </div>

      <div className="vat-page-segmented-control">
        <button
          className={`vat-page-button ${
            isManage ? "vat-page-active-button" : "vat-page-inactive-button"
          }`}
          onClick={() => navigate("/vat/manage")}
        >
           Manage VAT
        </button>
        <button
          className={`vat-page-button ${
            isAdd ? "vat-page-active-button" : "vat-page-inactive-button"
          }`}
          onClick={() => navigate("/vat/add")}
        >
           Add VAT Rate
        </button>
      </div>

      <div className="vat-page-content">
        <Outlet />
      </div>
    </div>
  );
}
