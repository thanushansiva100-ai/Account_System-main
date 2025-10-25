import Payment from "../models/Payment.js";
import Invoice from "../models/Invoice.js";
import Counter from "../models/Counter.js";
import Bank from "../models/Bank.js";
import { VatTransaction } from "../models/VAT.js";

// ---- helpers ----
async function nextSeq(name) {
  const c = await Counter.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  return c.seq;
}

async function recalcInvoice(invoiceId) {
  const inv = await Invoice.findById(invoiceId);
  if (!inv) return null;

  const pays = await Payment.find({ invoice: invoiceId });
  const paid = pays.reduce((s, p) => s + Number(p.amount || 0), 0);
  const balance = Number(inv.grandTotal || 0) - paid;

  const today = new Date();
  let status = "unpaid";
  if (paid >= Number(inv.grandTotal || 0)) status = "paid";
  else if (inv.dueDate && today > new Date(inv.dueDate)) status = "overdue";

  inv.status = status;
  await inv.save();
  return { paid, balance, status };
}

// ---- NEW: list all payments ----
export const listAll = async (req, res) => {
  try {
    const { bank = "" } = req.query;
    const q = {};
    if (bank) {
      q.bank = bank;
    }
    const rows = await Payment.find(q)
      .sort({ createdAt: -1 })
      .populate("bank", "bankName accName accNumber branch")
      .lean();

    const payments = rows.map((p) => ({
      ...p,
      paymentNo: `PAY${String(p.paymentNo).padStart(2, "0")}`,
      bankSnapshot: p.bank
        ? {
            bankName: p.bank.bankName,
            accName: p.bank.accName,
            accNumber: p.bank.accNumber,
            branch: p.bank.branch,
          }
        : {},
    }));

    res.json(payments);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Error listing all payments" });
  }
};

// ---- CRUD ----
export const listByInvoice = async (req, res) => {
  try {
    const { invoiceId } = req.params;
    const rows = await Payment.find({ invoice: invoiceId })
      .sort({ createdAt: -1 })
      .populate("bank", "bankName accName accNumber branch")
      .lean();

    const inv = await Invoice.findById(invoiceId).lean();
    const paid = rows.reduce((s, r) => s + Number(r.amount || 0), 0);
    const balance = Number(inv?.grandTotal || 0) - paid;

    const payments = rows.map((p) => ({
      ...p,
      paymentNo: `PAY${String(p.paymentNo).padStart(2, "0")}`,
      bankSnapshot: p.bank
        ? {
            bankName: p.bank.bankName,
            accName: p.bank.accName,
            accNumber: p.bank.accNumber,
            branch: p.bank.branch,
          }
        : {},
    }));

    res.json({ payments, paid, balance, grandTotal: inv?.grandTotal ?? 0, invoice: inv });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Error listing payments" });
  }
};

export const create = async (req, res) => {
  try {
    const { invoice, date, method, amount, note, bank } = req.body;

    const paymentNo = await nextSeq("payment");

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

    const row = await Payment.create({
      paymentNo,
      invoice,
      date,
      method,
      amount,
      note,
      bank: method === "bank" ? bank || null : null,
      bankSnapshot: method === "bank" ? bankSnapshot || {} : undefined,
    });

    // ---- Calculate output VAT based on payment and invoice ----
    let outputVat = 0;
    let inputVat = 0;
    if (amount > 0) {
      // Fetch invoice to get grandTotal and vatTotal
      const inv = await Invoice.findById(invoice).lean();
      if (inv && inv.grandTotal && inv.vatTotal) {
        outputVat = (amount / inv.grandTotal) * inv.vatTotal;
      }
      // Fetch invoice number for reference
      let referenceNo = "";
      if (inv && inv.invoiceNo) {
        referenceNo = `INV-${String(inv.invoiceNo).padStart(2, "0")}`;
      }
      // Fetch company VAT ID
      let vatId = "";
      try {
        const Company = (await import('../models/Company.js')).default;
        const companyDoc = await Company.findOne();
        vatId = companyDoc?.vatId || "";
      } catch (e) { vatId = ""; }
      await VatTransaction.create({
        transactionId: row._id.toString(),
        referenceNo,
        amount,
        inputVat,
        outputVat,
        date: date || new Date(),
        vatId,
      });
    }

    const totals = await recalcInvoice(invoice);
    res.json({
      payment: {
        ...row.toObject(),
        paymentNo: `PAY${String(paymentNo).padStart(2, "0")}`,
      },
      ...totals,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Error creating payment" });
  }
};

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

    const row = await Payment.findByIdAndUpdate(
      id,
      {
        date,
        method,
        amount,
        note,
        bank: method === "bank" ? bank || null : null,
        bankSnapshot,
      },
      { new: true }
    );

    // ---- Update output VAT transaction ----
    let outputVat = 0;
    let inputVat = 0;
    if (amount > 0) {
      // Fetch invoice to get grandTotal and vatTotal
      const inv = await Invoice.findById(row.invoice).lean();
      if (inv && inv.grandTotal && inv.vatTotal) {
        outputVat = (amount / inv.grandTotal) * inv.vatTotal;
      }
      // inputVat = amount * 0.15; // Remove or adjust as needed
    }
    // Fetch invoice number for reference
    let referenceNo = "";
    if (inv && inv.invoiceNo) {
      referenceNo = `INV-${String(inv.invoiceNo).padStart(2, "0")}`;
    }
    // Fetch company VAT ID for output VAT
    let vatId = "";
    try {
      const Company = (await import('../models/Company.js')).default;
      const companyDoc = await Company.findOne();
      vatId = companyDoc?.vatId || "";
    } catch (e) { vatId = ""; }
    await VatTransaction.findOneAndUpdate(
      { transactionId: row._id.toString() },
      { amount, inputVat, outputVat, referenceNo, date: date || new Date(), vatId },
      { upsert: true }
    );

    const totals = await recalcInvoice(row.invoice);
    res.json({
      payment: {
        ...row.toObject(),
        paymentNo: `PAY${String(row.paymentNo).padStart(2, "0")}`,
      },
      ...totals,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Error updating payment" });
  }
};

export const remove = async (req, res) => {
  try {
    const { id } = req.params;
    const row = await Payment.findById(id);
    if (!row) return res.status(404).json({ message: "Not found" });

    await Payment.findByIdAndDelete(id);
    await VatTransaction.deleteMany({ transactionId: id });

    const totals = await recalcInvoice(row.invoice);
    res.json({ ok: true, ...totals });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Error deleting payment" });
  }
};

export const printable = async (req, res) => {
  try {
    const { id } = req.params;
    const p = await Payment.findById(id)
      .populate({
        path: "invoice",
        populate: { path: "customer", select: "name email phone" },
      })
      .populate("bank")
      .lean();

    if (!p) return res.status(404).json({ message: "Not found" });
    res.json({
      ...p,
      paymentNo: `PAY${String(p.paymentNo).padStart(2, "0")}`,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Error" });
  }
};
