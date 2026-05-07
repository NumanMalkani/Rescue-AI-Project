import { useState, useEffect, useCallback } from "react";
import AdminLayout from "../../modules/admin/AdminLayout.jsx";
import api from "../../api/axios.js";

// Lightweight SVG bar chart
const BarChart = ({ data, valueKey, labelKey, color = "#3b82f6", height = 160 }) => {
    if (!data?.length) return <p className="muted">No data</p>;
    const max = Math.max(...data.map(d => d[valueKey] || 0), 1);
    return (
        <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height, paddingTop: 20 }}>
            {data.map((d, i) => {
                const pct = ((d[valueKey] || 0) / max) * 100;
                return (
                    <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", height: "100%" }}>
                        <div style={{ fontSize: 10, color: "var(--muted)", marginBottom: 4 }}>{d[valueKey] || 0}</div>
                        <div
                            style={{
                                width: "100%",
                                borderRadius: "4px 4px 0 0",
                                background: color,
                                height: `${Math.max(pct, 2)}%`,
                                opacity: 0.85,
                                transition: "height 0.5s ease"
                            }}
                        />
                        <div style={{ fontSize: 9, color: "var(--muted)", marginTop: 4, textAlign: "center", lineHeight: 1.2 }}>
                            {String(d[labelKey] || "").slice(-5)}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

// Donut-style chart using CSS
const DonutChart = ({ data, colors }) => {
    const total = Object.values(data).reduce((s, v) => s + v, 0);
    if (!total) return <p className="muted">No data</p>;

    const keys = Object.keys(data);
    const defColors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#a855f7", "#06b6d4"];

    return (
        <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
            <div style={{ position: "relative", width: 120, height: 120, flexShrink: 0 }}>
                <svg viewBox="0 0 36 36" style={{ transform: "rotate(-90deg)", width: "100%", height: "100%" }}>
                    {(() => {
                        let offset = 0;
                        return keys.map((k, i) => {
                            const pct = ((data[k] || 0) / total) * 100;
                            const el = (
                                <circle
                                    key={k}
                                    cx="18" cy="18" r="15.9"
                                    fill="transparent"
                                    stroke={colors?.[k] || defColors[i % defColors.length]}
                                    strokeWidth="3.2"
                                    strokeDasharray={`${pct} ${100 - pct}`}
                                    strokeDashoffset={-offset}
                                />
                            );
                            offset += pct;
                            return el;
                        });
                    })()}
                </svg>
                <div style={{
                    position: "absolute", inset: 0,
                    display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center",
                    fontSize: 18, fontWeight: 800
                }}>
                    {total}
                </div>
            </div>

            <div style={{ flex: 1 }}>
                {keys.map((k, i) => (
                    <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <div style={{ width: 10, height: 10, borderRadius: 2, background: defColors[i % defColors.length] }} />
                            <span style={{ fontSize: 12, textTransform: "capitalize", color: "var(--text-2)" }}>{k}</span>
                        </div>
                        <span style={{ fontWeight: 700, fontSize: 13 }}>{data[k]}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

const AdminAnalytics = () => {
    const [overview, setOverview] = useState(null);
    const [donationStats, setDonationStats] = useState([]);
    const [rescueStatus, setRescueStatus] = useState({});
    const [alertsByType, setAlertsByType] = useState({});
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const [ov, ds, rs] = await Promise.all([
                api.get("/dashboard/overview"),
                api.get("/dashboard/donation-stats"),
                api.get("/dashboard/rescue-status"),
            ]);
            setOverview(ov.data);
            setDonationStats(ds.data || []);
            setRescueStatus(rs.data || {});
            // Fetch alerts and group by type
            const alerts = await api.get("/alerts").catch(() => ({ data: [] }));
            const alertsData = alerts.data?.alerts || alerts.data || [];
            const byType = alertsData.reduce((acc, a) => {
                acc[a.type] = (acc[a.type] || 0) + 1;
                return acc;
            }, {});
            setAlertsByType(byType);
        } catch { }
        setLoading(false);
    }, []);

    useEffect(() => { load(); }, [load]);

    if (loading) {
        return (
            <AdminLayout title="Advanced Analytics">
                <div className="loading-page"><div className="spinner" /></div>
            </AdminLayout>
        );
    }

    const kpis = [
        { label: "Total Alerts", value: overview?.totalAlerts ?? "—", icon: "🚨", color: "var(--danger)" },
        { label: "Active Alerts", value: overview?.activeAlerts ?? "—", icon: "⚡", color: "var(--warning)" },
        { label: "Active Rescue Teams", value: overview?.activeRescueTeams ?? "—", icon: "🚑", color: "var(--primary)" },
        { label: "Relief Camps", value: overview?.totalReliefCamps ?? "—", icon: "🏕", color: "var(--success)" },
        { label: "Total Sensors", value: overview?.totalSensors ?? "—", icon: "📡", color: "var(--cyan)" },
        { label: "Donations (₹)", value: overview?.totalDonationsAmount ? `₹${(overview.totalDonationsAmount / 1000).toFixed(0)}K` : "₹0", icon: "💰", color: "var(--orange)" },
    ];

    return (
        <AdminLayout title="Advanced Analytics" action={
            <button className="btn" onClick={load}>🔄 Refresh</button>
        }>
            {/* KPI Cards */}
            <div className="stats-grid" style={{ marginBottom: 24 }}>
                {kpis.map(k => (
                    <div key={k.label} className="stat-card" style={{ "--accent-color": k.color }}>
                        <div className="stat-icon">{k.icon}</div>
                        <div className="stat-value" style={{ color: k.color }}>{k.value}</div>
                        <div className="stat-label">{k.label}</div>
                    </div>
                ))}
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-2" style={{ marginBottom: 16 }}>
                <div className="chart-card">
                    <div className="chart-title">💰 Donations (Last 7 Days)</div>
                    <BarChart
                        data={donationStats}
                        valueKey="totalAmount"
                        labelKey="date"
                        color="#10b981"
                        height={160}
                    />
                </div>

                <div className="chart-card">
                    <div className="chart-title">🚑 Rescue Team Status Distribution</div>
                    <DonutChart data={rescueStatus} />
                </div>
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-2" style={{ marginBottom: 16 }}>
                <div className="chart-card">
                    <div className="chart-title">🚨 Alerts by Disaster Type</div>
                    {Object.keys(alertsByType).length > 0 ? (
                        <DonutChart data={alertsByType} />
                    ) : (
                        <p className="muted">No alert data available.</p>
                    )}
                </div>

                <div className="chart-card">
                    <div className="chart-title">📊 System Health Overview</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 8 }}>
                        {[
                            { label: "Alerts Active", val: overview?.activeAlerts || 0, max: Math.max(overview?.totalAlerts || 1, 1), color: "var(--danger)" },
                            { label: "Teams Deployed", val: overview?.activeRescueTeams || 0, max: 20, color: "var(--primary)" },
                            { label: "Camps Operational", val: overview?.totalReliefCamps || 0, max: Math.max(overview?.totalReliefCamps || 1, 1), color: "var(--success)" },
                        ].map(item => (
                            <div key={item.label}>
                                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                                    <span style={{ fontSize: 13, color: "var(--text-2)" }}>{item.label}</span>
                                    <span style={{ fontSize: 13, fontWeight: 700 }}>{item.val}</span>
                                </div>
                                <div style={{ height: 6, background: "var(--border)", borderRadius: 3, overflow: "hidden" }}>
                                    <div style={{
                                        height: "100%",
                                        width: `${Math.min((item.val / item.max) * 100, 100)}%`,
                                        background: item.color,
                                        borderRadius: 3
                                    }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Donation Data Table */}
            {donationStats.length > 0 && (
                <div className="card">
                    <div className="card-title" style={{ marginBottom: 12 }}>💰 Daily Donation Breakdown</div>
                    <div className="table-wrapper">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Total Amount (₹)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {donationStats.map((d, i) => (
                                    <tr key={i}>
                                        <td>{d.date}</td>
                                        <td style={{ fontWeight: 600, color: "var(--success)" }}>₹{(d.totalAmount || 0).toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
};

export default AdminAnalytics;
