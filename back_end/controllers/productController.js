import Product from "../models/Product.js";
import Counter from "../models/Counter.js";

// GET /api/products
export const list = async (req, res) => {
  const { type, search } = req.query;
  const q = {};
  if (type) q.type = type;
  if (search) {
    q.$or = [
      { name: new RegExp(search, "i") },
      { category: new RegExp(search, "i") },
      { description: new RegExp(search, "i") },
      ...(Number.isFinite(+search) ? [{ productId: +search }] : []),
    ];
  }
  const items = await Product.find(q).sort({ createdAt: -1 });
  res.json(items);
};

// POST /api/products
export const create = async (req, res) => {
  try {
    const { name, category, description, type } = req.body;
    if (!name || !type) return res.status(400).json({ message: "name and type required" });

    const counter = await Counter.findOneAndUpdate(
      { _id: type }, // separate counter for sales/purchase
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );

    // format: S01 or P01
    const prefix = type === "sales" ? "S" : "P";
    const productIdStr = `${prefix}${counter.seq.toString().padStart(2, "0")}`;

    const product = await Product.create({
      productId: productIdStr,
      name, category, description, type,
    });

    res.status(201).json(product);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// PUT /api/products/:id
export const update = async (req, res) => {
  const { id } = req.params;
  const updated = await Product.findByIdAndUpdate(id, req.body, { new: true });
  if (!updated) return res.status(404).json({ message: "Not found" });
  res.json(updated);
};

// DELETE /api/products/:id
export const remove = async (req, res) => {
  const { id } = req.params;
  const del = await Product.findByIdAndDelete(id);
  if (!del) return res.status(404).json({ message: "Not found" });
  res.json({ ok: true });
};
