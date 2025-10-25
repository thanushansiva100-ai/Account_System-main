# Accounting System Backend

A comprehensive backend API for managing accounting operations including invoices, bills, customers, vendors, and financial reporting.

## Features

- 🔐 **Authentication & Authorization** - JWT-based auth with role-based access control
- 📊 **Financial Management** - Invoices, bills, payments, and VAT management
- 👥 **Customer & Vendor Management** - Complete CRM functionality
- 🏦 **Bank Management** - Multiple bank account support
- 📈 **Reporting** - Comprehensive financial reports and analytics
- 🛡️ **Security** - Rate limiting, input validation, and security headers
- 📝 **Logging** - Comprehensive request and error logging

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Helmet** - Security middleware
- **Morgan** - HTTP request logger
- **Joi** - Input validation

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

## Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd back_end
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory with the following variables:

   ```env
   MONGO_URI=mongodb://localhost:27017/accounting_system
   JWT_SECRET=your_super_secret_jwt_key_here
   PORT=5000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3000
   ```

4. **Start MongoDB**
   Make sure MongoDB is running on your system

5. **Run the application**

   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

## API Endpoints

### Authentication

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Users

- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Products

- `GET /api/products` - Get all products
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Customers

- `GET /api/customers` - Get all customers
- `POST /api/customers` - Create customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer

### Vendors

- `GET /api/vendors` - Get all vendors
- `POST /api/vendors` - Create vendor
- `PUT /api/vendors/:id` - Update vendor
- `DELETE /api/vendors/:id` - Delete vendor

### Invoices

- `GET /api/invoices` - Get all invoices
- `POST /api/invoices` - Create invoice
- `PUT /api/invoices/:id` - Update invoice
- `DELETE /api/invoices/:id` - Delete invoice

### Bills

- `GET /api/bills` - Get all bills
- `POST /api/bills` - Create bill
- `PUT /api/bills/:id` - Update bill
- `DELETE /api/bills/:id` - Delete bill

### Banks

- `GET /api/banks` - Get all banks
- `POST /api/banks` - Create bank
- `PUT /api/banks/:id` - Update bank
- `DELETE /api/banks/:id` - Delete bank

### VAT

- `GET /api/vat` - Get all VAT rates
- `POST /api/vat` - Create VAT rate
- `PUT /api/vat/:id` - Update VAT rate
- `DELETE /api/vat/:id` - Delete VAT rate

### Payments

- `GET /api/payments` - Get all payments
- `POST /api/payments` - Create payment
- `PUT /api/payments/:id` - Update payment
- `DELETE /api/payments/:id` - Delete payment

### Company

- `GET /api/company` - Get company info
- `PUT /api/company` - Update company info

## Security Features

- **Rate Limiting** - Prevents abuse with configurable limits
- **CORS** - Cross-origin resource sharing configuration
- **Helmet** - Security headers for protection
- **Input Validation** - Joi-based request validation
- **JWT Authentication** - Secure token-based authentication
- **Role-based Access Control** - Granular permission system

## Error Handling

The API provides comprehensive error handling with standardized error responses:

```json
{
  "success": false,
  "message": "Error description",
  "details": "Additional error details",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Logging

- **Request Logging** - All HTTP requests are logged
- **Error Logging** - Detailed error logging with stack traces
- **File Logging** - Production logs are saved to files
- **Console Logging** - Development-friendly console output

## Health Check

The API provides a health check endpoint at `/health` that returns:

```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.45,
  "environment": "development"
}
```

## Development

### Project Structure

```
back_end/
├── config/          # Database configuration
├── controllers/     # Route controllers
├── middleware/      # Custom middleware
├── models/          # Database models
├── routes/          # API routes
├── utils/           # Utility functions
├── index.js         # Main application file
└── package.json     # Dependencies
```

### Adding New Features

1. Create model in `models/`
2. Create controller in `controllers/`
3. Create routes in `routes/`
4. Add route to `index.js`
5. Add validation schemas in `middleware/validation.js`

## Production Deployment

1. Set `NODE_ENV=production`
2. Configure production MongoDB URI
3. Set secure JWT secret
4. Configure CORS for production domain
5. Set up reverse proxy (nginx)
6. Enable HTTPS
7. Set up monitoring and logging

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the ISC License.
