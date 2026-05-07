import { useState, useEffect, useCallback } from "react";
import PublicLayout from "../../modules/public/PublicLayout.jsx";
import api from "../../api/axios.js";

const DisasterMap = () => {
    const [mapData, setMapData] = useState({ alerts: [], teams: [], camps: [], reports: [] });
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
    const [selected, setSelected] = useState(null);

    const load = useCallback(async () => {
        try {
            const [alerts, camps, reports] = await Promise.all([
                api.get("/alerts").catch(() => ({ data: [] })),
                api.get("/relief-camps").catch(() => ({ data: [] })),
                api.get("/reports/verified").catch(() => ({ data: [] })),
            ]);
            setMapData({
                alerts: alerts.data?.alerts || alerts.data || [],
                teams: [],
                camps: camps.data || [],
                reports: reports.data || [],
            });
        } catch {
            // Use demo data if API fails
            setMapData({
                alerts: [
                    { _id: "1", title: "Flood Warning", type: "flood", severity: "high", location: { coordinates: { lat: 28.6, lng: 77.2 } } },
                    { _id: "2", title: "Fire Alert", type: "fire", severity: "critical", location: { coordinates: { lat: 19.1, lng: 73.1 } } },
                ],
                teams: [],
                camps: [
                    { _id: "3", name: "Central Relief Camp", location: { coordinates: { lat: 28.7, lng: 77.1 } } },
                ],
                reports: [],
            });
        }
        setLoading(false);
    }, []);

    useEffect(() => { load(); }, [load]);

    // Generate pseudo random positions spread across map (scaled 5-95%)
    const getPosition = (item, index, total) => {
        const seed = item._id ? item._id.toString().split("").reduce((a, c) => a + c.charCodeAt(0), 0) : index;
        const lat = item.location?.coordinates?.lat;
        const lng = item.location?.coordinates?.lng;

        if (lat && lng) {
            // Scale lat (8-37 India) → y: 5-90%, lng (68-97 India) → x: 5-90%
            const x = Math.round(((lng - 68) / 29) * 85 + 5);
            const y = Math.round((1 - (lat - 8) / 29) * 85 + 5);
            return { left: `${Math.min(90, Math.max(5, x))}%`, top: `${Math.min(90, Math.max(5, y))}%` };
        }

        const x = ((seed * 37) % 80) + 5;
        const y = ((seed * 53) % 80) + 5;
        return { left: `${x}%`, top: `${y}%` };
    };

    const allItems = [
        ...mapData.alerts.map(a => ({ ...a, _type: "alert" })),
        ...mapData.camps.map(c => ({ ...c, _type: "camp" })),
        ...mapData.reports.map(r => ({ ...r, _type: "report" })),
    ];

    const filtered = filter === "all" ? allItems : allItems.filter(i => i._type === filter);

    return (
        <PublicLayout>
            <div style={{ marginBottom: 20 }}>
                <h1 style={{ fontSize: 26, fontWeight: 800 }}>🗺 Live Disaster Map</h1>
                <p style={{ color: "var(--text-2)", marginTop: 6 }}>
                    Real-time view of disaster zones, rescue teams, and relief camps across the region.
                </p>
            </div>

            {/* Filter Buttons */}
            <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
                {[
                    { key: "all", label: "All", icon: "🌐" },
                    { key: "alert", label: "Alerts", icon: "🚨" },
                    { key: "camp", label: "Relief Camps", icon: "🏕" },
                    { key: "report", label: "Reports", icon: "📋" },
                ].map(f => (
                    <button
                        key={f.key}
                        className={`btn ${filter === f.key ? "btn-primary" : ""}`}
                        onClick={() => setFilter(f.key)}
                    >
                        {f.icon} {f.label}
                    </button>
                ))}
                <button className="btn" onClick={load} style={{ marginLeft: "auto" }}>🔄 Refresh</button>
            </div>

            {/* Live Map */}
            <div className="map-box" style={{ height: 450 }}>
                <div className="map-grid" />

                {loading ? (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--muted)" }}>
                        <div className="spinner" />
                    </div>
                ) : (
                    <>
                        {/* India outline labels */}
                        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", color: "rgba(148,163,184,0.08)", fontSize: 80, fontWeight: 900, userSelect: "none", pointerEvents: "none" }}>
                            INDIA
                        </div>

                        {filtered.map((item, i) => {
                            const pos = getPosition(item, i, filtered.length);
                            const type = item._type;
                            return (
                                <div
                                    key={item._id || i}
                                    className={`map-marker ${type}`}
                                    style={{ ...pos, position: "absolute" }}
                                    onClick={() => setSelected(item)}
                                    title={item.title || item.name}
                                >
                                    <div className="map-marker-dot" />
                                    <div className="map-marker-label">
                                        {type === "alert" ? "🚨" : type === "camp" ? "🏕" : "📋"}{" "}
                                        {(item.title || item.name || "Unknown").slice(0, 16)}
                                    </div>
                                </div>
                            );
                        })}
                    </>
                )}

                {/* Legend */}
                <div className="map-legend">
                    <div className="map-legend-item">
                        <div className="map-legend-dot" style={{ background: "var(--danger)" }} />
                        Alerts ({mapData.alerts.length})
                    </div>
                    <div className="map-legend-item">
                        <div className="map-legend-dot" style={{ background: "var(--success)" }} />
                        Camps ({mapData.camps.length})
                    </div>
                    <div className="map-legend-item">
                        <div className="map-legend-dot" style={{ background: "var(--warning)" }} />
                        Reports ({mapData.reports.length})
                    </div>
                </div>
            </div>

            {/* Detail Panel */}
            {selected && (
                <div className="card" style={{ marginTop: 16, border: "1px solid var(--border-2)", background: "var(--panel-2)", position: "relative" }}>
                    <button
                        className="btn-icon"
                        onClick={() => setSelected(null)}
                        style={{ position: "absolute", right: 16, top: 16, fontSize: 12 }}
                    >
                        ✕
                    </button>
                    <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 6 }}>
                        {selected._type === "alert" ? "🚨 Active Alert" : selected._type === "camp" ? "🏕 Relief Camp" : "📋 User Report"}
                    </div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>
                        {selected.title || selected.name}
                    </h3>
                    {selected.description && <p style={{ color: "var(--text-2)", fontSize: 13 }}>{selected.description}</p>}
                    {selected.severity && (
                        <span className={`badge badge-${selected.severity} mt-8`}>{selected.severity}</span>
                    )}
                    {selected.type && (
                        <span className={`badge badge-muted mt-8`} style={{ marginLeft: 6 }}>{selected.type}</span>
                    )}
                    {selected.location?.city && (
                        <p className="muted mt-8">📍 {selected.location.city}, {selected.location.state}</p>
                    )}
                </div>
            )}

            {/* Stats Row */}
            <div className="grid grid-3" style={{ marginTop: 20 }}>
                <div className="card" style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 24, fontWeight: 800, color: "var(--danger)" }}>{mapData.alerts.length}</div>
                    <div className="muted">Active Alerts</div>
                </div>
                <div className="card" style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 24, fontWeight: 800, color: "var(--success)" }}>{mapData.camps.length}</div>
                    <div className="muted">Relief Camps</div>
                </div>
                <div className="card" style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 24, fontWeight: 800, color: "var(--warning)" }}>{mapData.reports.length}</div>
                    <div className="muted">Verified Reports</div>
                </div>
            </div>
        </PublicLayout>
    );
};

export default DisasterMap;
