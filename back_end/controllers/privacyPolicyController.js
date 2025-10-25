import PrivacyPolicy from "../models/PrivacyPolicy.js";

const getPolicy = async (req, res) => {
  try {
    const policy = await PrivacyPolicy.findOne();
    res.json(policy || { text: "" });
  } catch (err) {
    console.error("PrivacyPolicy getPolicy error:", err);
    res.status(500).json({ error: "Failed to fetch privacy policy.", details: err.message });
  }
};

const updatePolicy = async (req, res) => {
  try {
    const { text } = req.body;
    let policy = await PrivacyPolicy.findOne();
    if (policy) {
      policy.text = text;
      policy.updatedAt = Date.now();
      await policy.save();
    } else {
      policy = await PrivacyPolicy.create({ text });
    }
    res.json(policy);
  } catch (err) {
    console.error("PrivacyPolicy updatePolicy error:", err);
    res.status(500).json({ error: "Failed to update privacy policy.", details: err.message });
  }
};

export default { getPolicy, updatePolicy };
