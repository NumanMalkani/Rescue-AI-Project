import { Link } from "react-router-dom";
import PublicLayout from "../../modules/public/PublicLayout.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

const features = [
  {
    icon: "🚨",
    title: "Live Disaster Alerts",
    desc: "Real-time alerts for floods, earthquakes, fires, and more. Stay informed and stay safe.",
    path: "/alerts",
    color: "var(--danger)",
  },
  {
    icon: "🗺",
    title: "Interactive Disaster Map",
    desc: "View disaster zones, rescue teams, and relief camps on a live interactive map.",
    path: "/map",
    color: "var(--primary)",
  },
  {
    icon: "📋",
    title: "Report a Disaster",
    desc: "Spotted a disaster? Report it with photos, GPS location, and descriptions.",
    path: "/report-disaster",
    color: "var(--warning)",
  },
  {
    icon: "🆘",
    title: "SOS Emergency Button",
    desc: "One-tap SOS that sends your GPS location directly to rescue teams.",
    path: "/sos",
    color: "var(--sos)",
  },
  {
    icon: "🏕",
    title: "Find Relief Camps",
    desc: "Locate nearby camps for shelter, food, water, and medical assistance.",
    path: "/camps",
    color: "var(--success)",
  },
  {
    icon: "💙",
    title: "Donate & Support",
    desc: "Contribute money or essential supplies to active disaster relief operations.",
    path: "/donate",
    color: "var(--cyan)",
  },
  {
    icon: "🤝",
    title: "Volunteer",
    desc: "Register as a volunteer and be part of the emergency response network.",
    path: "/volunteer",
    color: "var(--purple)",
  },
  {
    icon: "🔍",
    title: "Donation Transparency",
    desc: "Full public record of all donations — who donated, how much, and where it went.",
    path: "/transparency",
    color: "var(--orange)",
  },
];

const stats = [
  { icon: "🚑", value: "500+", label: "Rescue Operations" },
  { icon: "🏕", value: "120+", label: "Relief Camps" },
  { icon: "💰", value: "₹2.4Cr+", label: "Donations Raised" },
  { icon: "🤝", value: "1,800+", label: "Volunteers" },
];

const PublicHome = () => {
  const { user } = useAuth();

  return (
    <PublicLayout>
      {/* Hero */}
      <div className="hero">
        <div className="hero-badge">
          <span>🟢</span> System Operational — Real-time monitoring active
        </div>
        <h1>India's Smart Disaster<br />Management Platform</h1>
        <p>
          A unified command center connecting citizens, rescue teams, volunteers, and relief organizations
          to respond to disasters faster, smarter, and more transparently.
        </p>
        <div className="hero-actions">
          <Link to="/request-help" className="btn btn-danger btn-lg">
            🆘 Request Emergency Help
          </Link>
          {user ? (
            <Link to="/user/dashboard" className="btn btn-lg">
              👤 My Dashboard
            </Link>
          ) : (
            <Link to="/login" className="btn btn-lg">
              🔐 Sign In / Register
            </Link>
          )}
        </div>
      </div>

      {/* Stats bar */}
      <div
        className="card"
        style={{
          background: "linear-gradient(135deg, var(--panel-2), var(--panel))",
          marginBottom: "32px"
        }}
      >
        <div className="grid grid-4">
          {stats.map(s => (
            <div key={s.label} style={{ textAlign: "center", padding: "12px" }}>
              <div style={{ fontSize: "28px", marginBottom: "6px" }}>{s.icon}</div>
              <div style={{ fontSize: "22px", fontWeight: "800", color: "var(--primary)" }}>{s.value}</div>
              <div style={{ fontSize: "12px", color: "var(--muted)", marginTop: "2px" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features Grid */}
      <div style={{ marginBottom: "16px" }}>
        <h2 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "4px" }}>
          Platform Features
        </h2>
        <p style={{ color: "var(--muted)", fontSize: "13px", marginBottom: "20px" }}>
          Everything you need during a disaster situation
        </p>
        <div className="grid grid-4" style={{ gap: "14px" }}>
          {features.map(f => (
            <Link
              to={f.path}
              key={f.title}
              className="feature-card"
              style={{ "--card-color": f.color, textDecoration: "none" }}
            >
              <div className="feature-card-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
              <div style={{ marginTop: "12px", fontSize: "12px", color: f.color }}>
                Learn more →
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Emergency banner */}
      <div
        className="card"
        style={{
          background: "linear-gradient(135deg, rgba(239,68,68,0.1), rgba(255,45,85,0.05))",
          border: "1px solid rgba(239,68,68,0.3)",
          marginTop: "24px",
          textAlign: "center",
          padding: "32px",
        }}
      >
        <div style={{ fontSize: "40px", marginBottom: "12px" }}>🆘</div>
        <h2 style={{ fontSize: "22px", fontWeight: "800", marginBottom: "8px" }}>
          In a Life-Threatening Emergency?
        </h2>
        <p style={{ color: "var(--text-2)", marginBottom: "20px" }}>
          Call <strong style={{ color: "var(--danger)", fontSize: "20px" }}>112</strong> immediately or use our SOS system to alert rescue teams with your GPS location.
        </p>
        <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
          <Link to="/sos" className="btn btn-danger btn-lg">
            🆘 Activate SOS
          </Link>
          <Link to="/request-help" className="btn btn-lg">
            📞 Request Help
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
};

export default PublicHome;
