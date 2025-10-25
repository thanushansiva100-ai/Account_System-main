import { useEffect, useState, useCallback } from "react";
import { CustomersAPI, InvoicesAPI } from "../../services/api";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";


export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const load = useCallback(async () => {
    const data = await CustomersAPI.list({ search });
    setCustomers(data);
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id) => {
    // Check if customer has invoices
    const invoices = await InvoicesAPI.list({ customer: id });
    if (invoices && invoices.length > 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Cannot delete',
        text: 'This customer has invoices. Delete their invoices first.',
        confirmButtonText: 'OK',
        allowOutsideClick: true,
        allowEscapeKey: true,
        position: 'center',
      });
      return;
    }
    const result = await Swal.fire({
      icon: 'question',
      title: 'Are you sure?',
      text: 'Are you sure you want to delete this customer?',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      allowOutsideClick: true,
      allowEscapeKey: true,
      position: 'center',
    });
    if (!result.isConfirmed) return;
    try {
      await CustomersAPI.remove(id);
      load();
      Swal.fire({
        icon: 'success',
        title: 'Deleted!',
        text: 'Customer deleted successfully.',
        timer: 1800,
        showConfirmButton: false,
        position: 'center',
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to delete customer. See console.',
        confirmButtonText: 'OK',
        position: 'center',
      });
      console.error(err);
    }
  };


  return (
    <div className="vendors-page-container">
      <div className="vendors-page-header">
        <h2 className="vendors-page-main-title">Customers</h2>
        <div className="vendors-page-main-subtitle">
          Manage your customer relationships
        </div>
      </div>

      {/* Unified toolbar row for segmented control and filters, like VendorsPage */}
      <div className="bill-manage-toolbar" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 24, width: '100%', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
          <div className="bill-manage-segmented-control" style={{ display: 'flex', gap: 0, background: 'rgba(255,255,255,0.9)', borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.1), 0 2px 4px rgba(0,0,0,0.06)', border: '1px solid rgba(255,255,255,0.2)' }}>
            <button className="bill-manage-active-tab" style={{ padding: '12px 24px', background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)', color: '#fff', border: 'none', borderRadius: 12, fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>📋 Manage Customers</button>
            <button
              className="bill-manage-inactive-tab"
              style={{ padding: '12px 24px', background: 'transparent', color: '#64748b', border: 'none', borderRadius: 12, fontWeight: 600, fontSize: 14, cursor: 'pointer' }}
              onClick={() => navigate("/sales/customers/add")}
            >
              ➕ Add Customer
            </button>
          </div>
          <div className="bill-manage-search-container" style={{ display: 'flex', gap: 12, background: 'rgba(255,255,255,0.9)', borderRadius: 16, padding: 8, boxShadow: '0 4px 12px rgba(0,0,0,0.1), 0 2px 4px rgba(0,0,0,0.06)', border: '1px solid rgba(255,255,255,0.2)', flexWrap: 'wrap', minWidth: 220, maxWidth: 400, alignItems: 'center' }}>
            <input
              className="vendors-page-search-input"
              placeholder="Search by name or customer ID"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && load()}
              style={{ flex: 2, minWidth: 200, padding: '12px 16px', border: '2px solid #e2e8f0', borderRadius: 12, fontSize: 14, background: '#f8fafc', outline: 'none', fontFamily: 'inherit' }}
            />
            <button className="bill-manage-filter-button" style={{ padding: '12px 20px', background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)', color: '#fff', border: 'none', borderRadius: 12, fontWeight: 600, fontSize: 14, cursor: 'pointer', minWidth: 100 }} onClick={load}>
              🔍 Filter
            </button>
          </div>
        </div>
      </div>


      {/* Table card like VendorsPage */}
      <div className="vendors-page-table-card">
        <div className="vendors-page-table-header">
          <h3 className="vendors-page-table-title">Customer Directory</h3>
          <div className="vendors-page-table-subtitle">
            {customers.length} customer{customers.length !== 1 ? "s" : ""} found
          </div>
        </div>
        <div className="vendors-page-table-container">
          <table className="vendors-page-table">
            <thead>
              <tr className="vendors-page-table-header-row">
                <th className="vendors-page-th">Customer ID</th>
                <th className="vendors-page-th">Name</th>
                <th className="vendors-page-th">Email</th>
                <th className="vendors-page-th">Phone</th>
                <th className="vendors-page-th">Location</th>
                <th className="vendors-page-th">Description</th>
                <th className="vendors-page-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.length ? (
                customers.map((c) => (
                  <tr key={c._id} className="vendors-page-table-row">
                    <td className="vendors-page-td">
                      <span className="vendors-page-vendor-id">
                        #{c.customerId}
                      </span>
                    </td>
                    <td className="vendors-page-td">
                      <div className="vendors-page-vendor-name">{c.name}</div>
                    </td>
                    <td className="vendors-page-td">
                      {c.email || <span className="emptyField">—</span>}
                    </td>
                    <td className="vendors-page-td">
                      {c.phone || <span className="emptyField">—</span>}
                    </td>
                    <td className="vendors-page-td">
                      {c.location || <span className="emptyField">—</span>}
                    </td>
                    <td className="vendors-page-td">
                      <div className="vendors-page-description">
                        {c.description ? (
                          c.description.length > 50 ? (
                            `${c.description.substring(0, 50)}...`
                          ) : (
                            c.description
                          )
                        ) : (
                          <span className="emptyField">No description</span>
                        )}
                      </div>
                    </td>
                    <td className="vendors-page-td">
                      <div className="vendors-page-action-buttons">
                        <button
                          className="vendors-page-view-button"
                          onClick={() =>
                            navigate(`/sales/customers/view/${c._id}`)
                          }
                        >
                          👁️ View
                        </button>
                        <button
                          className="vendors-page-edit-button"
                          onClick={() =>
                            navigate(`/sales/customers/edit/${c._id}`)
                          }
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="vendors-page-delete-button"
                          onClick={() => handleDelete(c._id)}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="vendors-page-table-row">
                  <td colSpan="7" className="vendors-page-empty-cell">
                    <div className="vendors-page-empty-state">
                      <div className="vendors-page-empty-icon">👥</div>
                      <div className="vendors-page-empty-title">
                        No customers found
                      </div>
                      <div className="vendors-page-empty-subtitle">
                        Add your first customer to get started
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
