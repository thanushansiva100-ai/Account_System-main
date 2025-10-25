import mongoose from "mongoose";

const InvoiceItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", default: null },
    name: { type: String, required: true },
    qty: { type: Number, required: true },
    unitPrice: { type: Number, required: true },
    vatPercent: { type: Number, default: 0 },
  },
  { _id: false }
);

const InvoiceSchema = new mongoose.Schema(
  {
    invoiceNo: { type: String, unique: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
    issueDate: { type: Date, default: Date.now },
    dueDate: { type: Date },
    status: { type: String, enum: ["unpaid", "paid", "overdue"], default: "unpaid" },
    items: [InvoiceItemSchema],
    subTotal: { type: Number, default: 0 },
    vatTotal: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    note: { type: String },
    deleted: { type: Boolean, default: false }, // Soft delete flag
  },
  { timestamps: true }
);

// Auto-increment invoiceNo before saving
InvoiceSchema.pre("save", async function (next) {
  if (this.isNew && !this.invoiceNo) {
    try {
      const lastInvoice = await mongoose
        .model("Invoice")
        .findOne()
        .sort({ createdAt: -1 }); // sort by creation

      let nextNumber = 1;
      if (lastInvoice && lastInvoice.invoiceNo) {
        // Extract number part from invoiceNo, e.g., "INV0004" -> 4
        const lastNum = parseInt(lastInvoice.invoiceNo.replace(/\D/g, ""), 10);
        nextNumber = lastNum + 1;
      }

      // Format as XXXX (e.g., INV0001, INV0002)
      this.invoiceNo = "INV" + String(nextNumber).padStart(4, "0");
    } catch (err) {
      return next(err);
    }
  }
  next();
});

export default mongoose.model("Invoice", InvoiceSchema);
