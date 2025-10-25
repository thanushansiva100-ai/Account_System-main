import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import "./App.css";
import LoginPage from "./pages/Auth/LoginPage";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import ConfirmOtp from "./pages/Auth/ConfirmOtp";
import ResetPassword from "./pages/Auth/ResetPassword";
import Dashboard from "./pages/Dashboard/Dashboard";

import SalesProducts from "./pages/Products/SalesProducts";
import PurchaseProducts from "./pages/Products/PurchaseProducts";

import BankManage from "./pages/Bank/BankManage";
// import BankAdd from "./pages/Bank/BankAdd";
// import BankEdit from "./pages/Bank/BankEdit";

import Reports from "./pages/Reports/Reports";
import Layout from "./layout";

import CustomersPage from "./pages/sales/CustomerPage";
import CustomersForm from "./pages/sales/CustomerForm";
import CustomerView from "./pages/sales/CustomerView";

import VendorsPage from "./pages/purchase/VendorsPage";
import VendorForm from "./pages/purchase/VendorForm";
import VendorView from "./pages/purchase/VendorView";

import VatPage from "./pages/vat/VatPage";
import VatManage from "./pages/vat/VatManage";
import VatAdd from "./pages/vat/VatAdd";

import InvoiceManage from "./pages/sales/invoice/InvoiceManage";
import InvoiceAdd from "./pages/sales/invoice/InvoiceAdd";
import PaymentRecordPage from "./pages/sales/invoice/PaymentRecordPage";
import InvoiceView from "./pages/sales/invoice/InvoiceView";

// Purchase / Bill pages
import BillManage from "./pages/purchase/bill/BillManage";
import BillAdd from "./pages/purchase/bill/BillAdd";
import BillPaymentRecordPage from "./pages/purchase/bill/BillPaymentRecordPage";
import BillView from "./pages/purchase/bill/BillView";

import Settings from "./pages/Settings/Settings";
import UserManagement from "./pages/Settings/UserManagement";
import CompanyInfo from "./pages/Settings/CompanyInfo";

import NotFound from "./pages/404/NotFound";
import PrivacyPolicy from "./pages/Settings/PrivacyPolicy";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<LoginPage />} />
         <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/confirm-otp" element={<ConfirmOtp />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route path="/" element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/products/sales" element={<SalesProducts />} />
          <Route path="/products/purchase" element={<PurchaseProducts />} />

          <Route path="/sales/customers" element={<CustomersPage />} />
          <Route path="/sales/customers/add" element={<CustomersForm />} />
          <Route path="/sales/customers/edit/:id" element={<CustomersForm />} />
          <Route path="/sales/customers/view/:id" element={<CustomerView />} />

          <Route path="/purchases/vendors" element={<VendorsPage />} />
          <Route path="/purchases/vendors/add" element={<VendorForm />} />
          <Route path="/purchases/vendors/edit/:id" element={<VendorForm />} />
          <Route path="/purchases/vendors/view/:id" element={<VendorView />} />

          <Route path="/bank/manage" element={<BankManage />} />
          {/* <Route path="/bank/add" element={<BankAdd />} />
          <Route path="/bank/edit/:id" element={<BankEdit />} />  */}

          <Route path="vat" element={<VatPage />}>
            <Route path="manage" element={<VatManage />} />
            <Route path="add" element={<VatAdd />} />
            <Route index element={<Navigate to="manage" />} /> {/* default */}
          </Route>

          <Route path="/reports" element={<Reports />} />

          <Route path="/products/sales" element={<SalesProducts />} />
          <Route path="/products/purchase" element={<PurchaseProducts />} />

          <Route path="sales/invoice" element={<Navigate to="manage" />} />
          <Route path="sales/invoice/manage" element={<InvoiceManage />} />
          <Route path="sales/invoice/add" element={<InvoiceAdd />} />
          <Route
            path="/sales/invoice/payment/:id"
            element={<PaymentRecordPage />}
          />
          <Route path="/sales/invoice/view/:id" element={<InvoiceView />} />


          <Route
            path="/purchases/bill"
            element={<Navigate to="/purchases/bill/manage" />}
          />
          <Route path="/purchases/bill/manage" element={<BillManage />} />
          <Route path="/purchases/bill/add" element={<BillAdd />} />
          <Route
            path="/purchases/bill/payment/:id"
            element={<BillPaymentRecordPage />}
          />
          <Route path="/purchases/bill/view/:id" element={<BillView />} />

          <Route path="/reports" element={<Reports />} />

          <Route path="/settings" element={<Settings />} />
          <Route
            path="/settings/user-management"
            element={<UserManagement />}
          />
          <Route path="/settings/company-info" element={<CompanyInfo />} />
          <Route path="/settings/privacy-policy" element={<PrivacyPolicy />} />
        </Route>

        {/* 404 Page - Catch all unmatched routes */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;
