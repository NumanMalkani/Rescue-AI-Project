import { useCallback, useEffect, useState } from "react";
import AdminLayout from "../../modules/admin/AdminLayout.jsx";
import api from "../../api/axios.js";

const AdminDashboard = () => {
  const [overview, setOverview] = useState(null);
  const [donationStats, setDonationStats] = useState([]);
  const [rescueStatus, setRescueStatus] = useState({});
  const [recentLogs, setRecentLogs] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const [overviewRes, donationRes, rescueRes, statsRes] = await Promise.all([
        api.get("/dashboard/overview"),
        api.get("/dashboard/donation-stats"),
        api.get("/dashboard/rescue-status"),
        api.get("/dashboard/stats").catch(() => ({ data: {} })),
      ]);
      setOverview(overviewRes.data);
      setDonationStats(donationRes.data || []);
      setRescueStatus(rescueRes.data || {});
      setRecentLogs(statsRes.data?.logs || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSimulate = async () => {
    if(!window.confirm("Trigger a simulated HIGH risk disaster alert now?")) return;
    try {
      const { data } = await api.post("/sensors/simulate");
      alert(data.message);
      load(); // refresh alerts count
    } catch(err) {
      alert(err?.response?.data?.message || "Simulation failed");
    }
  };

  const statCards = [
    { label: "Total Alerts", value: overview?.totalAlerts, icon: "🚨", color: "var(--danger)" },
    { label: "Active Alerts", value: overview?.activeAlerts, icon: "⚡", color: "var(--warning)" },
    { label: "Active Rescue Teams", value: overview?.activeRescueTeams, icon: "🚑", color: "var(--primary)" },
    { label: "Sensors Online", value: overview?.totalSensors, icon: "📡", color: "var(--cyan)" },
    { label: "Total Money Donated", value: overview?.totalDonationsAmount ? `₹${(overview.totalDonationsAmount).toLocaleString()}` : "₹0", icon: "💰", color: "var(--success)" },
    { label: "Relief Camps", value: overview?.totalReliefCamps, icon: "🏕", color: "var(--orange, #f97316)" },
  ];

  // Mini bar chart for donations
  const maxDonation = Math.max(...donationStats.map(d => d.totalAmount || 0), 1);

  return (
    <AdminLayout
      title="Admin Dashboard"
      action={
        <div style={{ display: "flex", gap: "10px" }}>
          <button className="btn btn-danger" onClick={handleSimulate}>🔥 Simulate Disaster</button>
          <button className="btn" onClick={load}>🔄 Refresh</button>
        </div>
      }
    >
      {error && <div className="alert alert-error">{error}</div>}

      {/* KPI Grid */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {statCards.map(card => (
          <div key={card.label} className="stat-card" style={{ "--accent-color": card.color }}>
            <div className="stat-icon">{card.icon}</div>
            <div className="stat-value" style={{ color: card.color }}>
              {loading ? "—" : (card.value !== undefined && card.value !== null ? card.value : "0")}
            </div>
            <div className="stat-label">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        {/* Donation Mini Chart */}
        <div className="card">
          <div className="card-title" style={{ marginBottom: 12 }}>💰 Weekly Donation Trend</div>
          {donationStats.length > 0 ? (
            <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 100, paddingTop: 20 }}>
              {donationStats.map((d, i) => {
                const pct = ((d.totalAmount || 0) / maxDonation) * 100;
                return (
                  <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", height: "100%" }}>
                    <div style={{ fontSize: 9, color: "var(--muted)", marginBottom: 3 }}>
                      {d.totalAmount > 0 ? `₹${Math.round(d.totalAmount / 1000)}k` : ""}
                    </div>
                    <div style={{
                      width: "100%", borderRadius: "3px 3px 0 0",
                      background: "linear-gradient(180deg, var(--success), var(--primary))",
                      height: `${Math.max(pct, 2)}%`, opacity: 0.8,
                    }} />
                    <div style={{ fontSize: 8, color: "var(--muted)", marginTop: 3 }}>
                      {d.date?.slice(-5)}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="muted">No donation data.</p>
          )}
        </div>

        {/* Rescue Status */}
        <div className="card">
          <div className="card-title" style={{ marginBottom: 12 }}>🚑 Rescue Team Status</div>
          {Object.keys(rescueStatus).length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {Object.entries(rescueStatus).map(([status, count]) => {
                const colors = {
                  AVAILABLE: "var(--success)",
                  DISPATCHED: "var(--warning)",
                  ON_ROUTE: "var(--primary)",
                  ARRIVED: "var(--cyan)",
                  COMPLETED: "var(--muted)",
                  INACTIVE: "var(--border-2)",
                };
                const color = colors[status] || "var(--muted)";
                const total = Object.values(rescueStatus).reduce((a, b) => a + b, 0);
                const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={status}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 12, color: "var(--text-2)" }}>{status}</span>
                      <span style={{ fontSize: 12, fontWeight: 700 }}>{count} ({pct}%)</span>
                    </div>
                    <div style={{ height: 4, background: "var(--border)", borderRadius: 2 }}>
                      <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: 2 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="muted">No team data.</p>
          )}
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-4">
        {[
          { icon: "📋", label: "Review Reports", path: "/admin/reports", color: "var(--warning)" },
          { icon: "🤝", label: "Manage Volunteers", path: "/admin/volunteers", color: "var(--success)" },
          { icon: "🆘", label: "SOS Requests", path: "/admin/sos", color: "var(--danger)" },
          { icon: "🔔", label: "Send Notification", path: "/admin/notifications", color: "var(--primary)" },
        ].map(link => (
          <a key={link.label} href={link.path}
            className="card"
            style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", cursor: "pointer", borderLeft: `3px solid ${link.color}` }}>
            <span style={{ fontSize: 22 }}>{link.icon}</span>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{link.label}</span>
          </a>
        ))}
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
