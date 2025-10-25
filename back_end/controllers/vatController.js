import { VatTransaction, VatRate } from "../models/VAT.js";

// Summary for cards
export const summary = async (req, res) => {
  const transactions = await VatTransaction.find();
  const inputVat = transactions.reduce((a, t) => a + t.inputVat, 0);
  const outputVat = transactions.reduce((a, t) => a + t.outputVat, 0);
  const netAmount = transactions.reduce((a, t) => a + t.amount, 0);
  res.json({ inputVat, outputVat, vatPayable: outputVat - inputVat, netAmount });
};

// Transactions
export const listTransactions = async (req, res) => {
  const transactions = await VatTransaction.find();
  res.json(transactions);
};
export const addTransaction = async (req, res) => {
  const tx = await VatTransaction.create(req.body);
  res.json(tx);
};
export const removeTransaction = async (req, res) => {
  await VatTransaction.findByIdAndDelete(req.params.id);
  res.json({ success: true });
};

// Rates
export const listRates = async (req, res) => {
  const rates = await VatRate.find();
  res.json(rates);
};
export const addRate = async (req, res) => {
  const rate = await VatRate.create(req.body);
  res.json(rate);
};
export const updateRate = async (req, res) => {
  const rate = await VatRate.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(rate);
};
export const removeRate = async (req, res) => {
  await VatRate.findByIdAndDelete(req.params.id);
  res.json({ success: true });
};
