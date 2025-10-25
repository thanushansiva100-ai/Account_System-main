import Bank from "../models/Bank.js";

// Create new bank
export const createBank = async (req, res) => {
  try {
    const bank = new Bank(req.body);
    await bank.save();
    res.status(201).json(bank);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get all banks
export const getBanks = async (req, res) => {
  try {
    const banks = await Bank.find();
    res.json(banks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get single bank
export const getBank = async (req, res) => {
  try {
    const bank = await Bank.findById(req.params.id);
    if (!bank) return res.status(404).json({ error: "Bank not found" });
    res.json(bank);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update bank
export const updateBank = async (req, res) => {
  try {
    const bank = await Bank.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!bank) return res.status(404).json({ error: "Bank not found" });
    res.json(bank);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Delete bank
export const deleteBank = async (req, res) => {
  try {
    const bank = await Bank.findByIdAndDelete(req.params.id);
    if (!bank) return res.status(404).json({ error: "Bank not found" });
    res.json({ message: "Bank deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};