import PublicNavbar from "../../components/PublicNavbar.jsx";

const PublicLayout = ({ children }) => {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <PublicNavbar />
      <main className="public-page" style={{ flex: 1 }}>
        {children}
      </main>
      <footer style={{
        background: "var(--panel)",
        borderTop: "1px solid var(--border)",
        padding: "20px 24px",
        textAlign: "center",
        color: "var(--muted)",
        fontSize: "12px"
      }}>
        <p>© 2026 Disaster Management System — Emergency Response Platform</p>
        <p style={{ marginTop: "4px" }}>
          For emergencies, call <strong style={{ color: "var(--danger)" }}>112</strong> immediately.
        </p>
      </footer>
    </div>
  );
};

export default PublicLayout;
