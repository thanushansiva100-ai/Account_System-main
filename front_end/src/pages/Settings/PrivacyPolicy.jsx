import { useState, useEffect } from "react";
import { PrivacyPolicyAPI } from "../../services/api";
import "./UserManagement.css";
import { useNavigate } from "react-router-dom";

export default function PrivacyPolicy() {
  const [policy, setPolicy] = useState("");
  const [savedPolicy, setSavedPolicy] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    PrivacyPolicyAPI.get().then((data) => {
      if (data && data.text) setSavedPolicy(data);
    });
  }, []);

  const handleChange = (e) => {
    setPolicy(e.target.value);
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await PrivacyPolicyAPI.update(policy);
    setSavedPolicy(result);
    setLoading(false);
    setSuccess(true);
    setEditMode(false);
  };

  const handleEdit = () => {
    setPolicy(savedPolicy.text);
    setEditMode(true);
    setSuccess(false);
  };

  // const handleDelete = async () => {
  //   setLoading(true);
  //   const result = await PrivacyPolicyAPI.update("");
  //   setSavedPolicy(result);
  //   setLoading(false);
  //   setSuccess(false);
  // };

  return (
    <div className="user-management-container">
      <div className="user-management-header">
        <h2 className="user-management-title">📝 Notes & Terms</h2>
        <div className="user-management-subtitle">
          Manage your company's notes, terms, and privacy policy
        </div>
        <div className="user-management-navigation">
          <button className="user-management-nav-button" onClick={() => navigate("/settings")}> General Settings</button>
          <button className="user-management-nav-button" onClick={() => navigate("/settings/user-management")}> User Management</button>
          <button className="user-management-nav-button-active" onClick={() => navigate("/settings/privacy-policy")}> Notes & Terms</button>
        </div>
      </div>

      <div className="user-management-form-section">
        <div className="user-management-form-header">
          <h3 className="user-management-form-title">Edit Notes & Terms</h3>
          <div className="user-management-form-subtitle">
            Add or update your company's notes, terms, or privacy policy for invoices and documents.
          </div>
        </div>

        {(editMode || !savedPolicy || !savedPolicy.text) && (
          <form className="user-management-user-form" onSubmit={handleSubmit}>
            <div className="user-management-form-row">
              <div className="user-management-input-group" style={{ width: "100%" }}>
                <label className="user-management-label" htmlFor="privacyPolicy">Notes & Terms *</label>
                <textarea
                  id="privacyPolicy"
                  name="privacyPolicy"
                  value={policy}
                  onChange={handleChange}
                  rows={8}
                  className="user-management-input"
                  style={{ resize: "vertical", minHeight: 120, fontSize: 15 }}
                  required
                />
              </div>
            </div>
            <div className="user-management-form-actions">
              <button type="submit" className="user-management-submit-button" disabled={loading}>
                {loading ? "Saving..." : "Save Policy"}
              </button>
            </div>
            {success && <div style={{ color: "#38a169", marginTop: "10px" }}>Saved successfully!</div>}
          </form>
        )}
        {savedPolicy && savedPolicy.text && !editMode && (
          <div style={{ marginTop: "24px", background: "#f1f5f9", borderRadius: "8px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
            <div style={{ whiteSpace: "pre-wrap", color: "#2d3748", marginBottom: "12px" }}>{savedPolicy.text}</div>
            <button className="user-management-submit-button" style={{ marginRight: "10px" }} onClick={handleEdit}>Edit</button>
            {/* <button className="user-management-cancel-button" style={{ background: "#e53e3e" }} onClick={handleDelete}>Delete</button> */}
          </div>
        )}
      </div>
    </div>
  );
}
