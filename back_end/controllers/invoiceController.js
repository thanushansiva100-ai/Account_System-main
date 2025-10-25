// Get next invoice number (for UI display)
export const getNextInvoiceNo = async (req, res) => {
  try {
    const lastInvoice = await Invoice.findOne().sort({ createdAt: -1 });
    let nextNumber = 1;
    if (lastInvoice && lastInvoice.invoiceNo) {
      const lastNum = parseInt(lastInvoice.invoiceNo.replace(/\D/g, ""), 10);
      nextNumber = lastNum + 1;
    }
    res.json({ nextInvoiceNo: String(nextNumber).padStart(4, "0") });
  } catch (err) {
    res.status(500).json({ message: "Error getting next invoice number", error: err.message });
  }
};
// Check if a product is used in any invoice items
export const isProductUsed = async (req, res) => {
  try {
    const { productId } = req.query;
    if (!productId) return res.status(400).json({ used: false, message: "Missing productId" });
    const used = await Invoice.exists({ "items.product": productId });
    res.json({ used: !!used });
  } catch (err) {
    console.error(err);
    res.status(500).json({ used: false, message: "Error checking product usage" });
  }
};
// controllers/invoiceController.js
import Invoice from "../models/Invoice.js";
import Payment from "../models/Payment.js";
import { VatTransaction } from "../models/VAT.js";

// Helper: calculate totals safely
function calcTotals(items = []) {
  let subTotal = 0,
    vatTotal = 0,
    grandTotal = 0;

  for (const it of items) {
    const qty = Number(it.qty) || 0;
    const unitPrice = Number(it.unitPrice) || 0;
    const vatPercent = Number(it.vatPercent) || 0;

    const line = qty * unitPrice;
    const vat = line * (vatPercent / 100);

    subTotal += line;
    vatTotal += vat;
    grandTotal += line + vat;
  }

  return { subTotal, vatTotal, grandTotal };
}

// List invoices
export const list = async (req, res) => {
  try {
    const { search = "", status = "", date = "", customer = "" } = req.query;
    const q = {};

    if (status) q.status = status;
    if (date) {
      const d = new Date(date);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      q.issueDate = { $gte: d, $lt: next };
    }
    if (customer) {
      q.customer = customer;
    }

    const rows = await Invoice.find(q)
      .populate("customer", "name email phone")
      .sort({ createdAt: -1 })
      .lean();

    const ids = rows.map((r) => r._id);
    const pays = await Payment.aggregate([
      { $match: { invoice: { $in: ids } } },
      { $group: { _id: "$invoice", paid: { $sum: "$amount" } } },
    ]);

    const paidMap = Object.fromEntries(pays.map((p) => [String(p._id), p.paid]));
    const today = new Date();

    const withDerived = rows.map((r) => {
      const paid = Number(paidMap[String(r._id)] || 0);
      const balance = Number(r.grandTotal || 0) - paid;
      let derived = r.status;

      if (paid >= Number(r.grandTotal || 0)) derived = "paid";
      else if (r.dueDate && today > new Date(r.dueDate)) derived = "overdue";
      else derived = "unpaid";

      return { ...r, paid, balance, status: derived };
    });

    const filtered = search
      ? withDerived.filter(
          (r) =>
            `INV-${r.invoiceNo}`.toLowerCase().includes(search.toLowerCase()) ||
            (r.customer?.name || "").toLowerCase().includes(search.toLowerCase())
        )
      : withDerived;

    res.json(filtered);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error listing invoices", error: err.message });
  }
};

// Get single invoice
export const get = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate("customer", "name email phone")
      .lean();

    if (!invoice) return res.status(404).json({ message: "Invoice not found" });

    // Fetch payment history for this invoice
    const payments = await Payment.find({ invoice: invoice._id })
      .sort({ date: 1 })
      .lean();
    invoice.payments = payments;

    res.json(invoice);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching invoice", error: err.message });
  }
};

// Create invoice
export const create = async (req, res) => {
  try {
    const { customer, issueDate, dueDate, status = "unpaid", items = [], note = "" } = req.body;

    const cleanItems = items.map((it) => ({
      product: it.product || null,
      name: it.name || "",
      qty: Number(it.qty) || 0,
      unitPrice: Number(it.unitPrice) || 0,
      vatPercent: Number(it.vatPercent) || 0,
    }));

    const { subTotal, vatTotal, grandTotal } = calcTotals(cleanItems);

    const invoice = new Invoice({
      customer,
      issueDate,
      dueDate,
      status,
      items: cleanItems,
      subTotal,
      vatTotal,
      grandTotal,
      note,
    });

    await invoice.save();

    // Create Output VAT transaction
    // Output VAT transaction is now created only on payment, not invoice creation

    res.json(invoice);
  } catch (err) {
    console.error("Invoice creation error:", err);
    res.status(500).json({ message: "Error creating invoice", error: err.message });
  }
};

// Update invoice
export const update = async (req, res) => {
  try {
    const { id } = req.params;
    const invoice = await Invoice.findById(id);
    if (!invoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    // Allow updating deleted flag as well
    const { customer, issueDate, dueDate, status, items = [], note = "", deleted } = req.body;

    const updateObj = { customer, issueDate, dueDate, note };

    if (typeof deleted !== 'undefined') {
      updateObj.deleted = deleted;
      if (deleted === false) { // Restoring
        const payments = await Payment.find({ invoice: id });
        const paid = payments.reduce((s, p) => s + Number(p.amount || 0), 0);
        const grandTotal = invoice.grandTotal || 0;

        if (paid >= grandTotal) {
          updateObj.status = "paid";
        } else if (invoice.dueDate && new Date(invoice.dueDate) < new Date()) {
          updateObj.status = "overdue";
        } else {
          updateObj.status = "unpaid";
        }
      }
    } else if (status) {
      updateObj.status = status;
    }

    if (items && Array.isArray(items) && items.length > 0) {
      const cleanItems = items.map((it) => ({
        product: it.product || null,
        name: it.name || "",
        qty: Number(it.qty) || 0,
        unitPrice: Number(it.unitPrice) || 0,
        vatPercent: Number(it.vatPercent) || 0,
      }));
      const { subTotal, vatTotal, grandTotal } = calcTotals(cleanItems);
      updateObj.items = cleanItems;
      updateObj.subTotal = subTotal;
      updateObj.vatTotal = vatTotal;
      updateObj.grandTotal = grandTotal;
    }

    const updatedInvoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      updateObj,
      { new: true }
    );

    // Update or create Output VAT transaction (only if not soft deleted)
  // Output VAT transaction is now created only on payment, not invoice update

    res.json(updatedInvoice);
  } catch (err) {
    console.error("Invoice update error:", err);
    res.status(500).json({ message: "Error updating invoice", error: err.message });
  }
};

// Delete invoice
export const remove = async (req, res) => {
  try {
  // Hard delete: permanently remove invoice
  await Invoice.findByIdAndDelete(req.params.id);
  // Delete VAT transaction for this invoice
    await VatTransaction.deleteMany({ transactionId: req.params.id });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting invoice", error: err.message });
  }
};
