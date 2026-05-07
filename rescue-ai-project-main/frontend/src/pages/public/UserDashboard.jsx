import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import PublicLayout from "../../modules/public/PublicLayout.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import api from "../../api/axios.js";

const UserDashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [myReports, setMyReports] = useState([]);
    const [mySOS, setMySOS] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");
    const [editMode, setEditMode] = useState(false);
    const [profileForm, setProfileForm] = useState({ name: "", phone: "", location: { city: "", state: "" } });
    const [savingProfile, setSavingProfile] = useState(false);
    const [profileMsg, setProfileMsg] = useState("");

    useEffect(() => {
        if (!user) { navigate("/login"); return; }

        Promise.all([
            api.get("/users/dashboard"),
            api.get("/reports/mine"),
            api.get("/sos/mine"),
            api.get("/notifications/public?limit=10"),
        ]).then(([dashRes, reportsRes, sosRes, notifRes]) => {
            setData(dashRes.data);
            setMyReports(reportsRes.data || []);
            setMySOS(sosRes.data || []);
            setNotifications(notifRes.data || []);
            setProfileForm({
                name: dashRes.data.user?.name || "",
                phone: dashRes.data.user?.phone || "",
                location: { city: dashRes.data.user?.location?.city || "", state: dashRes.data.user?.location?.state || "" },
            });
        }).catch(() => { })
            .finally(() => setLoading(false));
    }, [user, navigate]);

    const saveProfile = async () => {
        setSavingProfile(true);
        setProfileMsg("");
        try {
            await api.patch("/users/me", profileForm);
            setProfileMsg("✅ Profile updated!");
            setEditMode(false);
        } catch {
            setProfileMsg("❌ Failed to update profile");
        } finally {
            setSavingProfile(false);
        }
    };

    if (loading) {
        return (
            <PublicLayout>
                <div className="loading-page"><div className="spinner" /></div>
            </PublicLayout>
        );
    }

    const stats = data?.requestStats || {};
    const requests = data?.requests || [];

    const statusColor = {
        pending: "var(--warning)",
        resolved: "var(--success)",
        in_progress: "var(--primary)",
        cancelled: "var(--muted)",
        assigned: "var(--cyan)",
    };

    const notifIcon = { alert: "🚨", broadcast: "📢", warning: "⚠", info: "ℹ", sos: "🆘" };
    const notifColor = { alert: "var(--danger)", broadcast: "var(--primary)", warning: "var(--warning)", info: "var(--muted)", sos: "var(--sos)" };

    return (
        <PublicLayout>
            <div>
                {/* Header */}
                <div className="flex-between" style={{ marginBottom: 28 }}>
                    <div>
                        <h1 style={{ fontSize: 24, fontWeight: 800 }}>
                            👤 Welcome, {user?.name?.split(" ")[0]}!
                        </h1>
                        <p style={{ color: "var(--text-2)", marginTop: 4 }}>
                            {user?.email} · Role: <span style={{ textTransform: "capitalize" }}>{user?.role}</span>
                        </p>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                        <Link to="/sos" className="btn btn-danger">🆘 SOS</Link>
                        <button className="btn" onClick={() => { logout(); navigate("/login"); }}>Logout</button>
                    </div>
                </div>

                {/* Stats */}
                <div className="stats-grid" style={{ marginBottom: 24 }}>
                    <div className="stat-card" style={{ "--accent-color": "var(--primary)" }}>
                        <div className="stat-icon">📢</div>
                        <div className="stat-value">{stats.total || 0}</div>
                        <div className="stat-label">Emergency Requests</div>
                    </div>
                    <div className="stat-card" style={{ "--accent-color": "var(--warning)" }}>
                        <div className="stat-icon">⏳</div>
                        <div className="stat-value">{stats.pending || 0}</div>
                        <div className="stat-label">Pending Requests</div>
                    </div>
                    <div className="stat-card" style={{ "--accent-color": "var(--success)" }}>
                        <div className="stat-icon">✅</div>
                        <div className="stat-value">{stats.resolved || 0}</div>
                        <div className="stat-label">Resolved Requests</div>
                    </div>
                    <div className="stat-card" style={{ "--accent-color": "var(--danger)" }}>
                        <div className="stat-icon">📋</div>
                        <div className="stat-value">{myReports.length}</div>
                        <div className="stat-label">Disaster Reports</div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="tabs">
                    {[
                        { key: "overview", label: "📊 Overview" },
                        { key: "requests", label: "📢 My Requests" },
                        { key: "reports", label: "📋 My Reports" },
                        { key: "notifications", label: "🔔 Notifications" },
                        { key: "profile", label: "👤 Profile" },
                    ].map(t => (
                        <button
                            key={t.key}
                            className={`tab ${activeTab === t.key ? "active" : ""}`}
                            onClick={() => setActiveTab(t.key)}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                {/* Overview Tab */}
                {activeTab === "overview" && (
                    <div>
                        <div className="grid grid-2">
                            <div className="card">
                                <div className="card-title" style={{ marginBottom: 16 }}>Quick Actions</div>
                                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                    <Link to="/request-help" className="btn btn-lg" style={{ justifyContent: "center" }}>📞 Request Emergency Help</Link>
                                    <Link to="/sos" className="btn btn-danger btn-lg" style={{ justifyContent: "center" }}>🆘 Activate SOS</Link>
                                    <Link to="/report-disaster" className="btn btn-lg" style={{ justifyContent: "center" }}>📋 Report a Disaster</Link>
                                    <Link to="/donate" className="btn btn-lg" style={{ justifyContent: "center" }}>💙 Make a Donation</Link>
                                    <Link to="/volunteer" className="btn btn-lg" style={{ justifyContent: "center" }}>🤝 Volunteer</Link>
                                </div>
                            </div>

                            <div className="card">
                                <div className="card-title" style={{ marginBottom: 16 }}>Recent Notifications</div>
                                {notifications.slice(0, 5).map(n => (
                                    <div key={n._id} style={{ padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                            <span>{notifIcon[n.type] || "🔔"}</span>
                                            <span style={{ fontWeight: 600, fontSize: 13, color: notifColor[n.type] }}>{n.title}</span>
                                        </div>
                                        <p style={{ fontSize: 12, color: "var(--text-2)", marginTop: 4 }}>{n.message}</p>
                                    </div>
                                ))}
                                {notifications.length === 0 && <p className="muted">No notifications.</p>}
                            </div>
                        </div>
                    </div>
                )}

                {/* Requests Tab */}
                {activeTab === "requests" && (
                    <div className="card">
                        <div className="card-header">
                            <span className="card-title">My Emergency Requests</span>
                            <Link to="/request-help" className="btn btn-primary btn-sm">+ New Request</Link>
                        </div>
                        {requests.length === 0 ? (
                            <div className="empty-state"><div className="empty-icon">📢</div><p>No emergency requests yet.</p></div>
                        ) : (
                            <div className="table-wrapper">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Description</th>
                                            <th>Priority</th>
                                            <th>Status</th>
                                            <th>Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {requests.map(r => (
                                            <tr key={r._id}>
                                                <td style={{ maxWidth: 280 }}>{r.description?.slice(0, 80)}</td>
                                                <td><span className={`badge badge-${r.priority}`}>{r.priority}</span></td>
                                                <td><span className="badge" style={{ background: `${statusColor[r.status]}22`, color: statusColor[r.status] }}>{r.status}</span></td>
                                                <td className="muted">{new Date(r.createdAt).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* Reports Tab */}
                {activeTab === "reports" && (
                    <div className="card">
                        <div className="card-header">
                            <span className="card-title">My Disaster Reports</span>
                            <Link to="/report-disaster" className="btn btn-primary btn-sm">+ New Report</Link>
                        </div>
                        {myReports.length === 0 ? (
                            <div className="empty-state"><div className="empty-icon">📋</div><p>No disaster reports submitted.</p></div>
                        ) : (
                            <div className="table-wrapper">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Title</th>
                                            <th>Type</th>
                                            <th>Severity</th>
                                            <th>Status</th>
                                            <th>Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {myReports.map(r => (
                                            <tr key={r._id}>
                                                <td style={{ fontWeight: 500 }}>{r.title}</td>
                                                <td className="muted">{r.disasterType}</td>
                                                <td><span className={`badge badge-${r.severity}`}>{r.severity}</span></td>
                                                <td><span className={`badge status-${r.status}`}>{r.status}</span></td>
                                                <td className="muted">{new Date(r.createdAt).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* Notifications Tab */}
                {activeTab === "notifications" && (
                    <div>
                        {notifications.length === 0 ? (
                            <div className="empty-state card"><div className="empty-icon">🔔</div><p>No notifications.</p></div>
                        ) : (
                            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                {notifications.map(n => (
                                    <div key={n._id} className="card" style={{
                                        borderLeft: `4px solid ${notifColor[n.type] || "var(--primary)"}`,
                                        padding: "16px 20px"
                                    }}>
                                        <div className="flex-between">
                                            <div className="flex-center" style={{ gap: 8 }}>
                                                <span style={{ fontSize: 18 }}>{notifIcon[n.type]}</span>
                                                <div>
                                                    <div style={{ fontWeight: 700 }}>{n.title}</div>
                                                    <div style={{ fontSize: 12, color: "var(--muted)" }}>
                                                        {new Date(n.createdAt).toLocaleString()}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className={`badge badge-${n.severity}`}>{n.severity}</span>
                                        </div>
                                        <p style={{ color: "var(--text-2)", fontSize: 13, marginTop: 8 }}>{n.message}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Profile Tab */}
                {activeTab === "profile" && (
                    <div style={{ maxWidth: 500 }}>
                        <div className="card">
                            <div className="card-header">
                                <span className="card-title">My Profile</span>
                                <button className="btn btn-sm" onClick={() => setEditMode(!editMode)}>
                                    {editMode ? "Cancel" : "✏ Edit"}
                                </button>
                            </div>

                            {profileMsg && (
                                <div className={`alert ${profileMsg.startsWith("✅") ? "alert-success" : "alert-error"}`}>
                                    {profileMsg}
                                </div>
                            )}

                            {editMode ? (
                                <div>
                                    <div className="form-group">
                                        <label className="form-label">Full Name</label>
                                        <input className="input" value={profileForm.name}
                                            onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))} />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Phone</label>
                                        <input className="input" value={profileForm.phone}
                                            onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))} />
                                    </div>
                                    <div className="grid grid-2">
                                        <div className="form-group">
                                            <label className="form-label">City</label>
                                            <input className="input" value={profileForm.location?.city || ""}
                                                onChange={e => setProfileForm(f => ({ ...f, location: { ...f.location, city: e.target.value } }))} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">State</label>
                                            <input className="input" value={profileForm.location?.state || ""}
                                                onChange={e => setProfileForm(f => ({ ...f, location: { ...f.location, state: e.target.value } }))} />
                                        </div>
                                    </div>
                                    <button className="btn btn-primary" onClick={saveProfile} disabled={savingProfile}>
                                        {savingProfile ? "Saving..." : "Save Profile"}
                                    </button>
                                </div>
                            ) : (
                                <div>
                                    {[
                                        ["Name", user?.name],
                                        ["Email", user?.email],
                                        ["Phone", user?.phone || "—"],
                                        ["Role", user?.role],
                                        ["City", user?.location?.city || "—"],
                                        ["State", user?.location?.state || "—"],
                                    ].map(([label, value]) => (
                                        <div key={label} style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                                            <span style={{ width: 80, color: "var(--muted)", fontSize: 13 }}>{label}</span>
                                            <span style={{ fontWeight: 500 }}>{value}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </PublicLayout>
    );
};

export default UserDashboard;
