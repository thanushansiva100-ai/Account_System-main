import express from "express";
import * as vatCtrl from "../controllers/vatController.js";
import { VatTransaction } from "../models/VAT.js";

const router = express.Router();

// GET all VAT transactions
router.get("/transactions", async (req, res) => {
  try {
    const txs = await VatTransaction.find().sort({ date: -1 }).lean();
    res.json(txs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching VAT transactions" });
  }
});

// GET VAT summary
router.get("/summary", async (req, res) => {
  try {
    const txs = await VatTransaction.find().lean();
    const summary = txs.reduce(
      (acc, tx) => {
        acc.inputVat += tx.inputVat || 0;
        acc.outputVat += tx.outputVat || 0;
        acc.vatPayable += (tx.outputVat || 0) - (tx.inputVat || 0);
        acc.netAmount += tx.amount || 0;
        return acc;
      },
      { inputVat: 0, outputVat: 0, vatPayable: 0, netAmount: 0 }
    );
    res.json(summary);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error calculating VAT summary" });
  }
});

// POST new VAT transaction
router.post("/transactions", async (req, res) => {
  try {
    const tx = await VatTransaction.create(req.body);
    res.status(201).json(tx);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error creating VAT transaction" });
  }
});

// DELETE a VAT transaction
router.delete("/transactions/:id", async (req, res) => {
  try {
    await VatTransaction.findByIdAndDelete(req.params.id);
    res.json({ message: "VAT transaction deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error deleting VAT transaction" });
  }
});

// VAT rates
router.get("/rates", vatCtrl.listRates);
router.post("/rates", vatCtrl.addRate);
router.put("/rates/:id", vatCtrl.updateRate);
router.delete("/rates/:id", vatCtrl.removeRate);

export default router;
