
import { useEffect, useState, useCallback } from "react";
import { VendorsAPI, BillsAPI } from "../../services/api";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import "./VendorsPage.css";


export default function VendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const load = useCallback(async () => {
    const data = await VendorsAPI.list({ search });
    setVendors(data);
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id) => {
    // Check if vendor has bills
    const bills = await BillsAPI.list({ vendor: id });
    if (bills && bills.length > 0) {
      Swal.fire({
        icon: "warning",
        title: "Cannot delete vendor",
        text: "This vendor has bills. Delete their bills first.",
        confirmButtonText: "OK"
      });
      return;
    }
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!"
    });
    if (!result.isConfirmed) return;
    await VendorsAPI.remove(id);
    Swal.fire({
      icon: "success",
      title: "Deleted!",
      text: "Vendor has been deleted.",
      timer: 1200,
      showConfirmButton: false
    });
    load();
  };

  return (
    <div className="vendors-page-container">
      <div className="vendors-page-header">
        <h2 className="vendors-page-main-title">Vendors</h2>
        <div className="vendors-page-main-subtitle">
          Manage your vendor relationships
        </div>
      </div>

      {/* Unified toolbar row for segmented control and filters, like BillManage */}
      <div className="bill-manage-toolbar" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 24, width: '100%', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
          <div className="bill-manage-segmented-control" style={{ display: 'flex', gap: 0, background: 'rgba(255,255,255,0.9)', borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.1), 0 2px 4px rgba(0,0,0,0.06)', border: '1px solid rgba(255,255,255,0.2)' }}>
            <button className="bill-manage-active-tab" style={{ padding: '12px 24px', background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)', color: '#fff', border: 'none', borderRadius: 12, fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>📋 Manage Vendors</button>
            <button
              className="bill-manage-inactive-tab"
              style={{ padding: '12px 24px', background: 'transparent', color: '#64748b', border: 'none', borderRadius: 12, fontWeight: 600, fontSize: 14, cursor: 'pointer' }}
              onClick={() => navigate("/purchases/vendors/add")}
            >
              ➕ Add Vendor
            </button>
          </div>
          <div className="bill-manage-search-container" style={{ display: 'flex', gap: 12, background: 'rgba(255,255,255,0.9)', borderRadius: 16, padding: 8, boxShadow: '0 4px 12px rgba(0,0,0,0.1), 0 2px 4px rgba(0,0,0,0.06)', border: '1px solid rgba(255,255,255,0.2)', flexWrap: 'wrap', minWidth: 220, maxWidth: 400, alignItems: 'center' }}>
            <input
              className="vendors-page-search-input"
              placeholder="Search by name or vendor ID"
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

      {/* Table card like BillManage */}
      <div className="vendors-page-table-card">
        <div className="vendors-page-table-header">
          <h3 className="vendors-page-table-title">Vendor Directory</h3>
          <div className="vendors-page-table-subtitle">
            {vendors.length} vendor{vendors.length !== 1 ? "s" : ""} found
          </div>
        </div>
        <div className="vendors-page-table-container">
          <table className="vendors-page-table">
            <thead>
              <tr className="vendors-page-table-header-row">
                <th className="vendors-page-th">Vendor ID</th>
                <th className="vendors-page-th">Name</th>
                <th className="vendors-page-th">VAT ID</th>
                <th className="vendors-page-th">Email</th>
                <th className="vendors-page-th">Phone</th>
                <th className="vendors-page-th">City</th>
                <th className="vendors-page-th">Country</th>
                <th className="vendors-page-th">Description</th>
                <th className="vendors-page-th">Actions</th>
              </tr>
            </thead>
            <tbody>
              {vendors.length ? (
                vendors.map((v) => (
                  <tr key={v._id} className="vendors-page-table-row">
                    <td className="vendors-page-td">
                      <span className="vendors-page-vendor-id">
                        #{v.vendorId}
                      </span>
                    </td>
                    <td className="vendors-page-td">
                      <div className="vendors-page-vendor-name">{v.name}</div>
                    </td>
                    <td className="vendors-page-td">
                      {v.vatId || <span className="emptyField">—</span>}
                    </td>
                    <td className="vendors-page-td">
                      {v.email || <span className="emptyField">—</span>}
                    </td>
                    <td className="vendors-page-td">
                      {v.phone || <span className="emptyField">—</span>}
                    </td>
                    <td className="vendors-page-td">
                      {v.city || <span className="emptyField">—</span>}
                    </td>
                    <td className="vendors-page-td">
                      {v.country || <span className="emptyField">—</span>}
                    </td>
                    <td className="vendors-page-td">
                      <div className="vendors-page-description">
                        {v.description ? (
                          v.description.length > 50 ? (
                            `${v.description.substring(0, 50)}...`
                          ) : (
                            v.description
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
                            navigate(`/purchases/vendors/view/${v._id}`)
                          }
                        >
                          👁️ View
                        </button>
                        <button
                          className="vendors-page-edit-button"
                          onClick={() =>
                            navigate(`/purchases/vendors/edit/${v._id}`)
                          }
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="vendors-page-delete-button"
                          onClick={() => handleDelete(v._id)}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="vendors-page-table-row">
                  <td colSpan="8" className="vendors-page-empty-cell">
                    <div className="vendors-page-empty-state">
                      <div className="vendors-page-empty-icon">🏢</div>
                      <div className="vendors-page-empty-title">
                        No vendors found
                      </div>
                      <div className="vendors-page-empty-subtitle">
                        Add your first vendor to get started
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
