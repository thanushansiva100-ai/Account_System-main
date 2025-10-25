import { useEffect, useState, useCallback } from "react";
import { ProductsAPI } from "../../services/api";
import { BillsAPI } from "../../services/api";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";
import "./ProductTable.css";

export default function ProductTable({ type, onEdit }) {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");

  // Load products with useCallback to fix ESLint warning
  const load = useCallback(async () => {
    try {
      const data = await ProductsAPI.list({ type, search: q });
      setRows(data);
    } catch (err) {
      console.error("Failed to load products:", err);
    }
  }, [type, q]);

  // Initial fetch and when type or search query changes
  useEffect(() => {
    load();
  }, [load]);
  return (
    <div className="product-table-container">
      <div className="product-table-toolbar">
        <div className="product-table-search-group">
          <input
            className="product-table-search-input"
            placeholder="Search products by name or ID..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
          />
          <button className="product-table-search-button" onClick={load}>
            🔍 Search
          </button>
        </div>
        <div className="product-table-results-info">
          {rows.length} product{rows.length !== 1 ? "s" : ""} found
        </div>
      </div>

      <div className="product-table-card">
        <table className="product-table-table">
          <thead>
            <tr className="product-table-header-row">
              <th className="product-table-header-cell">Product ID</th>
              <th className="product-table-header-cell">Name</th>
              <th className="product-table-header-cell">Category</th>
              <th className="product-table-header-cell">Description</th>
              <th className="product-table-header-cell">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r._id} className="product-table-row">
                <td className="product-table-cell">
                  <span className="product-table-product-id">
                    #{r.productId}
                  </span>
                </td>
                <td className="product-table-cell">
                  <div className="product-table-product-name">{r.name}</div>
                </td>
                <td className="product-table-cell">
                  <span className="product-table-category-badge">
                    {r.category || "Uncategorized"}
                  </span>
                </td>
                <td className="product-table-cell">
                  <div className="product-table-description">
                    {r.description ? (
                      r.description.length > 50 ? (
                        `${r.description.substring(0, 50)}...`
                      ) : (
                        r.description
                      )
                    ) : (
                      <span className="product-table-no-description">
                        No description
                      </span>
                    )}
                  </div>
                </td>
                <td className="product-table-cell">
                  <div className="product-table-action-buttons">
                    <button
                      className="product-table-edit-button"
                      onClick={() => onEdit(r)}
                    >
                       Edit
                    </button>
                    <button
                      className="product-table-delete-button"
                      onClick={async () => {
                        try {
                          let used = false;
                          if (type === "sales") {
                            const check = await ProductsAPI.isUsedInInvoice(r._id);
                            used = check.used;
                          } else if (type === "purchase") {
                            const check = await ProductsAPI.isUsedInBill(r._id);
                            used = check.used;
                          }
                          if (used) {
                            Swal.fire({
                              icon: 'warning',
                              title: 'Cannot delete',
                              text: type === "sales"
                                ? 'This product is used in one or more invoices.'
                                : 'This product is used in one or more bills.',
                              confirmButtonText: 'OK',
                              allowOutsideClick: true,
                              allowEscapeKey: true,
                              position: 'center',
                            });
                            return;
                          }
                          // Show confirmation before deleting unused product
                          const result = await Swal.fire({
                            icon: 'question',
                            title: 'Are you sure?',
                            text: 'Are you sure you want to delete this product?',
                            showCancelButton: true,
                            confirmButtonText: 'Yes, delete it!',
                            cancelButtonText: 'Cancel',
                            allowOutsideClick: true,
                            allowEscapeKey: true,
                            position: 'center',
                          });
                          if (!result.isConfirmed) return;
                          await ProductsAPI.remove(r._id);
                          load();
                        } catch (err) {
                          Swal.fire({
                            icon: 'error',
                            title: 'Error',
                            text: 'Error checking or deleting product. See console.',
                            confirmButtonText: 'OK',
                            allowOutsideClick: true,
                            allowEscapeKey: true,
                            position: 'center',
                          });
                          console.error(err);
                        }
                      }}
                    >
                       Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr className="product-table-empty-row">
                <td colSpan="5" className="product-table-empty-cell">
                  <div className="product-table-empty-state">
                    <div className="product-table-empty-icon">📦</div>
                    <div className="product-table-empty-title">
                      No products found
                    </div>
                    <div className="product-table-empty-subtitle">
                      {q
                        ? "Try adjusting your search terms"
                        : "No products available"}
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
