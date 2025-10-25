import { useState } from "react";
import "./Reports.css";

// tabs
import MonthlyReport from "./MonthlyReport";


import VatReport from "./VatReport";



export default function Reports() {
  const [activeTab, setActiveTab] = useState("monthly");

  const renderContent = () => {
    switch (activeTab) {
      case "monthly":
        return <MonthlyReport />;
   
   
      case "vat":
        return <VatReport />;
      default:
        return <MonthlyReport />;
    }
  };



  return (
    <div className="reports-container">
      <div className="reports-header">
        <div className="reports-header-content">
          <h2 className="reports-title">Financial Reports</h2>
          <div className="reports-subtitle">
            Comprehensive financial analysis and reporting
          </div>
        </div>
        {/* Export buttons are now inside VatReport for VAT tab */}
       
      </div>

      {/* Tabs */}
     
        <div className="reports-tabs ">
          <button
            className={`reports-tab ${
              activeTab === "monthly"
                ? "reports-tab-active"
                : "reports-tab-inactive"
            }`}
            onClick={() => setActiveTab("monthly")}
          >
             Monthly Report
          </button>
        
          <button
            className={`reports-tab ${
              activeTab === "vat"
                ? "reports-tab-active"
                : "reports-tab-inactive"
            }`}
            onClick={() => setActiveTab("vat")}
          >
            VAT Report
          </button>
        </div>
     

      {/* Dynamic content */}
      <div className="reports-content">{renderContent()}</div>
    </div>
  );
}
