import Customer from "../models/Customer.js";
import Counter from "../models/Counter.js";

export const list = async (req, res) => {
  try {
    const { search } = req.query;
    const q = {};
    if (search) {
      q.$or = [
        { customerId: new RegExp(search, "i") },
        { name: new RegExp(search, "i") },
        { email: new RegExp(search, "i") },
        { phone: new RegExp(search, "i") },
      ];
    }
    const customers = await Customer.find(q).sort({ createdAt: -1 });
    res.json(customers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getOne = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    res.json(customer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const create = async (req, res) => {
  try {
    const counter = await Counter.findByIdAndUpdate(
      "customerId",
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    const customerId = "CO" + counter.seq;
    const customer = new Customer({ ...req.body, customerId });
    await customer.save();
    res.json(customer);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const update = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(customer);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const remove = async (req, res) => {
  try {
    await Customer.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
