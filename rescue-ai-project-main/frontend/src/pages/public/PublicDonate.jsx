import { useState, useEffect, useCallback } from "react";
import PublicLayout from "../../modules/public/PublicLayout.jsx";
import api from "../../api/axios.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

const DONATION_TYPES = ["MONEY", "ITEMS"];

const PublicDonate = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [camps, setCamps] = useState([]);
  const [form, setForm] = useState({
    donorName: "",
    donorPhone: "",
    donationType: "MONEY",
    amount: "",
    itemName: "",
    itemQuantity: "",
    itemUnit: "kg",
    campId: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/relief-camps")
      .then(r => setCamps(r.data || []))
      .catch(() => { });
  }, []);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError(""); setSuccess("");
    setLoading(true);
    try {
      const payload = {
        donorName: form.donorName,
        donorPhone: form.donorPhone,
        donationType: form.donationType,
        campId: form.campId || undefined,
        message: form.message,
      };
      if (form.donationType === "MONEY") {
        payload.amount = Number(form.amount);
      } else {
        payload.items = [{ name: form.itemName, quantity: Number(form.itemQuantity), unit: form.itemUnit }];
      }
      await api.post("/donations", payload);
      setSuccess("✅ Donation submitted! Thank you for your generosity.");
      setForm({ donorName: "", donorPhone: "", donationType: "MONEY", amount: "", itemName: "", itemQuantity: "", itemUnit: "kg", campId: "", message: "" });
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to submit donation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div style={{ maxWidth: 600 }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 26, fontWeight: 800 }}>💙 Make a Donation</h1>
          <p style={{ color: "var(--text-2)", marginTop: 6 }}>
            Donate money or essential items to support active disaster relief operations.
          </p>
        </div>

        {success && <div className="alert alert-success">{success}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <div className="form-section-title">👤 Your Information</div>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="input" name="donorName" value={form.donorName}
                  onChange={handleChange} placeholder="Your name" required />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="input" name="donorPhone" value={form.donorPhone}
                  onChange={handleChange} placeholder="+91 98765 43210" />
              </div>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title">💰 Donation Details</div>
            <div className="form-group">
              <label className="form-label">Donation Type</label>
              <div style={{ display: "flex", gap: 8 }}>
                {DONATION_TYPES.map(t => (
                  <button
                    type="button" key={t}
                    className={`btn ${form.donationType === t ? "btn-primary" : ""}`}
                    onClick={() => setForm(f => ({ ...f, donationType: t }))}
                  >
                    {t === "MONEY" ? "💵 Money" : "📦 Items"}
                  </button>
                ))}
              </div>
            </div>

            {form.donationType === "MONEY" ? (
              <div className="form-group">
                <label className="form-label">Amount (₹) *</label>
                <input className="input" name="amount" type="number" min="1"
                  value={form.amount} onChange={handleChange} placeholder="e.g. 500" required />
              </div>
            ) : (
              <div className="grid grid-3">
                <div className="form-group">
                  <label className="form-label">Item Name *</label>
                  <input className="input" name="itemName" value={form.itemName}
                    onChange={handleChange} placeholder="e.g. Rice" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Quantity *</label>
                  <input className="input" name="itemQuantity" type="number" min="1"
                    value={form.itemQuantity} onChange={handleChange} placeholder="e.g. 10" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Unit</label>
                  <select className="select" name="itemUnit" value={form.itemUnit} onChange={handleChange}>
                    {["kg", "litre", "piece", "box", "bag", "packet"].map(u => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Assign to Relief Camp (optional)</label>
              <select className="select" name="campId" value={form.campId} onChange={handleChange}>
                <option value="">Any camp (general donation)</option>
                {camps.map(c => (
                  <option key={c._id} value={c._id}>{c.name} — {c.location?.city}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Message (optional)</label>
              <textarea className="textarea" name="message" value={form.message}
                onChange={handleChange} placeholder="Your message of support..." style={{ minHeight: 70 }} />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? "Submitting..." : "💙 Donate Now"}
          </button>
        </form>

        <div className="card" style={{ marginTop: 20, textAlign: "center" }}>
          <p style={{ fontSize: 13, color: "var(--muted)" }}>
            🔍 Want to see where donations go?{" "}
            <a href="/transparency" style={{ color: "var(--primary)" }}>View Donation Transparency →</a>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
};

export default PublicDonate;
