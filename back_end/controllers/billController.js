// Get next bill number (for UI display)
export const getNextBillNo = async (req, res) => {
  try {
    const lastBill = await Bill.findOne().sort({ createdAt: -1 });
    let nextNumber = 1;
    if (lastBill && lastBill.billNo) {
      const lastNum = parseInt(lastBill.billNo.replace(/\D/g, ""), 10);
      nextNumber = lastNum + 1;
    }
    res.json({ nextBillNo: String(nextNumber).padStart(4, "0") });
  } catch (err) {
    res.status(500).json({ message: "Error getting next bill number", error: err.message });
  }
};
// Check if a product is used in any bill (for purchase product deletion guard)
export const isProductUsed = async (req, res) => {
  try {
    const { productId } = req.query;
    if (!productId) return res.status(400).json({ used: false, message: "Missing productId" });
    // Find any bill where items.product == productId
    const found = await (await import("../models/Bill.js")).default.findOne({ "items.product": productId });
    res.json({ used: !!found });
  } catch (err) {
    res.status(500).json({ used: false, error: err.message });
  }
};
import Bill from "../models/Bill.js";
import BillPayment from "../models/BillPayment.js";
import { VatTransaction } from "../models/VAT.js"; // <-- import VAT model

// Helper to calculate totals
function calcTotals(items = []) {
  let subTotal = 0,
    vatTotal = 0,
    grandTotal = 0;
  for (const it of items) {
    const line = Number(it.qty || 0) * Number(it.unitPrice || 0);
    const vat = line * (Number(it.vatPercent || 0) / 100);
    subTotal += line;
    vatTotal += vat;
    grandTotal += line + vat;
  }
  return { subTotal, vatTotal, grandTotal };
}

// -------------------- Bills CRUD --------------------

// List all bills
export const list = async (req, res) => {
  try {
    const { search = "", status = "", date = "", vendor = "" } = req.query;
    const q = {};
    if (status) q.status = status;
    if (date) {
      const d = new Date(date);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      q.issueDate = { $gte: d, $lt: next };
    }
    if (vendor) {
      q.vendor = vendor;
    }

  const rows = await Bill.find(q).populate("vendor", "name email phone vatId").sort({ createdAt: -1 }).lean();

    const payments = await BillPayment.aggregate([
      { $match: { bill: { $in: rows.map(r => r._id) } } },
      { $group: { _id: "$bill", paid: { $sum: "$amount" } } },
    ]);
    const paidMap = Object.fromEntries(payments.map(p => [String(p._id), p.paid]));

    const today = new Date();
    const withDerived = rows.map(r => {
      const paid = Number(paidMap[String(r._id)] || 0);
      const balance = Number(r.grandTotal || 0) - paid;
      let derived = r.status;
      if (paid >= Number(r.grandTotal || 0)) derived = "paid";
      else if (r.dueDate && today > new Date(r.dueDate)) derived = "overdue";
      else derived = "unpaid";
      return { ...r, paid, balance, status: derived };
    });

    const filtered = search
      ? withDerived.filter(r =>
          `BILL-${r.billNo}`.toLowerCase().includes(search.toLowerCase()) ||
          (r.vendor?.name || "").toLowerCase().includes(search.toLowerCase())
        )
      : withDerived;

    res.json(filtered);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error listing bills", error: err.message });
  }
};

// Get single bill with paid & balance
export const get = async (req, res) => {
  try {
  const bill = await Bill.findById(req.params.id).populate("vendor", "name email phone vatId").lean();
    if (!bill) return res.status(404).json({ message: "Bill not found" });

    const payments = await BillPayment.find({ bill: bill._id }).lean();
    const paid = payments.reduce((s, p) => s + Number(p.amount || 0), 0);
    const balance = Number(bill.grandTotal || 0) - paid;

    res.json({ ...bill, paid, balance });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching bill", error: err.message });
  }
};

// Create bill
export const create = async (req, res) => {
  try {
    const { vendor, issueDate, dueDate, status = "unpaid", items = [], note = "" } = req.body;

    const cleanItems = items.map(it => ({
      product: it.product || null,
      name: it.name,
      qty: Number(it.qty),
      unitPrice: Number(it.unitPrice),
      vatPercent: Number(it.vatPercent || 0)
    }));
    const { subTotal, vatTotal, grandTotal } = calcTotals(cleanItems);

    const bill = new Bill({ vendor, issueDate, dueDate, status, items: cleanItems, subTotal, vatTotal, grandTotal, note });
    await bill.save();



    res.json(bill);
  } catch (err) {
    console.error("Bill creation error:", err);
    res.status(500).json({ message: "Error creating bill", error: err.message });
  }
};

// Update bill
export const update = async (req, res) => {
  try {
    const { vendor, issueDate, dueDate, status = "unpaid", items = [], note = "" } = req.body;

    const cleanItems = items.map(it => ({
      product: it.product || null,
      name: it.name,
      qty: Number(it.qty || 0),
      unitPrice: Number(it.unitPrice || 0),
      vatPercent: Number(it.vatPercent || 0)
    }));

    const { subTotal, vatTotal, grandTotal } = calcTotals(cleanItems);

    const bill = await Bill.findByIdAndUpdate(
      req.params.id,
      { vendor, issueDate, dueDate, status, items: cleanItems, subTotal, vatTotal, grandTotal, note },
      { new: true }
    );



    res.json(bill);
  } catch (err) {
    console.error("Bill update error:", err);
    res.status(500).json({ message: "Error updating bill", error: err.message });
  }
};

// Delete bill
export const remove = async (req, res) => {
  try {
    await Bill.findByIdAndDelete(req.params.id);
    // Delete VAT transaction
    await VatTransaction.deleteMany({ transactionId: req.params.id });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting bill", error: err.message });
  }
};
