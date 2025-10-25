// Application constants
export const APP_CONFIG = {
  NAME: "Accounting System API",
  VERSION: "1.0.0",
  DESCRIPTION:
    "A comprehensive accounting system for managing invoices, bills, customers, and vendors",
  AUTHOR: "Dhilakshan",
  PORT: process.env.PORT || 5001,
  NODE_ENV: process.env.NODE_ENV || "development",
};

// Database configuration
export const DB_CONFIG = {
  MAX_POOL_SIZE: 10,
  SERVER_SELECTION_TIMEOUT: 5001,
  SOCKET_TIMEOUT: 45001,
  CONNECT_TIMEOUT: 10000,
};

// Rate limiting configuration
export const RATE_LIMIT_CONFIG = {
  WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  MAX_REQUESTS: 100,
  AUTH_WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  AUTH_MAX_REQUESTS: 5, // More restrictive for auth endpoints
};

// JWT configuration
export const JWT_CONFIG = {
  EXPIRES_IN: "24h",
  REFRESH_EXPIRES_IN: "7d",
  ALGORITHM: "HS256",
};

// File upload configuration
export const UPLOAD_CONFIG = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: ["image/jpeg", "image/png", "image/gif", "application/pdf"],
  UPLOAD_PATH: "uploads/",
};

// Pagination configuration
export const PAGINATION_CONFIG = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
};

// User roles
export const USER_ROLES = {
  ADMIN: "admin",
  MANAGER: "manager",
  USER: "user",
};

// Sidebar sections
export const SIDEBAR_SECTIONS = {
  DASHBOARD: "dashboard",
  SALES: "sales",
  PURCHASE: "purchase",
  REPORTS: "reports",
  VAT: "vat",
  PRODUCTS: "products",
  BANK: "bank",
  SETTINGS: "settings",
};

// Invoice status
export const INVOICE_STATUS = {
  DRAFT: "draft",
  SENT: "sent",
  PAID: "paid",
  OVERDUE: "overdue",
  CANCELLED: "cancelled",
};

// Payment methods
export const PAYMENT_METHODS = {
  CASH: "cash",
  BANK_TRANSFER: "bank_transfer",
  CHEQUE: "cheque",
  CARD: "card",
  ONLINE: "online",
};

// Error messages
export const ERROR_MESSAGES = {
  UNAUTHORIZED: "Unauthorized access",
  FORBIDDEN: "Access forbidden",
  NOT_FOUND: "Resource not found",
  VALIDATION_ERROR: "Validation error",
  INTERNAL_ERROR: "Internal server error",
  INVALID_TOKEN: "Invalid token",
  TOKEN_EXPIRED: "Token expired",
  USER_NOT_FOUND: "User not found",
  INVALID_CREDENTIALS: "Invalid credentials",
  DUPLICATE_ENTRY: "Entry already exists",
  INSUFFICIENT_PERMISSIONS: "Insufficient permissions",
};

// Success messages
export const SUCCESS_MESSAGES = {
  CREATED: "Resource created successfully",
  UPDATED: "Resource updated successfully",
  DELETED: "Resource deleted successfully",
  LOGIN_SUCCESS: "Login successful",
  LOGOUT_SUCCESS: "Logout successful",
  PASSWORD_CHANGED: "Password changed successfully",
  PROFILE_UPDATED: "Profile updated successfully",
};
