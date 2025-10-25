// VAT API utility for fetching summary
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5001/api";

const VATAPI = {
  async getSummary() {
    const res = await fetch(`${API_URL}/vat/summary`);
    if (!res.ok) throw new Error("Failed to fetch VAT summary");
    return res.json();
  },
};

export default VATAPI;
