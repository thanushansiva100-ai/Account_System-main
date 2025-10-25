
import axios from "axios";
const api = axios.create({ baseURL: "http://localhost:5001/api" });

export const CompanyAPI = {
  get: () => api.get("/company").then((r) => r.data),
};

export const ProductsAPI = {
  list: (params) => api.get("/products", { params }).then((r) => r.data),
  create: (data) => api.post("/products", data).then((r) => r.data),
  update: (id, data) => api.put(`/products/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/products/${id}`).then((r) => r.data),
  isUsedInInvoice: (productId) =>
    api.get("/invoices/isProductUsed/check", { params: { productId } }).then((r) => r.data),
  isUsedInBill: (productId) =>
    api.get("/bills/isProductUsed/check", { params: { productId } }).then((r) => r.data),
};

export const BanksAPI = {
  list: (params) => api.get("/banks", { params }).then((r) => r.data),
  create: (data) => api.post("/banks", data).then((r) => r.data),
  update: (id, data) => api.put(`/banks/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/banks/${id}`).then((r) => r.data),
};

export const CustomersAPI = {
  list: (params) => api.get("/customers", { params }).then((r) => r.data),
  get: (id) => api.get(`/customers/${id}`).then((r) => r.data),
  create: (data) => api.post("/customers", data).then((r) => r.data),
  update: (id, data) => api.put(`/customers/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/customers/${id}`).then((r) => r.data),
};

export const VendorsAPI = {
  list: (params) => api.get("/vendors", { params }).then((res) => res.data),
  get: (id) => api.get(`/vendors/${id}`).then((res) => res.data),
  create: (data) => api.post("/vendors", data).then((res) => res.data),
  update: (id, data) => api.put(`/vendors/${id}`, data).then((res) => res.data),
  remove: (id) => api.delete(`/vendors/${id}`).then((res) => res.data),
};

export const VATAPI = {
  summary: () => api.get("/vat/summary").then((r) => r.data),
  listTransactions: (params) =>
    api.get("/vat/transactions", { params }).then((r) => r.data),
  addTransaction: (data) =>
    api.post("/vat/transactions", data).then((r) => r.data),
  removeTransaction: (id) =>
    api.delete(`/vat/transactions/${id}`).then((r) => r.data),
  rates: () => api.get("/vat/rates").then((r) => r.data),
  addRate: (data) => api.post("/vat/rates", data).then((r) => r.data),
  updateRate: (id, data) =>
    api.put(`/vat/rates/${id}`, data).then((r) => r.data),
  removeRate: (id) => api.delete(`/vat/rates/${id}`).then((r) => r.data),
};

export const InvoicesAPI = {
  list: (params) => api.get("/invoices", { params }).then((r) => r.data),
  get: (id) => api.get(`/invoices/${id}`).then((r) => r.data),
  create: (data) => api.post("/invoices", data).then((r) => r.data),
  update: (id, data) => api.put(`/invoices/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/invoices/${id}`).then((r) => r.data),

  nextNumber: () => api.get("/invoices/next-number").then((r) => r.data),

  recordPayment: (id, payload) =>
    api.post(`/invoices/${id}/record-payment`, payload).then((r) => r.data),
};

export const PaymentsAPI = {
  list: () => api.get("/payments").then((r) => r.data),
  listByInvoice: (invoiceId) =>
    api.get(`/payments/invoice/${invoiceId}`).then((r) => r.data),
  create: (data) => api.post(`/payments`, data).then((r) => r.data),
  update: (id, data) => api.put(`/payments/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/payments/${id}`).then((r) => r.data),
  printable: (id) => api.get(`/payments/${id}/printable`).then((r) => r.data),
};

export const BillPaymentsAPI = {
  list: () => api.get(`/billPayments`).then((r) => r.data), // ✅ all bill payments
  listByBill: (billId) =>
    api.get(`/billPayments/bill/${billId}`).then((r) => r.data),
  create: (data) => api.post(`/billPayments`, data).then((r) => r.data),
  update: (id, data) => api.put(`/billPayments/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/billPayments/${id}`).then((r) => r.data),
  printable: (id) => api.get(`/billPayments/${id}/printable`).then((r) => r.data),
};

export const BillsAPI = {
  list: (params) => api.get("/bills", { params }).then((r) => r.data),
  get: (id) => api.get(`/bills/${id}`).then((r) => r.data),
  create: (data) => api.post("/bills", data).then((r) => r.data),
  update: (id, data) => api.put(`/bills/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/bills/${id}`).then((r) => r.data),

  nextNumber: () => api.get("/bills/next-number").then((r) => r.data),

  listPayments: (id) => api.get(`/bills/${id}/payments`).then((r) => r.data),
  recordPayment: (id, data) =>
    api.post(`/bills/${id}/record-payment`, data).then((r) => r.data),
};
export const AuthAPI = {
  // login: (data) => api.post("/auth/login", data).then((r) => r.data),
  forgotPassword: (data) => api.post("/auth/forgot-password", data).then((r) => r.data),
  verifyOtp: (data) => api.post("/auth/verify-otp", data).then((r) => r.data),
  resetPassword: (data) => api.post("/auth/reset-password", data).then((r) => r.data),
};
export const PrivacyPolicyAPI = {
  get: async () => {
    const res = await api.get("/privacy-policy");
    return res.data;
  },
  update: async (text) => {
    const res = await api.put("/privacy-policy", { text });
    return res.data;
  },
};