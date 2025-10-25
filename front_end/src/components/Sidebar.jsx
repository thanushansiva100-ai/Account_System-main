import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import "./Sidebar.css";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [salesExpanded, setSalesExpanded] = useState(false);
  const [productsExpanded, setProductsExpanded] = useState(false);
  const [purchasesExpanded, setPurchasesExpanded] = useState(false);

  // Get logged-in user and sidebarAccess
  const userStr = localStorage.getItem("user");
  const loggedInUser = userStr && userStr !== "undefined" ? JSON.parse(userStr) : {};
  const allowedKeys = Array.isArray(loggedInUser.sidebarAccess) ? loggedInUser.sidebarAccess : [];

  const toggleSales = () => setSalesExpanded(!salesExpanded);
  const toggleProducts = () => setProductsExpanded(!productsExpanded);
  const togglePurchases = () => setPurchasesExpanded(!purchasesExpanded);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const isActiveRoute = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + "/");
  };

  const shouldExpandSubmenu = (paths) => {
    return paths.some((path) => location.pathname.startsWith(path));
  };

  // Auto-expand submenus based on current route
  useEffect(() => {
    if (allowedKeys.includes("sales") && shouldExpandSubmenu(["/sales", "/products/sales"])) {
      setSalesExpanded(true);
    }
    if (allowedKeys.includes("purchase") && shouldExpandSubmenu(["/purchases", "/products/purchase"])) {
      setPurchasesExpanded(true);
    }
    if (allowedKeys.includes("products") && shouldExpandSubmenu(["/products"])) {
      setProductsExpanded(true);
    }
  }, [location.pathname, allowedKeys]);

  return (
    <div className="sidebar">
      <div className="logoBox">
        <h2 className="logoTitle">Innovay Financial</h2>
        <p className="logoSubtitle">Accounting System</p>
      </div>
      <nav className="menu">
        {allowedKeys.includes("dashboard") && (
          <Link to="/dashboard" className={`link ${isActiveRoute("/dashboard") ? "active" : ""}`}>
            <span className="icon">🏠</span>
            <span className="text">Dashboard</span>
          </Link>
        )}

        {/* Sales section */}
        {allowedKeys.includes("sales") && (
          <div className="menuItem">
            <div
              className={`link ${shouldExpandSubmenu(["/sales", "/products/sales"]) ? "active" : ""}`}
              onClick={toggleSales}
            >
              <span className="icon">💰</span>
              <span className="text">Sales</span>
              <span className="arrow">{salesExpanded ? "▼" : "▶"}</span>
            </div>
            {salesExpanded && (
              <div className="submenu">
                <Link to="/sales/invoice" className={`subLink ${isActiveRoute("/sales/invoice") ? "active" : ""}`}>
                  <span className="subIcon">📋</span>
                  <span className="subText">Invoice</span>
                </Link>
                <Link to="/sales/customers" className={`subLink ${isActiveRoute("/sales/customers") ? "active" : ""}`}>
                  <span className="subIcon">👥</span>
                  <span className="subText">Customer</span>
                </Link>
                <Link to="/products/sales" className={`subLink ${isActiveRoute("/products/sales") ? "active" : ""}`}>
                  <span className="subIcon">🛍️</span>
                  <span className="subText">Product/Service</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Purchases section */}
        {allowedKeys.includes("purchase") && (
          <div className="menuItem">
            <div
              className={`link ${shouldExpandSubmenu(["/purchases", "/products/purchase"]) ? "active" : ""}`}
              onClick={togglePurchases}
            >
              <span className="icon">🛒</span>
              <span className="text">Purchases</span>
              <span className="arrow">{purchasesExpanded ? "▼" : "▶"}</span>
            </div>
            {purchasesExpanded && (
              <div className="submenu">
                <Link to="/purchases/bill" className={`subLink ${isActiveRoute("/purchases/bill") ? "active" : ""}`}>
                  <span className="subIcon">🧾</span>
                  <span className="subText">Bill</span>
                </Link>
                <Link to="/purchases/vendors" className={`subLink ${isActiveRoute("/purchases/vendors") ? "active" : ""}`}>
                  <span className="subIcon">🏢</span>
                  <span className="subText">Vendor</span>
                </Link>
                <Link to="/products/purchase" className={`subLink ${isActiveRoute("/products/purchase") ? "active" : ""}`}>
                  <span className="subIcon">📦</span>
                  <span className="subText">Product/Service</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {allowedKeys.includes("reports") && (
          <div className="menuItem">
            <Link to="/reports" className={`link ${isActiveRoute("/reports") ? "active" : ""}`}>
              <span className="icon">📊</span>
              <span className="text">Reports</span>
            </Link>
          </div>
        )}

        {allowedKeys.includes("vat") && (
          <div className="menuItem">
            <Link to="/vat" className={`link ${isActiveRoute("/vat") ? "active" : ""}`}>
              <span className="icon">🧾</span>
              <span className="text">VAT Management</span>
            </Link>
          </div>
        )}

        {allowedKeys.includes("products") && (
          <div className="menuItem">
            <div className={`link ${shouldExpandSubmenu(["/products"]) ? "active" : ""}`} onClick={toggleProducts}>
              <span className="icon">📦</span>
              <span className="text">Products</span>
              <span className="arrow">{productsExpanded ? "▼" : "▶"}</span>
            </div>
            {productsExpanded && (
              <div className="submenu">
                <Link to="/products/sales" className={`subLink ${isActiveRoute("/products/sales") ? "active" : ""}`}>
                  <span className="subIcon">🛍️</span>
                  <span className="subText">Sales Products</span>
                </Link>
                <Link to="/products/purchase" className={`subLink ${isActiveRoute("/products/purchase") ? "active" : ""}`}>
                  <span className="subIcon">📦</span>
                  <span className="subText">Purchase Products</span>
                </Link>
              </div>
            )}
          </div>
        )}

        {allowedKeys.includes("bank") && (
          <div className="menuItem">
            <Link to="/bank/manage" className={`link ${isActiveRoute("/bank") ? "active" : ""}`}>
              <span className="icon">🏦</span>
              <span className="text">Bank</span>
            </Link>
          </div>
        )}

        {allowedKeys.includes("settings") && (
          <div className="menuItem">
            <Link to="/settings" className={`link ${isActiveRoute("/settings") ? "active" : ""}`}>
              <span className="icon">⚙️</span>
              <span className="text">Settings</span>
            </Link>
          </div>
        )}
      </nav>

      <button className="logout" onClick={handleLogout}>
        <span className="logoutIcon">🚪</span>
        <span className="logoutText">Logout</span>
      </button>
    </div>
  );
}
