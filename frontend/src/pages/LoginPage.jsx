import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const inputBase = {
  width: "100%",
  padding: "0.75rem 1rem",
  border: "1.5px solid #e2e8f0",
  borderRadius: "0.625rem",
  fontSize: "0.95rem",
  color: "#1e293b",
  background: "#f8fafc",
  outline: "none",
  boxSizing: "border-box",
  transition: "border-color 0.2s",
  fontFamily: "inherit",
};

const labelStyle = {
  display: "block",
  fontSize: "0.78rem",
  fontWeight: "700",
  color: "#64748b",
  marginBottom: "0.35rem",
  letterSpacing: "0.04em",
  textTransform: "uppercase",
};

const LeftPanel = () => (
  <div style={{
    flex: "0 0 45%",
    background: "linear-gradient(160deg, #4f46e5 0%, #7c3aed 100%)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    padding: "4rem 3.5rem",
    position: "relative",
    overflow: "hidden",
    minHeight: "100vh",
  }}>
    <div style={{ position: "absolute", top: "-60px", right: "-60px", width: "280px", height: "280px", borderRadius: "50%", background: "rgba(255,255,255,0.07)" }} />
    <div style={{ position: "absolute", bottom: "-40px", left: "-40px", width: "200px", height: "200px", borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />
    <div style={{ position: "absolute", bottom: "30%", right: "-20px", width: "120px", height: "120px", borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />

    <div style={{ position: "relative", zIndex: 1 }}>
      <h1 style={{ fontSize: "2.5rem", fontWeight: "900", color: "white", lineHeight: 1.15, margin: "0 0 0.5rem", letterSpacing: "-0.03em" }}>PubDump</h1>
      <p style={{ fontSize: "0.85rem", fontWeight: "600", color: "rgba(255,255,255,0.55)", margin: "0 0 1.5rem", letterSpacing: "0.04em", textTransform: "uppercase" }}>Research Publication Management</p>
      <p style={{ fontSize: "1rem", color: "rgba(255,255,255,0.72)", lineHeight: 1.75, margin: "0 0 2.5rem" }}>
        A publication management platform built on Oracle with normalized data design, PL/SQL analytics, and a Spring Boot REST API.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
        {["Manage publications & co-authors", "Analytics & citation graphs", "Role-based access control"].map(item => (
          <div key={item} style={{ display: "flex", alignItems: "center", gap: "0.625rem", color: "rgba(255,255,255,0.85)", fontSize: "0.9rem" }}>
            <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "rgba(255,255,255,0.55)", flexShrink: 0 }} />
            {item}
          </div>
        ))}
      </div>
    </div>
  </div>
);

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const result = await login(username, password);
    if (result.success) {
      navigate("/");
    } else {
      setError(result.message || "Invalid credentials. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: "'Inter', sans-serif", background: "#f8fafc" }}>
      <LeftPanel />

      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "3rem 2.5rem" }}>
        <div style={{ width: "100%", maxWidth: "400px" }}>
          <div style={{ marginBottom: "2.5rem" }}>
            <h2 style={{ fontSize: "1.875rem", fontWeight: "800", color: "#0f172a", margin: "0 0 0.5rem", letterSpacing: "-0.02em" }}>Welcome back</h2>
            <p style={{ fontSize: "0.95rem", color: "#64748b", margin: 0 }}>Sign in to your research portal</p>
          </div>

          {error && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", padding: "0.75rem 1rem", borderRadius: "0.625rem", fontSize: "0.875rem", marginBottom: "1.25rem", textAlign: "center" }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div>
              <label htmlFor="username" style={labelStyle}>Username</label>
              <input id="username" type="text" required placeholder="Enter your username"
                value={username} onChange={(e) => setUsername(e.target.value)} style={inputBase} />
            </div>
            <div>
              <label htmlFor="password" style={labelStyle}>Password</label>
              <input id="password" type="password" required placeholder="Enter your password"
                value={password} onChange={(e) => setPassword(e.target.value)} style={inputBase} />
            </div>
            <button type="submit" disabled={loading} style={{
              width: "100%", padding: "0.8rem",
              background: loading ? "#a5b4fc" : "linear-gradient(135deg, #4f46e5, #7c3aed)",
              color: "white", border: "none", borderRadius: "0.625rem",
              fontWeight: "800", fontSize: "0.95rem", cursor: loading ? "not-allowed" : "pointer",
              boxShadow: loading ? "none" : "0 4px 14px rgba(99,102,241,0.35)",
              transition: "all 0.2s", fontFamily: "inherit",
            }}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", margin: "1.75rem 0" }}>
            <div style={{ flex: 1, height: "1px", background: "#e2e8f0" }} />
            <span style={{ fontSize: "0.75rem", color: "#94a3b8", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>or</span>
            <div style={{ flex: 1, height: "1px", background: "#e2e8f0" }} />
          </div>

          <button
            onClick={() => navigate("/admin-login")}
            style={{
              width: "100%", padding: "0.75rem",
              background: "transparent", color: "#7c3aed",
              border: "2px solid #7c3aed", borderRadius: "0.625rem",
              fontWeight: "700", fontSize: "0.9rem", cursor: "pointer",
              transition: "all 0.2s", fontFamily: "inherit",
            }}
            onMouseOver={(e) => { e.currentTarget.style.background = "#7c3aed"; e.currentTarget.style.color = "white"; }}
            onMouseOut={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#7c3aed"; }}
          >
            Login as Admin
          </button>

          <p style={{ textAlign: "center", fontSize: "0.875rem", color: "#64748b", marginTop: "1.75rem" }}>
            Don't have an account?{" "}
            <Link to="/signup" style={{ fontWeight: "700", color: "#4f46e5", textDecoration: "none" }}>Create one now</Link>
          </p>
        </div>
      </div>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap'); input::placeholder { color: #94a3b8; }`}</style>
    </div>
  );
};

export default LoginPage;
