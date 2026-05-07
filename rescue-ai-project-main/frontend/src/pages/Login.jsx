import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/axios.js";

const Login = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login"); // login | register
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [registering, setRegistering] = useState(false);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleLogin = async e => {
    e.preventDefault();
    setError("");
    const result = await login({ email: form.email, password: form.password });
    if (result.ok) {
      const role = result.user?.role;
      if (role === "admin") navigate("/admin");
      else navigate("/user/dashboard");
    } else {
      setError(result.message);
    }
  };

  const handleRegister = async e => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      setError("All fields are required.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setRegistering(true);
    setError("");
    try {
      await api.post("/auth/register", {
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
      });
      setSuccess("✅ Account created! Please sign in.");
      setMode("login");
      setForm(f => ({ ...f, name: "", password: "", phone: "" }));
    } catch (err) {
      setError(err?.response?.data?.message || "Registration failed.");
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "radial-gradient(ellipse at 30% 40%, rgba(59,130,246,0.12), transparent 60%), var(--bg)",
      padding: 16
    }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        {/* Brand */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            width: 56, height: 56,
            background: "linear-gradient(135deg, var(--primary), var(--cyan))",
            borderRadius: 16, display: "flex", alignItems: "center",
            justifyContent: "center", fontSize: 26, margin: "0 auto 12px"
          }}>
            ⚡
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>DisasterMS</h1>
          <p style={{ color: "var(--muted)", fontSize: 13 }}>Emergency Management System</p>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: 28 }}>
          {/* Tabs */}
          <div style={{ display: "flex", gap: 0, marginBottom: 24, background: "var(--panel-2)", borderRadius: 10, padding: 4 }}>
            <button
              className={`btn btn-sm ${mode === "login" ? "btn-primary" : ""}`}
              style={{ flex: 1, border: "none", borderRadius: 8, justifyContent: "center" }}
              onClick={() => { setMode("login"); setError(""); setSuccess(""); }}
            >
              Sign In
            </button>
            <button
              className={`btn btn-sm ${mode === "register" ? "btn-primary" : ""}`}
              style={{ flex: 1, border: "none", borderRadius: 8, justifyContent: "center" }}
              onClick={() => { setMode("register"); setError(""); setSuccess(""); }}
            >
              Register
            </button>
          </div>

          {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}
          {success && <div className="alert alert-success" style={{ marginBottom: 16 }}>{success}</div>}

          {mode === "login" ? (
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  className="input"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  className="input"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
              </div>
              <button
                className="btn btn-primary btn-lg"
                type="submit"
                disabled={loading}
                style={{ width: "100%", justifyContent: "center", marginTop: 4 }}
              >
                {loading ? "Signing in..." : "🔐 Sign In"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  className="input"
                  name="name"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input
                  className="input"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  className="input"
                  name="phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password *</label>
                <input
                  className="input"
                  name="password"
                  type="password"
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                />
              </div>
              <button
                className="btn btn-primary btn-lg"
                type="submit"
                disabled={registering}
                style={{ width: "100%", justifyContent: "center", marginTop: 4 }}
              >
                {registering ? "Creating account..." : "🚀 Create Account"}
              </button>
            </form>
          )}
        </div>

        <div style={{ textAlign: "center", marginTop: 16 }}>
          <Link to="/" style={{ color: "var(--muted)", fontSize: 12 }}>
            ← Back to Public Portal
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
