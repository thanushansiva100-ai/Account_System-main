import React, { useState, useEffect } from "react";

import { useNavigate } from "react-router-dom";
import "./UserManagement.css";

export default function UserManagement() {
  const [user, setUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
    sidebarAccess: [], // <-- Always initialize as an array
  });
  const [users, setUsers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const navigate = useNavigate();

  // Get logged-in user and role
  const userStr = localStorage.getItem("user");
  const loggedInUser =
    userStr && userStr !== "undefined" ? JSON.parse(userStr) : {};
  const isAdmin = loggedInUser.role === "admin";

  useEffect(() => {
    fetch("http://localhost:5001/api/users")
      .then((res) => res.json())
      .then((data) => setUsers(data));
  }, []);

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  // const handlePermissionChange = (e) => {
  //   const value = e.target.value;
  //   setUser({
  //     ...user,
  //     permissions: user.permissions.includes(value)
  //       ? user.permissions.filter(p => p !== value)
  //       : [...user.permissions, value]
  //   });
  // };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (editingId) {
      // Update user
      await fetch(`http://localhost:5001/api/users/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      });
    } else {
      // Add user
      await fetch("http://localhost:5001/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      });
    }
    // Refresh user list
    fetch("http://localhost:5001/api/users")
      .then((res) => res.json())
      .then((data) => setUsers(data));
    setEditingId(null);
    setUser({ name: "", email: "", password: "", role: "", sidebarAccess: [] });
  };

  const handleDelete = async (id) => {
    await fetch(`http://localhost:5001/api/users/${id}`, { method: "DELETE" });
    setUsers(users.filter((u) => u._id !== id));
    if (editingId === id) {
      setEditingId(null);
      setUser({
        name: "",
        email: "",
        password: "",
        role: "",
        sidebarAccess: [],
      });
    }
  };

  const handleEdit = (u) => {
    setEditingId(u._id);
    setUser({
      name: u.name,
      email: u.email,
      password: "",
      role: u.role,
      sidebarAccess: Array.isArray(u.sidebarAccess) ? u.sidebarAccess : [],
    });
  };

  const handleSidebarAccessChange = (e) => {
    const value = e.target.value;
    setUser({
      ...user,
      sidebarAccess: user.sidebarAccess.includes(value)
        ? user.sidebarAccess.filter((item) => item !== value)
        : [...user.sidebarAccess, value],
    });
  };

  return (
    <div className="user-management-container">
      <div className="user-management-header">
        <h2 className="user-management-title">👥 User Management</h2>
        <div className="user-management-subtitle">
          Manage user accounts and permissions
        </div>
        <div className="user-management-navigation">
          <button
            className="user-management-nav-button"
            onClick={() => navigate("/settings")}
          >
             General Settings
          </button>
          <button
            className="user-management-nav-button-active"
            onClick={() => navigate("/settings/user-management")}
          >
             User Management
          </button>
          <button className="user-management-nav-button" onClick={() => navigate("/settings/privacy-policy")}> Notes & Terms</button>
        </div>
      </div>

      {/* User Form Section */}
      <div className="user-management-form-section">
        <div className="user-management-form-header">
          <h3 className="user-management-form-title">
            {editingId ? "✏️ Edit User" : "➕ Add New User"}
          </h3>
          <div className="user-management-form-subtitle">
            {editingId
              ? "Update user information and permissions"
              : "Create a new user account with specific permissions"}
          </div>
        </div>

        <form className="user-management-user-form" onSubmit={handleAddUser}>
          <div className="user-management-form-row">
            <div className="user-management-input-group">
              <label className="user-management-label">Full Name *</label>
              <input
                type="text"
                name="name"
                placeholder="Enter full name"
                value={user.name}
                onChange={handleChange}
                required
                disabled={!isAdmin}
                className="user-management-input"
              />
            </div>
            <div className="user-management-input-group">
              <label className="user-management-label">Email Address *</label>
              <input
                type="email"
                name="email"
                placeholder="Enter email address"
                value={user.email}
                onChange={handleChange}
                required
                disabled={!isAdmin}
                className="user-management-input"
              />
            </div>
            <div className="user-management-input-group">
              <label className="user-management-label">Password *</label>
              <input
                type="password"
                name="password"
                placeholder="Enter password"
                value={user.password}
                onChange={handleChange}
                required
                disabled={!isAdmin}
                className="user-management-input"
              />
            </div>
            <div className="user-management-input-group">
              <label className="user-management-label">User Role *</label>
              <select
                name="role"
                value={user.role}
                onChange={handleChange}
                required
                disabled={!isAdmin}
                className="user-management-select"
              >
                <option value="">Select Role</option>
                <option value="admin">👑 Admin</option>
                <option value="staff">👤 Staff</option>
                <option value="manager">👨‍💼 Manager</option>
              </select>
            </div>
          </div>

          <div className="user-management-permissions-section">
            <label className="user-management-permissions-label">
              🔐 Sidebar Access Permissions
            </label>
            <div className="user-management-checkbox-grid">
              <label className="user-management-checkbox-label">
                <input
                  type="checkbox"
                  value="dashboard"
                  checked={user.sidebarAccess?.includes("dashboard")}
                  onChange={handleSidebarAccessChange}
                  disabled={!isAdmin}
                  className="user-management-checkbox"
                />
                <span className="user-management-checkbox-text">
                  📊 Dashboard
                </span>
              </label>

              <label className="user-management-checkbox-label">
                <input
                  type="checkbox"
                  value="sales"
                  checked={user.sidebarAccess?.includes("sales")}
                  onChange={handleSidebarAccessChange}
                  disabled={!isAdmin}
                  className="user-management-checkbox"
                />
                <span className="user-management-checkbox-text">💰 Sales</span>
              </label>

              <label className="user-management-checkbox-label">
                <input
                  type="checkbox"
                  value="purchase"
                  checked={user.sidebarAccess?.includes("purchase")}
                  onChange={handleSidebarAccessChange}
                  disabled={!isAdmin}
                  className="user-management-checkbox"
                />
                <span className="user-management-checkbox-text">
                  🛒 Purchase
                </span>
              </label>

              <label className="user-management-checkbox-label">
                <input
                  type="checkbox"
                  value="reports"
                  checked={user.sidebarAccess?.includes("reports")}
                  onChange={handleSidebarAccessChange}
                  disabled={!isAdmin}
                  className="user-management-checkbox"
                />
                <span className="user-management-checkbox-text">
                  📈 Reports
                </span>
              </label>

              <label className="user-management-checkbox-label">
                <input
                  type="checkbox"
                  value="vat"
                  checked={user.sidebarAccess?.includes("vat")}
                  onChange={handleSidebarAccessChange}
                  disabled={!isAdmin}
                  className="user-management-checkbox"
                />
                <span className="user-management-checkbox-text">
                  🧾 VAT Management
                </span>
              </label>

              <label className="user-management-checkbox-label">
                <input
                  type="checkbox"
                  value="products"
                  checked={user.sidebarAccess?.includes("products")}
                  onChange={handleSidebarAccessChange}
                  disabled={!isAdmin}
                  className="user-management-checkbox"
                />
                <span className="user-management-checkbox-text">
                  📦 Products
                </span>
              </label>

              <label className="user-management-checkbox-label">
                <input
                  type="checkbox"
                  value="bank"
                  checked={user.sidebarAccess?.includes("bank")}
                  onChange={handleSidebarAccessChange}
                  disabled={!isAdmin}
                  className="user-management-checkbox"
                />
                <span className="user-management-checkbox-text">🏦 Bank</span>
              </label>

              <label className="user-management-checkbox-label">
                <input
                  type="checkbox"
                  value="settings"
                  checked={user.sidebarAccess?.includes("settings")}
                  onChange={handleSidebarAccessChange}
                  disabled={!isAdmin}
                  className="user-management-checkbox"
                />
                <span className="user-management-checkbox-text">
                  ⚙️ Settings
                </span>
              </label>
            </div>
          </div>

          <div className="user-management-form-actions">
            {!editingId && (
              <button
                type="submit"
                className="user-management-submit-button"
                disabled={!isAdmin}
              >
                ➕ Add User
              </button>
            )}
            {editingId && (
              <>
                <button
                  type="submit"
                  className="user-management-submit-button"
                  disabled={!isAdmin}
                >
                  🔄 Update User
                </button>
                <button
                  type="button"
                  className="user-management-cancel-button"
                  onClick={() => {
                    setEditingId(null);
                    setUser({
                      name: "",
                      email: "",
                      password: "",
                      role: "",
                      sidebarAccess: [],
                    });
                  }}
                  disabled={!isAdmin}
                >
                  ❌ Cancel
                </button>
              </>
            )}
          </div>
        </form>
      </div>

      {/* Users Table Section */}
      <div className="user-management-table-section">
        <div className="user-management-table-header">
          <h3 className="user-management-table-title">📋 User Accounts</h3>
          <div className="user-management-table-subtitle">
            Manage existing user accounts and permissions
          </div>
        </div>

        <div className="user-management-table-container">
          <table className="user-management-user-table">
            <thead>
              <tr className="user-management-table-header-row">
                <th className="user-management-table-header-cell">Name</th>
                <th className="user-management-table-header-cell">Email</th>
                <th className="user-management-table-header-cell">Password</th>
                <th className="user-management-table-header-cell">Role</th>
                <th className="user-management-table-header-cell">
                  Sidebar Access
                </th>
                <th className="user-management-table-header-cell">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users
                .filter((u) => u.email !== "admin@example.com")
                .map((u) => (
                  <tr key={u._id} className="user-management-table-row">
                    <td className="user-management-table-cell">
                      <div className="user-management-user-info">
                        <div className="user-management-user-avatar">👤</div>
                        <span className="user-management-user-name">
                          {u.name}
                        </span>
                      </div>
                    </td>
                    <td className="user-management-table-cell">
                      <span className="user-management-email-text">
                        {u.email}
                      </span>
                    </td>
                    <td className="user-management-table-cell">
                      <span className="user-management-password-text">
                        ••••••••
                      </span>
                    </td>
                    <td className="user-management-table-cell">
                      <span className="user-management-role-badge">
                        {u.role === "admin" && "👑"}
                        {u.role === "manager" && "👨‍💼"}
                        {u.role === "staff" && "👤"}
                        {u.role}
                      </span>
                    </td>
                    <td className="user-management-table-cell">
                      <div className="user-management-permissions-list">
                        {u.sidebarAccess && u.sidebarAccess.length > 0 ? (
                          u.sidebarAccess.map((access, index) => (
                            <span
                              key={index}
                              className="user-management-permission-tag"
                            >
                              {access}
                            </span>
                          ))
                        ) : (
                          <span className="user-management-no-permissions">
                            None
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="user-management-table-cell">
                      <div className="user-management-action-buttons">
                        <button
                          className="user-management-edit-button"
                          onClick={() => handleEdit(u)}
                          disabled={!isAdmin}
                          title={!isAdmin ? "Only admin can edit" : "Edit user"}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="user-management-delete-button"
                          onClick={() => handleDelete(u._id)}
                          disabled={!isAdmin}
                          title={
                            !isAdmin ? "Only admin can delete" : "Delete user"
                          }
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
