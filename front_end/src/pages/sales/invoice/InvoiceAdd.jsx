// src/pages/sales/invoice/InvoiceAdd.jsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  CustomersAPI,
  ProductsAPI,
  VATAPI,
  InvoicesAPI,
  PrivacyPolicyAPI,
} from "../../../services/api";
import InvoiceHeader from "./InvoiceHeader";
import "./InvoiceAdd.css";

export default function InvoiceAdd() {
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const editingId = sp.get("id");

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [vatRates, setVatRates] = useState([]);

  // Default issueDate to today if not editing
  const todayStr = useMemo(() => {
    const d = new Date();
    return d.toISOString().slice(0, 10);
  }, []);


  const [form, setForm] = useState({
    invoiceNo: "",
    customer: "",
    issueDate: todayStr,
    dueDate: "",
    status: "unpaid",
    items: [],
    note: "",
  });
  const [nextInvoiceNo, setNextInvoiceNo] = useState("");

  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [showVatForm, setShowVatForm] = useState(false);

  const [newCustomer, setNewCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    description: "",
  });
  const [newProduct, setNewProduct] = useState({
    name: "",
    category: "",
    description: "",
  });
  const [newVat, setNewVat] = useState({ description: "", percent: "" });

    const [policyText, setPolicyText] = useState("");
  useEffect(() => {
    (async () => {
      try {
        const data = await PrivacyPolicyAPI.get();
        if (data && data.text) setPolicyText(data.text);
      } catch (err) {
        setPolicyText("");
      }
    })();
  }, []);

  // Load dropdown data
  useEffect(() => {
    (async () => {
      const [c, p, v] = await Promise.all([
        CustomersAPI.list(),
        ProductsAPI.list({ type: "sales" }),
        VATAPI.rates(),
      ]);
      setCustomers(c || []);
      setProducts(p || []);
      setVatRates(v || []);
    })();
  }, []);


  // Load invoice if editing, or fetch next invoice number if adding
  useEffect(() => {
    if (editingId) {
      (async () => {
        const data = await InvoicesAPI.get(editingId);
        if (data) {
          setForm({
            invoiceNo: data.invoiceNo,
            customer: data.customer?._id || data.customer,
            issueDate: (data.issueDate || "").slice(0, 10),
            dueDate: (data.dueDate || "").slice(0, 10),
            status: data.status || "unpaid",
            items: (data.items || []).map((it) => ({
              product: it.product?._id || it.product,
              name: it.name,
              qty: it.qty,
              unitPrice: it.unitPrice,
              vatPercent: it.vatPercent || 0,
            })),
            note: data.note || "",
          });
        }
      })();
    } else {
      // Fetch next invoice number from backend
      (async () => {
        try {
          if (typeof InvoicesAPI.nextNumber === 'function') {
            const res = await InvoicesAPI.nextNumber();
            if (res && res.nextInvoiceNo) setNextInvoiceNo(res.nextInvoiceNo);
            else setNextInvoiceNo("");
          } else {
            setNextInvoiceNo("");
          }
        } catch {
          setNextInvoiceNo("");
        }
      })();
    }
  }, [editingId]);

  const addItem = () =>
    setForm((f) => ({
      ...f,
      items: [
        ...f.items,
        { product: "", name: "", qty: 1, unitPrice: 0, vatPercent: 0 },
      ],
    }));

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

  const removeItem = (idx) =>
    setForm((f) => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));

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

  const submit = async (e) => {
    e.preventDefault();
    if (!form.customer) return alert("Select a customer.");
    if (!form.items.length) return alert("Add at least one product.");
    for (const it of form.items) {
      if (!it.name || !it.qty)
        return alert("Each item must have name and qty.");
    }

    // Prepare payload
    const payload = {
      customer: form.customer,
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
      if (editingId) await InvoicesAPI.update(editingId, payload);
      else await InvoicesAPI.create(payload); // backend generates invoiceNo automatically
      navigate("/sales/invoice/manage");
    } catch (err) {
      console.error("Invoice save failed:", err.response?.data || err.message);
      alert("Failed to save invoice. Check console for details.");
    }
  };

  // Inline Add Handlers
  const addCustomerInline = async () => {
    if (!newCustomer.name) return alert("Customer name required");
    const customer = await CustomersAPI.create(newCustomer);
    setCustomers([...customers, customer]);
    setForm((f) => ({ ...f, customer: customer._id }));
    setNewCustomer({
      name: "",
      email: "",
      phone: "",
      location: "",
      description: "",
    });
    setShowCustomerForm(false);
  };

  const addProductInline = async () => {
    if (!newProduct.name) return alert("Product name required");
    const payload = { ...newProduct, type: "sales" };
    const product = await ProductsAPI.create(payload);
    setProducts([...products, product]);
    setNewProduct({ name: "", category: "", description: "" });
    setShowProductForm(false);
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
    <div className="invoice-add-container">
      <div className="invoice-add-header">
        <h2 className="invoice-add-title">
          {editingId ? "Edit Invoice" : "Add Invoice"}
        </h2>
        <div className="invoice-add-subtitle">
          {editingId ? "Update the details of your invoice" : "Create a new sales invoice"}
        </div>
        <InvoiceHeader />
      </div>

      <form className="invoice-add-form" onSubmit={submit}>
        {/* Customer selection */}
        <div className="invoice-add-section">
          <h3 className="invoice-add-section-title">Invoice Details</h3>
          <div className="invoice-add-grid">
            <div className="invoice-add-field-group">
              <label className="invoice-add-label">Invoice No</label>
              <input
                className="invoice-add-input"
                value={editingId ? `INV-${form.invoiceNo}` : (nextInvoiceNo ? `INV-${nextInvoiceNo}` : "Fetching...")}
                disabled
                style={{ fontWeight: 'bold', color: '#1e40af', background: '#f1f5f9' }}
                title={editingId ? 'This is the invoice number for this invoice.' : (nextInvoiceNo ? 'This will be the next invoice number.' : 'Fetching next invoice number...')}
              />
              {!editingId && nextInvoiceNo && (
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: 2 }}>
                  This will be the next invoice number.
                </div>
              )}
            </div>
            <div className="invoice-add-field-group">
              <label className="invoice-add-label">Customer</label>
              <select
                className="invoice-add-select"
                value={form.customer}
                onChange={(e) => {
                  if (e.target.value === "__new") setShowCustomerForm(true);
                  else setForm((f) => ({ ...f, customer: e.target.value }));
                }}
                required
              >
                <option value="">Select customer</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
                <option value="__new">➕ Add New Customer</option>
              </select>
            </div>
          </div>

          {/* Inline Customer form */}
          {showCustomerForm && (
            <div className="invoice-add-modal">
              <div className="invoice-add-modal-header">
                <h4 className="invoice-add-modal-title">Add New Customer</h4>
                <button
                  type="button"
                  className="invoice-add-close-button"
                  onClick={() => setShowCustomerForm(false)}
                >
                  ✕
                </button>
              </div>
              <div className="invoice-add-modal-body">
                <input
                  className="invoice-add-input"
                  placeholder="Name"
                  value={newCustomer.name}
                  onChange={(e) =>
                    setNewCustomer((f) => ({ ...f, name: e.target.value }))
                  }
                />
                <input
                  className="invoice-add-input"
                  placeholder="Email"
                  value={newCustomer.email}
                  onChange={(e) =>
                    setNewCustomer((f) => ({ ...f, email: e.target.value }))
                  }
                />
                <input
                  className="invoice-add-input"
                  placeholder="Phone"
                  value={newCustomer.phone}
                  onChange={(e) =>
                    setNewCustomer((f) => ({ ...f, phone: e.target.value }))
                  }
                />
                <input
                  className="invoice-add-input"
                  placeholder="Location"
                  value={newCustomer.location}
                  onChange={(e) =>
                    setNewCustomer((f) => ({ ...f, location: e.target.value }))
                  }
                />
                <input
                  className="invoice-add-input"
                  placeholder="Description"
                  value={newCustomer.description}
                  onChange={(e) =>
                    setNewCustomer((f) => ({
                      ...f,
                      description: e.target.value,
                    }))
                  }
                />
                <div className="invoice-add-modal-actions">
                  <button
                    type="button"
                    className="invoice-add-cancel-button"
                    onClick={() => setShowCustomerForm(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="invoice-add-save-button"
                    onClick={addCustomerInline}
                  >
                    💾 Save Customer
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Dates */}
        <div className="invoice-add-section">
          <div className="invoice-add-grid">
            <div className="invoice-add-field-group">
              <label className="invoice-add-label">Issue Date</label>
              <input
                type="date"
                className="invoice-add-input"
                value={form.issueDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, issueDate: e.target.value }))
                }
                required
              />
            </div>
            <div className="invoice-add-field-group">
              <label className="invoice-add-label">Due Date</label>
              <input
                type="date"
                className="invoice-add-input"
                value={form.dueDate}
                min={form.issueDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, dueDate: e.target.value }))
                }
                required
              />
            </div>
          </div>
        </div>

        {/* Products table */}
        <div className="invoice-add-section">
          <div className="invoice-add-section-header">
            <h3 className="invoice-add-section-title">Products</h3>
            <button
              type="button"
              className="invoice-add-add-button"
              onClick={addItem}
            >
              ➕ Add Item
            </button>
          </div>

          <div className="invoice-add-table-container">
            <table className="invoice-add-table">
              <thead>
                <tr className="invoice-add-table-header">
                  <th className="invoice-add-th">Product</th>
                  <th className="invoice-add-th">Qty</th>
                  <th className="invoice-add-th">Unit Price</th>
                  <th className="invoice-add-th">VAT %</th>
                  <th className="invoice-add-th">Amount</th>
                  <th className="invoice-add-th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {form.items.length ? (
                  form.items.map((it, i) => {
                    const line =
                      Number(it.qty || 0) * Number(it.unitPrice || 0);
                    const amount =
                      line + line * (Number(it.vatPercent || 0) / 100);
                    return (
                      <tr key={i} className="invoice-add-table-row">
                        <td className="invoice-add-td">
                          <select
                            className="invoice-add-select"
                            value={it.product}
                            onChange={(e) => {
                              if (e.target.value === "__new")
                                setShowProductForm(true);
                              else updateItem(i, "product", e.target.value);
                            }}
                          >
                            <option value="">Select product</option>
                            {products.map((p) => (
                              <option key={p._id} value={p._id}>
                                {p.name}
                              </option>
                            ))}
                            <option value="__new">➕ Add New Product</option>
                          </select>
                        </td>
                        <td className="invoice-add-td">
                          <input
                            type="number"
                            min="1"
                            className="invoice-add-number-input"
                            value={it.qty}
                            onChange={(e) =>
                              updateItem(i, "qty", e.target.value)
                            }
                          />
                        </td>
                        <td className="invoice-add-td">
                          <input
                            type="number"
                            step="0.01"
                            className="invoice-add-number-input"
                            value={it.unitPrice}
                            onChange={(e) =>
                              updateItem(i, "unitPrice", e.target.value)
                            }
                          />
                        </td>
                        <td className="invoice-add-td">
                          <select
                            className="invoice-add-select"
                            value={it.vatPercent}
                            onChange={(e) => {
                              if (e.target.value === "__new")
                                setShowVatForm(true);
                              else updateItem(i, "vatPercent", e.target.value);
                            }}
                          >
                            <option value={0}>No VAT</option>
                            {vatRates.map((v) => (
                              <option key={v._id} value={v.percent}>
                                {v.description} ({v.percent}%)
                              </option>
                            ))}
                            <option value="__new">➕ Add VAT Rate</option>
                          </select>
                        </td>
                        <td className="invoice-add-td">
                          <span className="invoice-add-amount">
                            Rs. {amount.toFixed(2)}
                          </span>
                        </td>
                        <td className="invoice-add-td">
                          <button
                            type="button"
                            className="invoice-add-delete-button"
                            onClick={() => removeItem(i)}
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="6" className="invoice-add-empty-state">
                      <div className="invoice-add-empty-content">
                        <div className="invoice-add-empty-icon">📦</div>
                        <div className="invoice-add-empty-text">
                          No items added
                        </div>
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

          {/* Inline Add Product form */}
          {showProductForm && (
            <div className="invoice-add-modal">
              <div className="invoice-add-modal-header">
                <h4 className="invoice-add-modal-title">Add New Product</h4>
                <button
                  type="button"
                  className="invoice-add-close-button"
                  onClick={() => setShowProductForm(false)}
                >
                  ✕
                </button>
              </div>
              <div className="invoice-add-modal-body">
                <input
                  className="invoice-add-input"
                  placeholder="Product Name"
                  value={newProduct.name}
                  onChange={(e) =>
                    setNewProduct((f) => ({ ...f, name: e.target.value }))
                  }
                />
                <input
                  className="invoice-add-input"
                  placeholder="Category"
                  value={newProduct.category}
                  onChange={(e) =>
                    setNewProduct((f) => ({ ...f, category: e.target.value }))
                  }
                />
                <input
                  className="invoice-add-input"
                  placeholder="Description"
                  value={newProduct.description}
                  onChange={(e) =>
                    setNewProduct((f) => ({
                      ...f,
                      description: e.target.value,
                    }))
                  }
                />
                <div className="invoice-add-modal-actions">
                  <button
                    type="button"
                    className="invoice-add-cancel-button"
                    onClick={() => setShowProductForm(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="invoice-add-save-button"
                    onClick={addProductInline}
                  >
                    💾 Save Product
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Inline Add VAT form */}
          {showVatForm && (
            <div className="invoice-add-modal">
              <div className="invoice-add-modal-header">
                <h4 className="invoice-add-modal-title">Add VAT Rate</h4>
                <button
                  type="button"
                  className="invoice-add-close-button"
                  onClick={() => setShowVatForm(false)}
                >
                  ✕
                </button>
              </div>
              <div className="invoice-add-modal-body">
                <input
                  className="invoice-add-input"
                  placeholder="Description"
                  value={newVat.description}
                  onChange={(e) =>
                    setNewVat((f) => ({ ...f, description: e.target.value }))
                  }
                />
                <input
                  type="number"
                  className="invoice-add-input"
                  placeholder="Percent"
                  value={newVat.percent}
                  onChange={(e) =>
                    setNewVat((f) => ({ ...f, percent: e.target.value }))
                  }
                />
                <div className="invoice-add-modal-actions">
                  <button
                    type="button"
                    className="invoice-add-cancel-button"
                    onClick={() => setShowVatForm(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="invoice-add-save-button"
                    onClick={addVatInline}
                  >
                    💾 Save VAT
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Totals */}
        <div className="invoice-add-totals-section">
          <h3 className="invoice-add-section-title">Invoice Summary</h3>
          <div className="invoice-add-totals-table">
            <div className="invoice-add-totals-row">
              <span className="invoice-add-totals-label">Subtotal:</span>
              <span className="invoice-add-totals-value">
                Rs. {totals.subTotal.toFixed(2)}
              </span>
            </div>
            <div className="invoice-add-totals-row">
              <span className="invoice-add-totals-label">VAT:</span>
              <span className="invoice-add-totals-value">
                Rs. {totals.vatTotal.toFixed(2)}
              </span>
            </div>
            <div className="invoice-add-totals-row-total">
              <span className="invoice-add-totals-label-total">
                Grand Total:
              </span>
              <span className="invoice-add-totals-value-total">
                Rs. {totals.grandTotal.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Privacy Policy Section */}
        <div className="invoice-add-section">
          <div className="invoice-add-field-group">
            <h3 className="invoice-add-section-title">Privacy Policy</h3>
            {policyText && (
              <div style={{ background: '#f9fafb', borderRadius: 6, padding: 12, color: '#374151', fontSize: '1rem', boxShadow: '0 1px 4px rgba(0,0,0,0.03)' }}>
                <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{policyText}</p>
              </div>
            )}
          </div>
        </div>

        <div className="invoice-add-form-actions">
          <button type="submit" className="invoice-add-submit-button">
            {editingId ? "✏️ Update Invoice" : "💾 Save Invoice"}
          </button>
        </div>
      </form>
      
    </div>
  );
}
