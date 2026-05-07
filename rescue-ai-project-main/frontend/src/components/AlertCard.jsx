const severityColors = {
  low: { bg: "rgba(16,185,129,0.08)", border: "rgba(16,185,129,0.25)", text: "var(--success)", badge: "badge-success" },
  medium: { bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.25)", text: "var(--warning)", badge: "badge-warning" },
  high: { bg: "rgba(239,68,68,0.08)", border: "rgba(239,68,68,0.25)", text: "var(--danger)", badge: "badge-danger" },
  critical: { bg: "rgba(239,68,68,0.15)", border: "rgba(239,68,68,0.4)", text: "var(--danger)", badge: "badge-danger" },
};

const typeIcons = {
  flood: "🌊", earthquake: "🌍", fire: "🔥", cyclone: "🌀",
  landslide: "⛰", gas: "☢", drought: "☀", other: "⚠",
};

const AlertCard = ({ alert }) => {
  const sev = (alert.severity || "low").toLowerCase();
  const colors = severityColors[sev] || severityColors.low;
  const title = alert.title || alert.zoneName || "Alert";
  const details = alert.description || alert.message || "No description";
  const typeIcon = typeIcons[alert.type] || "⚠";

  return (
    <div
      className="card"
      style={{
        marginBottom: 10,
        borderLeft: `4px solid ${colors.text}`,
        background: colors.bg,
        borderColor: colors.border,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span>{typeIcon}</span>
            <span style={{ fontWeight: 700, fontSize: 14 }}>{title}</span>
          </div>
          <div className="muted">{details}</div>
          {alert.location?.city && (
            <div className="muted mt-4">📍 {alert.location.city}, {alert.location.state}</div>
          )}
          {alert.instructions?.length > 0 && (
            <ul className="muted" style={{ marginTop: 6, paddingLeft: 16 }}>
              {alert.instructions.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, flexShrink: 0 }}>
          <span className={`badge ${colors.badge}`}>
            {sev.toUpperCase()}
          </span>
          {alert.type && (
            <span className="badge badge-muted">{alert.type}</span>
          )}
          {alert.createdAt && (
            <span className="muted" style={{ fontSize: 11 }}>
              {new Date(alert.createdAt).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default AlertCard;
