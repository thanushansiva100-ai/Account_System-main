// src/pages/purchases/bill/BillAdd.jsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  VendorsAPI,
  ProductsAPI,
  VATAPI,
  BillsAPI,
} from "../../../services/api";
import BillHeader from "./BillHeader";
import "./BillAdd.css";

export default function BillAdd() {
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const editingId = sp.get("id");

  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [vatRates, setVatRates] = useState([]);
  const [nextBillNo, setNextBillNo] = useState("");

  // Default issueDate to today if not editing
  const todayStr = useMemo(() => {
    const d = new Date();
    return d.toISOString().slice(0, 10);
  }, []);

  const [form, setForm] = useState({
    billNo: "Auto",
    vendor: "",
    issueDate: todayStr,
    dueDate: "",
    status: "unpaid",
    items: [],
    note: "",
  });
  // Fetch next bill number if adding
  useEffect(() => {
    if (!editingId) {
      (async () => {
        try {
          if (typeof BillsAPI.nextNumber === 'function') {
            const res = await BillsAPI.nextNumber();
            if (res && res.nextBillNo) setNextBillNo(res.nextBillNo);
            else setNextBillNo("");
          } else {
            setNextBillNo("");
          }
        } catch {
          setNextBillNo("");
        }
      })();
    }
  }, [editingId]);

  const [showVendorForm, setShowVendorForm] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [showVatForm, setShowVatForm] = useState(false);

  const [newVendor, setNewVendor] = useState({
    name: "",
    address: "",
    email: "",
    phone: "",
    city: "",
    country: "",
    postalCode: "",
    description: "",
  });
  const [newProduct, setNewProduct] = useState({
    name: "",
    category: "",
    description: "",
  });
  const [newVat, setNewVat] = useState({ description: "", percent: "" });

  // Load dropdowns
  useEffect(() => {
    (async () => {
      try {
        const [v, p, vat] = await Promise.all([
          VendorsAPI.list().catch(() => []),
          ProductsAPI.list({ type: "purchase" }).catch(() => []),
          VATAPI.rates().catch(() => []),
        ]);
        setVendors(v);
        setProducts(p);
        setVatRates(vat);
      } catch (err) {
        console.error("Error loading dropdown data:", err);
      }
    })();
  }, []);

  // Load existing bill if editing
  useEffect(() => {
    if (!editingId) return;
    (async () => {
      try {
        const data = await BillsAPI.get(editingId);
        if (!data) return;
        setForm({
          billNo: data.billNo,
          vendor: data.vendor?._id || data.vendor || "",
          issueDate: (data.issueDate || "").slice(0, 10),
          dueDate: (data.dueDate || "").slice(0, 10),
          status: data.status || "unpaid",
          items: (data.items || []).map((it) => ({
            product: it.product?._id || it.product || "",
            name: it.name || "",
            qty: it.qty || 1,
            unitPrice: it.unitPrice,
            vatPercent: it.vatPercent || 0,
          })),
          note: data.note || "",
        });
      } catch (err) {
        console.error("Failed to load bill:", err);
      }
    })();
  }, [editingId]);

  // Add new item
  const addItem = () => {
    setForm((f) => ({
      ...f,
      items: [
        ...f.items,
        { product: "", name: "", qty: 1, unitPrice: 0, vatPercent: 0 },
      ],
    }));
  };

  // Update item
  const updateItem = (idx, field, value) => {
    setForm((f) => {
      const items = [...f.items];
      items[idx] = { ...items[idx], [field]: value };
      if (field === "product") {
        const p = products.find((x) => x._id === value);
        if (p) items[idx].name = p.name;
      }
      return { ...f, items };
    });
  };

  // Remove item
  const removeItem = (idx) =>
    setForm((f) => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));

  // Totals
  const totals = useMemo(() => {
    let subTotal = 0,
      vatTotal = 0,
      grandTotal = 0;
    for (const it of form.items) {
      const line = Number(it.qty || 0) * Number(it.unitPrice || 0);
      const vat = line * (Number(it.vatPercent || 0) / 100);
      subTotal += line;
      vatTotal += vat;
      grandTotal += line + vat;
    }
    return { subTotal, vatTotal, grandTotal };
  }, [form.items]);

  // Submit
  const submit = async (e) => {
    e.preventDefault();
    if (!form.vendor) return alert("Select a vendor.");
    if (!form.items.length) return alert("Add at least one product.");
    for (const it of form.items) {
      if (!it.name || !it.qty)
        return alert("Each item must have name and qty.");
    }

    const payload = {
      vendor: form.vendor,
      issueDate: form.issueDate,
      dueDate: form.dueDate,
      status: form.status,
      items: form.items.map((it) => ({
        product: it.product || null,
        name: it.name,
        qty: Number(it.qty),
        unitPrice: Number(it.unitPrice),
        vatPercent: Number(it.vatPercent || 0),
      })),
      note: form.note,
      subTotal: totals.subTotal,
      vatTotal: totals.vatTotal,
      grandTotal: totals.grandTotal,
    };

    try {
      if (editingId) await BillsAPI.update(editingId, payload);
      else await BillsAPI.create(payload);
      navigate("/purchases/bill/manage");
    } catch (err) {
      console.error("Bill save failed:", err.response?.data || err.message);
      alert("Failed to save bill. Check console.");
    }
  };

  // Inline Add Handlers
  const addVendorInline = async () => {
    if (!newVendor.name) return alert("Vendor name required");
    try {
      const vendor = await VendorsAPI.create(newVendor);
      setVendors([...vendors, vendor]);
      setForm((f) => ({ ...f, vendor: vendor._id }));
      setNewVendor({
        name: "",
        address: "",
        email: "",
        phone: "",
        city: "",
        country: "",
        postalCode: "",
        description: "",
      });
      setShowVendorForm(false);
    } catch (err) {
      console.error("Failed to add vendor:", err.response?.data || err.message);
      alert("Failed to add vendor. Check console.");
    }
  };

  const addProductInline = async () => {
    if (!newProduct.name) return alert("Product name required");
    try {
      const payload = { ...newProduct, type: "purchase" };
      const product = await ProductsAPI.create(payload);
      setProducts([...products, product]);
      setNewProduct({ name: "", category: "", description: "" });
      setShowProductForm(false);
    } catch (err) {
      console.error(
        "Failed to add product:",
        err.response?.data || err.message
      );
      alert("Failed to add product. Check console.");
    }
  };

  const addVatInline = async () => {
    if (!newVat.description || newVat.percent === "")
      return alert("Enter description and percent");
    try {
      const saved = await VATAPI.addRate({
        description: newVat.description,
        percent: Number(newVat.percent),
      });
      setVatRates([...vatRates, saved]);
      setNewVat({ description: "", percent: "" });
      setShowVatForm(false);
    } catch (err) {
      console.error("Failed to add VAT:", err.response?.data || err.message);
      alert("Failed to add VAT. Check console.");
    }
  };

  return (
    <div className="bill-add-container">
      <div className="bill-add-header">
        <h2 className="bill-add-title">
          {editingId ? "Edit Bill" : "Add Bill"}
        </h2>
        <div className="bill-add-subtitle">
          {editingId ? "Update bill information" : "Create a new purchase bill"}
        </div>
      </div>

      <BillHeader />

      <form className="bill-add-form" onSubmit={submit}>
        {/* Bill Details Section */}
        <div className="bill-add-section">
          <h3 className="bill-add-section-title">Bill Details</h3>
          <div className="bill-add-grid">
            <div className="bill-add-field-group">
              <label className="bill-add-label">Bill Number</label>
              <input
                className="bill-add-input"
                value={editingId ? `BILL-${form.billNo}` : (nextBillNo ? `BILL-${nextBillNo}` : "Fetching...")}
                disabled
                style={{ fontWeight: 'bold', color: '#1e40af', background: '#f1f5f9' }}
                title={editingId ? 'This is the bill number for this bill.' : (nextBillNo ? 'This will be the next bill number.' : 'Fetching next bill number...')}
              />
              {!editingId && nextBillNo && (
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: 2 }}>
                  This will be the next bill number.
                </div>
              )}
            </div>
            <div className="bill-add-field-group">
              <label className="bill-add-label">Vendor *</label>
              <select
                className="bill-add-select"
                value={form.vendor}
                onChange={(e) => {
                  if (e.target.value === "__new") setShowVendorForm(true);
                  else setForm((f) => ({ ...f, vendor: e.target.value }));
                }}
              >
                <option value="">Select Vendor</option>
                {vendors.map((v) => (
                  <option key={v._id} value={v._id}>
                    {v.name}
                  </option>
                ))}
                <option value="__new">➕ Add New Vendor</option>
              </select>
            </div>
          </div>
        </div>

        {/* Vendor inline form */}
        {showVendorForm && (
          <div className="bill-add-modal">
            <div className="bill-add-modal-header">
              <h4 className="bill-add-modal-title">Add New Vendor</h4>
              <button
                type="button"
                onClick={() => setShowVendorForm(false)}
                className="bill-add-modal-close"
              >
                ✕
              </button>
            </div>
            <div className="bill-add-modal-body">
              <div className="bill-add-grid">
                <input
                  className="bill-add-input"
                  placeholder="Vendor Name *"
                  value={newVendor.name}
                  onChange={(e) =>
                    setNewVendor({ ...newVendor, name: e.target.value })
                  }
                />
                <input
                  className="bill-add-input"
                  placeholder="Address"
                  value={newVendor.address}
                  onChange={(e) =>
                    setNewVendor({ ...newVendor, address: e.target.value })
                  }
                />
                <input
                  className="bill-add-input"
                  placeholder="Email"
                  value={newVendor.email}
                  onChange={(e) =>
                    setNewVendor({ ...newVendor, email: e.target.value })
                  }
                />
                <input
                  className="bill-add-input"
                  placeholder="Phone"
                  value={newVendor.phone}
                  onChange={(e) =>
                    setNewVendor({ ...newVendor, phone: e.target.value })
                  }
                />
                <input
                  className="bill-add-input"
                  placeholder="City"
                  value={newVendor.city}
                  onChange={(e) =>
                    setNewVendor({ ...newVendor, city: e.target.value })
                  }
                />
                <input
                  className="bill-add-input"
                  placeholder="Country"
                  value={newVendor.country}
                  onChange={(e) =>
                    setNewVendor({ ...newVendor, country: e.target.value })
                  }
                />
                <input
                  className="bill-add-input"
                  placeholder="Postal Code"
                  value={newVendor.postalCode}
                  onChange={(e) =>
                    setNewVendor({ ...newVendor, postalCode: e.target.value })
                  }
                />
                <textarea
                  className="bill-add-textarea"
                  placeholder="Description"
                  value={newVendor.description}
                  onChange={(e) =>
                    setNewVendor({ ...newVendor, description: e.target.value })
                  }
                ></textarea>
              </div>
              <div className="bill-add-modal-actions">
                <button
                  type="button"
                  className="bill-add-modal-cancel"
                  onClick={() => setShowVendorForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="bill-add-modal-save"
                  onClick={addVendorInline}
                >
                  💾 Save Vendor
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dates Section */}
        <div className="bill-add-section">
          <h3 className="bill-add-section-title">Dates</h3>
          <div className="bill-add-grid">
            <div className="bill-add-field-group">
              <label className="bill-add-label">Issue Date</label>
              <input
                type="date"
                className="bill-add-input"
                value={form.issueDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, issueDate: e.target.value }))
                }
              />
            </div>
            <div className="bill-add-field-group">
              <label className="bill-add-label">Due Date</label>
              <input
                type="date"
                className="bill-add-input"
                value={form.dueDate}
                min={form.issueDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, dueDate: e.target.value }))
                }
              />
            </div>
          </div>
        </div>

        {/* Products Section */}
        <div className="bill-add-section">
          <div className="bill-add-section-header">
            <h3 className="bill-add-section-title">Products</h3>
            <button type="button" className="bill-add-button" onClick={addItem}>
              ➕ Add Product
            </button>
          </div>

          <div className="bill-add-table-container">
            <table className="bill-add-table">
              <thead>
                <tr className="bill-add-table-header-row">
                  <th className="bill-add-table-header-cell">Product</th>
                  <th className="bill-add-table-header-cell">Qty</th>
                  <th className="bill-add-table-header-cell">Unit Price</th>
                  <th className="bill-add-table-header-cell">VAT %</th>
                  <th className="bill-add-table-header-cell">Amount</th>
                  <th className="bill-add-table-header-cell">Action</th>
                </tr>
              </thead>
              <tbody>
  {form.items.length > 0 ? (
    form.items.map((it, idx) => (
      <tr key={idx} className="bill-add-table-row">
        <td className="bill-add-table-cell">
          <select
            className="bill-add-select"
            value={it.product || ""}
            onChange={(e) => {
              if (e.target.value === "__new") setShowProductForm(true);
              else updateItem(idx, "product", e.target.value);
            }}
          >
            <option value="">Select Product</option>
            {products.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
            <option value="__new">➕ Add New Product</option>
          </select>
        </td>
        <td className="bill-add-table-cell">
          <input
            type="number"
            min="1"
            className="bill-add-input"
            value={it.qty}
            onChange={(e) => updateItem(idx, "qty", e.target.value)}
          />
        </td>
        <td className="bill-add-table-cell">
          <input
            type="number"
            min="0"
            className="bill-add-input"
            value={it.unitPrice}
            onChange={(e) => updateItem(idx, "unitPrice", e.target.value)}
          />
        </td>
        <td className="bill-add-table-cell">
          <select
            className="bill-add-select"
            value={it.vatPercent}
            onChange={(e) => {
              if (e.target.value === "__new") setShowVatForm(true);
              else updateItem(idx, "vatPercent", e.target.value);
            }}
          >
            <option value={0}>No VAT</option>
            {vatRates.map((v) => (
              <option key={v._id} value={v.percent}>
                {v.description} ({v.percent}%)
              </option>
            ))}
            <option value="__new">➕ Add New VAT</option>
          </select>
        </td>
        <td className="bill-add-table-cell">
          <span className="bill-add-amount">
            Rs.{" "}
            {(
              (it.qty || 0) *
              (it.unitPrice || 0) *
              (1 + (it.vatPercent || 0) / 100)
            ).toFixed(2)}
          </span>
        </td>
        <td className="bill-add-table-cell">
          <button
            type="button"
            className="bill-add-delete-button"
            onClick={() => removeItem(idx)}
          >
            🗑️ Delete
          </button>
        </td>
      </tr>
    ))
  ) : (
    <tr>
      <td colSpan="6" className="invoice-add-empty-state">
        <div className="invoice-add-empty-content">
          <div className="invoice-add-empty-icon">📦</div>
          <div className="invoice-add-empty-text">No items added</div>
          <div className="invoice-add-empty-subtext">
            Click "Add Item" to get started
          </div>
        </div>
      </td>
    </tr>
  )}
</tbody>

            </table>
          </div>
        </div>

        {/* Product inline */}
        {showProductForm && (
          <div className="bill-add-modal">
            <div className="bill-add-modal-header">
              <h4 className="bill-add-modal-title">Add New Product</h4>
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                className="bill-add-modal-close-button"
              >
                ✕
              </button>
            </div>
            <div className="bill-add-modal-body">
              
                <input
                  className="bill-add-input"
                  placeholder="Product Name *"
                  value={newProduct.name}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, name: e.target.value })
                  }
                />
                <input
                  className="bill-add-input"
                  placeholder="Category"
                  value={newProduct.category}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, category: e.target.value })
                  }
                />
                <textarea
                  className="bill-add-textarea"
                  placeholder="Description"
                  value={newProduct.description}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      description: e.target.value,
                    })
                  }
                ></textarea>
              
              <div className="bill-add-modal-actions">
                <button
                  type="button"
                  className="bill-add-cancel-button"
                  onClick={() => setShowProductForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="bill-add-save-button"
                  onClick={addProductInline}
                >
                  💾 Save Product
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VAT inline */}
        {showVatForm && (
          <div className="bill-add-modal">
            <div className="bill-add-modal-header">
              <h4 className="bill-add-modal-title">Add New VAT Rate</h4>
              <button
                type="button"
                onClick={() => setShowVatForm(false)}
                className="bill-add-close-button"
              >
                ✕
              </button>
            </div>
            <div className="bill-add-modal-body">
              
                <input
                  className="bill-add-input"
                  placeholder="Description *"
                  value={newVat.description}
                  onChange={(e) =>
                    setNewVat({ ...newVat, description: e.target.value })
                  }
                />
                <input
                  type="number"
                  className="bill-add-input"
                  placeholder="Percent *"
                  value={newVat.percent}
                  onChange={(e) =>
                    setNewVat({ ...newVat, percent: e.target.value })
                  }
                />
              
              <div className="bill-add-modal-actions">
                <button
                  type="button"
                  className="bill-add-modal-cancel"
                  onClick={() => setShowVatForm(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="bill-add-save-button"
                  onClick={addVatInline}
                >
                  💾 Save VAT
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Summary Section */}
        {/* Totals */}
<div className="bill-add-totals-section">
  <h3 className="bill-add-section-title">Bill Summary</h3>
  <div className="bill-add-totals-table">
    <div className="bill-add-totals-row">
      <span className="bill-add-totals-label">Subtotal:</span>
      <span className="bill-add-totals-value">
        Rs. {totals.subTotal.toFixed(2)}
      </span>
    </div>
    <div className="bill-add-totals-row">
      <span className="bill-add-totals-label">VAT:</span>
      <span className="bill-add-totals-value">
        Rs. {totals.vatTotal.toFixed(2)}
      </span>
    </div>
    <div className="bill-add-totals-row-total">
      <span className="bill-add-totals-label-total">
        Grand Total:
      </span>
      <span className="bill-add-totals-value-total">
        Rs. {totals.grandTotal.toFixed(2)}
      </span>
    </div>
  </div>
</div>


         {/* Note Section */}
        <div className="bill-add-section">
          <h3 className="bill-add-section-title">Additional Information</h3>
          <div className="bill-add-field-group">
           
            <textarea
              className="bill-add-textarea"
              value={form.note}
              onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              placeholder="Add any additional notes or comments..."
            ></textarea>
          </div>
        </div>

        {/* Form Actions */}
        <div className="bill-add-form-actions">
  <button type="submit" className="bill-add-submit-button">
    {editingId ? "✏️ Update Bill" : "💾 Save Bill"}
  </button>
</div>

      </form>
    </div>
  );
}

