import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const publicNavLinks = [
  { path: "/", label: "Home", icon: "🏠", end: true },
  { path: "/alerts", label: "Alerts", icon: "🚨" },
  { path: "/map", label: "Live Map", icon: "🗺" },
  { path: "/risk", label: "Risk Zones", icon: "⚠️" },
  { path: "/camps", label: "Relief Camps", icon: "🏕" },
  { path: "/donate", label: "Donate", icon: "💙" },
  { path: "/transparency", label: "Transparency", icon: "🔍" },
  { path: "/request-help", label: "Get Help", icon: "📞" },
];

const PublicNavbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="public-header">
      <div className="public-header-inner">
        <Link to="/" className="public-brand">
          <div className="public-brand-logo">⚡</div>
          <span className="public-brand-text">DisasterMS</span>
        </Link>

        <nav className="public-nav">
          {publicNavLinks.map(link => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.end}
              className={({ isActive }) =>
                `public-nav-link ${isActive ? "active" : ""}`
              }
            >
              {link.icon} {link.label}
            </NavLink>
          ))}
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
          {user ? (
            <>
              {user.role === "admin" && (
                <Link to="/admin" className="btn btn-primary btn-sm">
                  Admin Panel
                </Link>
              )}
              <Link to="/user/dashboard" className="btn btn-sm">
                👤 {user.name?.split(" ")[0]}
              </Link>
              <button
                className="btn btn-sm"
                onClick={() => { logout(); navigate("/login"); }}
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">
              🔐 Sign In
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div
          style={{
            padding: "12px",
            borderTop: "1px solid var(--border)",
            display: "flex",
            flexDirection: "column",
            gap: "4px"
          }}
        >
          {publicNavLinks.map(link => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.end}
              className={({ isActive }) =>
                `public-nav-link ${isActive ? "active" : ""}`
              }
              onClick={() => setMenuOpen(false)}
              style={{ display: "block" }}
            >
              {link.icon} {link.label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  );
};

export default PublicNavbar;
