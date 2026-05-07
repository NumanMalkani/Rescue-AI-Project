import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import PublicLayout from "../../modules/public/PublicLayout.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import api from "../../api/axios.js";

const DISASTER_TYPES = [
    { value: "flood", label: "🌊 Flood" },
    { value: "earthquake", label: "🌍 Earthquake" },
    { value: "fire", label: "🔥 Fire" },
    { value: "cyclone", label: "🌀 Cyclone" },
    { value: "landslide", label: "⛰ Landslide" },
    { value: "gas", label: "☢ Gas Leak" },
    { value: "drought", label: "☀ Drought" },
    { value: "other", label: "⚠ Other" },
];

const SEVERITIES = [
    { value: "low", label: "🟢 Low" },
    { value: "medium", label: "🟡 Medium" },
    { value: "high", label: "🔴 High" },
    { value: "critical", label: "🔴 Critical" },
];

const ReportDisaster = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const fileRef = useRef();

    const [form, setForm] = useState({
        title: "",
        description: "",
        disasterType: "",
        severity: "medium",
        address: "",
        city: "",
        state: "",
        lat: "",
        lng: "",
    });
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [locating, setLocating] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    if (!user) {
        return (
            <PublicLayout>
                <div className="card" style={{ maxWidth: 500, margin: "60px auto", textAlign: "center" }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>🔐</div>
                    <h2>Sign In Required</h2>
                    <p className="muted" style={{ margin: "12px 0 20px" }}>
                        You must be logged in to report a disaster.
                    </p>
                    <button className="btn btn-primary" onClick={() => navigate("/login")}>
                        Sign In
                    </button>
                </div>
            </PublicLayout>
        );
    }

    const handleChange = e => {
        const { name, value } = e.target;
        setForm(f => ({ ...f, [name]: value }));
    };

    const handleImage = e => {
        const file = e.target.files[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            setError("Only image files are allowed.");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setError("Image must be less than 5MB.");
            return;
        }
        setImage(file);
        setPreview(URL.createObjectURL(file));
        setError("");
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
                setError("Could not get location: " + err.message);
                setLocating(false);
            }
        );
    };

    const handleSubmit = async e => {
        e.preventDefault();
        if (!form.title || !form.description || !form.disasterType) {
            setError("Please fill in all required fields.");
            return;
        }
        setLoading(true);
        setError("");
        try {
            const fd = new FormData();
            Object.entries(form).forEach(([k, v]) => fd.append(k, v));
            if (image) fd.append("image", image);

            await api.post("/reports", fd, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setSuccess("✅ Report submitted! It will be reviewed by our admin team.");
            setForm({ title: "", description: "", disasterType: "", severity: "medium", address: "", city: "", state: "", lat: "", lng: "" });
            setImage(null);
            setPreview(null);
        } catch (err) {
            setError(err?.response?.data?.message || "Failed to submit report.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <PublicLayout>
            <div className="form-page">
                <div style={{ marginBottom: 24 }}>
                    <h1 style={{ fontSize: 26, fontWeight: 800 }}>📋 Report a Disaster</h1>
                    <p style={{ color: "var(--text-2)", marginTop: 6 }}>
                        Submit a disaster report with photos and location. Admin team will verify and act on it.
                    </p>
                </div>

                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-section">
                        <div className="form-section-title">📝 Disaster Details</div>
                        <div className="form-group">
                            <label className="form-label">Title *</label>
                            <input className="input" name="title" value={form.title} onChange={handleChange}
                                placeholder="e.g. Severe flooding in Sector 12" required />
                        </div>
                        <div className="grid grid-2">
                            <div className="form-group">
                                <label className="form-label">Disaster Type *</label>
                                <select className="select" name="disasterType" value={form.disasterType} onChange={handleChange} required>
                                    <option value="">Select type...</option>
                                    {DISASTER_TYPES.map(d => (
                                        <option key={d.value} value={d.value}>{d.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Severity</label>
                                <select className="select" name="severity" value={form.severity} onChange={handleChange}>
                                    {SEVERITIES.map(s => (
                                        <option key={s.value} value={s.value}>{s.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Description *</label>
                            <textarea className="textarea" name="description" value={form.description} onChange={handleChange}
                                placeholder="Describe the disaster situation in detail..." required />
                        </div>
                    </div>

                    <div className="form-section">
                        <div className="form-section-title">📍 Location</div>
                        <div className="grid grid-2">
                            <div className="form-group">
                                <label className="form-label">Address</label>
                                <input className="input" name="address" value={form.address} onChange={handleChange}
                                    placeholder="Street address" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">City</label>
                                <input className="input" name="city" value={form.city} onChange={handleChange}
                                    placeholder="City name" />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">State</label>
                            <input className="input" name="state" value={form.state} onChange={handleChange}
                                placeholder="State name" />
                        </div>
                        <div className="grid grid-2">
                            <div className="form-group">
                                <label className="form-label">Latitude (GPS)</label>
                                <input className="input" name="lat" value={form.lat} onChange={handleChange}
                                    placeholder="e.g. 28.6139" type="number" step="any" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Longitude (GPS)</label>
                                <input className="input" name="lng" value={form.lng} onChange={handleChange}
                                    placeholder="e.g. 77.2090" type="number" step="any" />
                            </div>
                        </div>
                        <button type="button" className="btn" onClick={getLocation} disabled={locating}>
                            {locating ? "📡 Detecting..." : "📡 Get GPS Location"}
                        </button>
                    </div>

                    <div className="form-section">
                        <div className="form-section-title">📷 Photo Evidence</div>
                        <div className="form-group">
                            <label className="form-label">Upload Image (max 5MB)</label>
                            <input
                                ref={fileRef}
                                type="file"
                                accept="image/*"
                                onChange={handleImage}
                                style={{ display: "none" }}
                            />
                            <button type="button" className="btn" onClick={() => fileRef.current.click()}>
                                📷 Choose Image
                            </button>
                            {preview && (
                                <img src={preview} alt="Preview" className="img-preview" />
                            )}
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                        {loading ? "Submitting..." : "📋 Submit Report"}
                    </button>
                </form>
            </div>
        </PublicLayout>
    );
};

export default ReportDisaster;
