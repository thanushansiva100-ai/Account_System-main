import BillPayment from "../models/BillPayment.js";
import Bill from "../models/Bill.js";
import Counter from "../models/Counter.js";
import Bank from "../models/Bank.js";
import { VatTransaction } from "../models/VAT.js";

// Utility: Get next payment number
async function nextSeq(name) {
  const c = await Counter.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  return c.seq;
}

// Utility: Format payment number
function formatPaymentNo(no) {
  return `PAY${String(no).padStart(2, "0")}`;
}

// Utility: Recalculate bill totals
async function recalcBill(billId) {
  const bill = await Bill.findById(billId);
  if (!bill) return null;

  const payments = await BillPayment.find({ bill: billId });
  const paid = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const balance = Number(bill.grandTotal || 0) - paid;

  const today = new Date();
  let status = "unpaid";
  if (paid >= Number(bill.grandTotal || 0)) status = "paid";
  else if (bill.dueDate && today > new Date(bill.dueDate)) status = "overdue";

  bill.status = status;
  await bill.save();

  return { paid, balance, status };
}

// ✅ NEW: List all bill payments (for dashboard / reports)
export const listAll = async (req, res) => {
  try {
    const rows = await BillPayment.find()
      .sort({ createdAt: -1 })
      .populate("bill", "billNo vendor grandTotal")
      .populate("bank", "bankName accName accNumber branch")
      .lean();

    const payments = rows.map((p) => ({
      ...p,
      paymentNo: formatPaymentNo(p.paymentNo),
      bankSnapshot: p.bank
        ? {
            bankName: p.bank.bankName,
            accName: p.bank.accName,
            accNumber: p.bank.accNumber,
            branch: p.bank.branch,
          }
        : p.bankSnapshot || {},
    }));

    res.json(payments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error listing all bill payments" });
  }
};

// List payments for a specific bill
export const listByBill = async (req, res) => {
  try {
    const { billId } = req.params;

    const bill = await Bill.findById(billId).lean();
    if (!bill) return res.status(404).json({ message: "Bill not found" });

    const rows = await BillPayment.find({ bill: billId })
      .sort({ createdAt: -1 })
      .populate("bank", "bankName accName accNumber branch")
      .lean();

    const payments = rows.map((p) => ({
      ...p,
      paymentNo: formatPaymentNo(p.paymentNo),
      bankSnapshot: p.bank
        ? {
            bankName: p.bank.bankName,
            accName: p.bank.accName,
            accNumber: p.bank.accNumber,
            branch: p.bank.branch,
          }
        : p.bankSnapshot || {},
    }));

    res.json(payments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error listing bill payments" });
  }
};

// Create a new bill payment
export const create = async (req, res) => {
  try {
    const { bill, date, method, amount, note, bank } = req.body;

    const paymentNo = await nextSeq("billPayment");

    let bankSnapshot = {};
    if (method === "bank" && bank) {
      const b = await Bank.findById(bank).lean();
      if (b) {
        bankSnapshot = {
          bankName: b.bankName,
          accName: b.accName,
          accNumber: b.accNumber,
          branch: b.branch,
        };
      }
    }

    const newPayment = await BillPayment.create({
      paymentNo,
      bill,
      date,
      method,
      amount,
      note,
      bank: method === "bank" ? bank || null : null,
      bankSnapshot: method === "bank" ? bankSnapshot : undefined,
    });

    // ---- Calculate input VAT based on payment and bill ----
    let inputVat = 0;
    let outputVat = 0;
    if (amount > 0) {
      // Fetch bill to get grandTotal and vatTotal
      const billDoc = await Bill.findById(bill).lean();
      if (billDoc && billDoc.grandTotal && billDoc.vatTotal) {
        inputVat = (amount / billDoc.grandTotal) * billDoc.vatTotal;
      }
      // Fetch bill number for reference
      let referenceNo = "";
      if (billDoc && billDoc.billNo) {
        referenceNo = `BILL-${String(billDoc.billNo).padStart(2, "0")}`;
      }
      // Fetch vendor VAT ID
      let vatId = "";
      if (billDoc && billDoc.vendor) {
        const vendorDoc = await (typeof billDoc.vendor === 'object' && billDoc.vendor.vatId
          ? billDoc.vendor
          : (await import('../models/Vendor.js')).default.findById(billDoc.vendor).lean());
        vatId = vendorDoc?.vatId || "";
      }
      await VatTransaction.create({
        transactionId: newPayment._id.toString(),
        referenceNo,
        amount,
        inputVat,
        outputVat,
        date: date || new Date(),
        vatId,
      });
    }

    const totals = await recalcBill(bill);

    res.json({
      payment: { ...newPayment.toObject(), paymentNo: formatPaymentNo(paymentNo) },
      ...totals,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error creating bill payment" });
  }
};

// Update a bill payment
export const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { date, method, amount, note, bank } = req.body;

    let bankSnapshot = {};
    if (method === "bank" && bank) {
      const b = await Bank.findById(bank).lean();
      if (b) {
        bankSnapshot = {
          bankName: b.bankName,
          accName: b.accName,
          accNumber: b.accNumber,
          branch: b.branch,
        };
      }
    }

    const row = await BillPayment.findByIdAndUpdate(
      id,
      {
        date,
        method,
        amount,
        note,
        bank: method === "bank" ? bank || null : null,
        bankSnapshot: method === "bank" ? bankSnapshot : undefined,
      },
      { new: true }
    );

    if (!row) return res.status(404).json({ message: "Payment not found" });

    // ---- Update input VAT transaction ----
    let inputVat = 0;
    let outputVat = 0;
    if (amount > 0) {
      // Fetch bill to get grandTotal and vatTotal
      const billDoc = await Bill.findById(row.bill).lean();
      if (billDoc && billDoc.grandTotal && billDoc.vatTotal) {
        inputVat = (amount / billDoc.grandTotal) * billDoc.vatTotal;
      }
    }
    // Fetch bill number for reference
    // Always fetch billDoc for referenceNo
    let referenceNo = "";
    let billDoc = null;
    if (row && row.bill) {
      billDoc = await Bill.findById(row.bill).lean();
      if (billDoc && billDoc.billNo) {
        referenceNo = `BILL-${String(billDoc.billNo).padStart(2, "0")}`;
      }
    }
    await VatTransaction.findOneAndUpdate(
      { transactionId: row._id.toString() },
      { amount, inputVat, outputVat, referenceNo, date: date || new Date() },
      { upsert: true }
    );

    const totals = await recalcBill(row.bill);

    res.json({
      payment: { ...row.toObject(), paymentNo: formatPaymentNo(row.paymentNo) },
      ...totals,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error updating bill payment" });
  }
};

// Delete a bill payment
export const remove = async (req, res) => {
  try {
    const { id } = req.params;
    const row = await BillPayment.findById(id);
    if (!row) return res.status(404).json({ message: "Payment not found" });

    await BillPayment.findByIdAndDelete(id);
    const totals = await recalcBill(row.bill);

    res.json({ ok: true, ...totals });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting bill payment" });
  }
};

// Printable bill payment
export const printable = async (req, res) => {
  try {
    const { id } = req.params;
    const p = await BillPayment.findById(id)
      .populate({ path: "bill", populate: { path: "vendor", select: "name address taxId phone email" } })
      .populate("bank")
      .lean();

    if (!p) return res.status(404).json({ message: "Payment not found" });

    res.json({ ...p, paymentNo: formatPaymentNo(p.paymentNo) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error generating printable bill payment" });
  }
};
