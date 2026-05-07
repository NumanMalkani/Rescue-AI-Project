import { useState } from "react";
import PublicLayout from "../../modules/public/PublicLayout.jsx";
import api from "../../api/axios.js";

const PRIORITIES = ["low", "medium", "high", "critical"];

const PublicRequestHelp = () => {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    peopleCount: "",
    description: "",
    priority: "medium",
    address: "",
    city: "",
    state: "",
    lat: "",
    lng: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const getLocation = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        setForm(f => ({
          ...f,
          lat: pos.coords.latitude.toFixed(6),
          lng: pos.coords.longitude.toFixed(6),
        }));
        setLocating(false);
      },
      err => {
        setError("Location access denied: " + err.message);
        setLocating(false);
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      await api.post("/public/help-request", {
        name: form.name,
        phone: form.phone,
        peopleCount: Number(form.peopleCount) || 1,
        priority: form.priority,
        message: form.description,
        location: {
          lat: Number(form.lat),
          lng: Number(form.lng),
          address: form.address,
          city: form.city,
          state: form.state,
        },
      });
      setMessage("✅ Request submitted successfully! A rescue team will be assigned soon.");
      setForm({ name: "", phone: "", peopleCount: "", description: "", priority: "medium", address: "", city: "", state: "", lat: "", lng: "" });
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to submit request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div style={{ maxWidth: 640 }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 26, fontWeight: 800 }}>📞 Request Emergency Help</h1>
          <p style={{ color: "var(--text-2)", marginTop: 6 }}>
            Fill out this form to request emergency assistance. For immediate danger, also call <strong style={{ color: "var(--danger)" }}>112</strong>.
          </p>
        </div>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-section">
            <div className="form-section-title">👤 Your Information</div>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="input" name="name" value={form.name} onChange={handleChange}
                  placeholder="Your full name" required />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number *</label>
                <input className="input" name="phone" value={form.phone} onChange={handleChange}
                  placeholder="+91 98765 43210" required />
              </div>
            </div>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Number of People Affected</label>
                <input className="input" name="peopleCount" type="number" min="1" value={form.peopleCount}
                  onChange={handleChange} placeholder="e.g. 5" />
              </div>
              <div className="form-group">
                <label className="form-label">Priority Level</label>
                <select className="select" name="priority" value={form.priority} onChange={handleChange}>
                  {PRIORITIES.map(p => (
                    <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Describe the Emergency *</label>
              <textarea className="textarea" name="description" value={form.description}
                onChange={handleChange} placeholder="Briefly describe the situation, injuries, and what help is needed..."
                required />
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title">📍 Your Location</div>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Street Address</label>
                <input className="input" name="address" value={form.address} onChange={handleChange}
                  placeholder="Street address" />
              </div>
              <div className="form-group">
                <label className="form-label">City</label>
                <input className="input" name="city" value={form.city} onChange={handleChange}
                  placeholder="City" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">State</label>
              <input className="input" name="state" value={form.state} onChange={handleChange}
                placeholder="State" />
            </div>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Latitude (GPS)</label>
                <input className="input" name="lat" type="number" step="any" value={form.lat}
                  onChange={handleChange} placeholder="e.g. 28.6139" />
              </div>
              <div className="form-group">
                <label className="form-label">Longitude (GPS)</label>
                <input className="input" name="lng" type="number" step="any" value={form.lng}
                  onChange={handleChange} placeholder="e.g. 77.2090" />
              </div>
            </div>
            <button type="button" className="btn" onClick={getLocation} disabled={locating}>
              {locating ? "📡 Detecting..." : "📡 Auto-Detect My Location"}
            </button>
          </div>

          <button className="btn btn-danger btn-lg" type="submit" disabled={loading}>
            {loading ? "Submitting..." : "🆘 Submit Emergency Request"}
          </button>
        </form>

        <div className="card" style={{ marginTop: 24, background: "rgba(239,68,68,0.05)", border: "1px solid rgba(239,68,68,0.2)", textAlign: "center" }}>
          <p style={{ fontSize: 13, color: "var(--text-2)" }}>
            ⚠ If you are in immediate danger, call <strong style={{ color: "var(--danger)", fontSize: 16 }}>112</strong> immediately. This form is for non-life-threatening situations.
          </p>
        </div>
      </div>
    </PublicLayout>
  );
};

export default PublicRequestHelp;
