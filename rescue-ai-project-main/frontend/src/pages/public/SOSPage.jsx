import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PublicLayout from "../../modules/public/PublicLayout.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import api from "../../api/axios.js";

const SOSPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [location, setLocation] = useState(null);
    const [locError, setLocError] = useState("");
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);
    const [success, setSuccess] = useState(null);
    const [history, setHistory] = useState([]);

    useEffect(() => {
        if (!navigator.geolocation) {
            setLocError("Geolocation not supported by your browser.");
            return;
        }
        navigator.geolocation.getCurrentPosition(
            pos => {
                setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                setLocError("");
            },
            () => setLocError("Could not access GPS. Please enable location access.")
        );
    }, []);

    useEffect(() => {
        if (user) {
            api.get("/sos/mine")
                .then(r => setHistory(r.data))
                .catch(() => { });
        }
    }, [user]);

    if (!user) {
        return (
            <PublicLayout>
                <div className="card" style={{ maxWidth: 480, margin: "60px auto", textAlign: "center" }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>🔐</div>
                    <h2>Login Required for SOS</h2>
                    <p className="muted" style={{ margin: "12px 0 20px" }}>
                        SOS requires a verified account so rescue teams know who to help.
                    </p>
                    <button className="btn btn-primary" onClick={() => navigate("/login")}>Sign In</button>
                </div>
            </PublicLayout>
        );
    }

    const sendSOS = async () => {
        if (!location) {
            alert("Cannot send SOS without GPS location. Please enable location access.");
            return;
        }
        setSending(true);
        try {
            const { data } = await api.post("/sos", {
                lat: location.lat,
                lng: location.lng,
                address: `Lat: ${location.lat.toFixed(4)}, Lng: ${location.lng.toFixed(4)}`,
                message: message || "SOS Emergency! Please send help immediately.",
            });
            setSuccess(data.message);
            // Refresh history
            const hist = await api.get("/sos/mine");
            setHistory(hist.data);
        } catch (err) {
            alert(err?.response?.data?.message || "Failed to send SOS");
        } finally {
            setSending(false);
        }
    };

    const statusColor = {
        active: "var(--danger)",
        acknowledged: "var(--warning)",
        dispatched: "var(--primary)",
        resolved: "var(--success)",
    };

    return (
        <PublicLayout>
            <div style={{ maxWidth: 600, margin: "0 auto" }}>
                <div style={{ textAlign: "center", marginBottom: 32 }}>
                    <h1 style={{ fontSize: 26, fontWeight: 800 }}>🆘 Emergency SOS</h1>
                    <p style={{ color: "var(--text-2)", marginTop: 8 }}>
                        Press the SOS button to instantly alert rescue teams with your current GPS location.
                    </p>
                </div>

                {/* Location status */}
                <div className="card" style={{ marginBottom: 20, textAlign: "center" }}>
                    {locError ? (
                        <div className="alert alert-error" style={{ textAlign: "left" }}>
                            ⚠ {locError}
                        </div>
                    ) : location ? (
                        <div style={{ color: "var(--success)" }}>
                            📡 GPS Location Ready: {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                        </div>
                    ) : (
                        <div style={{ color: "var(--warning)" }}>📡 Detecting GPS location...</div>
                    )}
                </div>

                {/* SOS Button */}
                {success ? (
                    <div className="card" style={{ textAlign: "center", background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.3)" }}>
                        <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
                        <h2 style={{ color: "var(--success)", marginBottom: 8 }}>SOS Sent!</h2>
                        <p style={{ color: "var(--text-2)", marginBottom: 20 }}>
                            Rescue teams have been alerted. Please stay calm and remain in a safe location.
                        </p>
                        <button className="btn btn-danger" onClick={() => setSuccess(null)}>
                            Send Another SOS
                        </button>
                    </div>
                ) : (
                    <div className="sos-panel">
                        <h3 style={{ fontWeight: 700, marginBottom: 6 }}>Press to Send Emergency Alert</h3>
                        <p style={{ color: "var(--text-2)", fontSize: 13, marginBottom: 16 }}>
                            We'll share your GPS location and details with the nearest rescue team.
                        </p>

                        <div className="sos-btn-wrap">
                            <div className="sos-rings" />
                            <div className="sos-rings" />
                            <button
                                className="sos-main-btn"
                                onClick={sendSOS}
                                disabled={sending || !location}
                            >
                                <span>{sending ? "..." : "SOS"}</span>
                                <span style={{ fontSize: 11, fontWeight: 400 }}>HELP ME</span>
                            </button>
                        </div>

                        <div className="form-group" style={{ marginTop: 20 }}>
                            <label className="form-label">Additional Message (optional)</label>
                            <textarea
                                className="textarea"
                                value={message}
                                onChange={e => setMessage(e.target.value)}
                                placeholder="e.g. Trapped in building, 3rd floor, injuries present"
                                style={{ minHeight: 70 }}
                            />
                        </div>
                    </div>
                )}

                {/* SOS History */}
                {history.length > 0 && (
                    <div className="card" style={{ marginTop: 24 }}>
                        <div className="card-header">
                            <span className="card-title">Recent SOS History</span>
                        </div>
                        {history.map(item => (
                            <div key={item._id} style={{
                                padding: "12px 0",
                                borderBottom: "1px solid var(--border)",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                gap: 12
                            }}>
                                <div>
                                    <div style={{ fontSize: 13, fontWeight: 500 }}>
                                        {item.location.address || `${item.location.lat?.toFixed(4)}, ${item.location.lng?.toFixed(4)}`}
                                    </div>
                                    <div className="muted">{new Date(item.createdAt).toLocaleString()}</div>
                                </div>
                                <span
                                    className="badge"
                                    style={{ background: `${statusColor[item.status]}22`, color: statusColor[item.status] }}
                                >
                                    {item.status}
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                {/* Important note */}
                <div className="card" style={{ marginTop: 20, background: "rgba(239,68,68,0.05)", border: "1px solid rgba(239,68,68,0.2)", textAlign: "center" }}>
                    <p style={{ fontSize: 13, color: "var(--text-2)" }}>
                        ⚠ For life-threatening emergencies, also call <strong style={{ color: "var(--danger)", fontSize: 16 }}>112</strong>
                    </p>
                </div>
            </div>
        </PublicLayout>
    );
};

export default SOSPage;
