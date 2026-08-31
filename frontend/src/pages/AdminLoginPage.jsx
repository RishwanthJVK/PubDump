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

const AdminLoginPage = () => {
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminError, setAdminError] = useState("");
  const [adminLoading, setAdminLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAdminError("");
    setAdminLoading(true);
    const result = await login(adminUsername, adminPassword);
    if (result.success) {
      if (result.role !== "ADMIN") {
        setAdminError("This account does not have admin privileges.");
        setAdminLoading(false);
        return;
      }
      navigate("/");
    } else {
      setAdminError(result.message || "Invalid admin credentials.");
    }
    setAdminLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: "'Inter', sans-serif", background: "#f8fafc" }}>
      {/* Left panel */}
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

        <div style={{ position: "relative", zIndex: 1 }}>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "900", color: "white", lineHeight: 1.15, margin: "0 0 0.5rem", letterSpacing: "-0.03em" }}>PubDump</h1>
          <p style={{ fontSize: "0.85rem", fontWeight: "600", color: "rgba(255,255,255,0.55)", margin: "0 0 1.5rem", letterSpacing: "0.04em", textTransform: "uppercase" }}>Admin Access</p>
          <p style={{ fontSize: "1rem", color: "rgba(255,255,255,0.72)", lineHeight: 1.75, margin: "0 0 2.5rem" }}>
            Restricted to system administrators. Manage users, view analytics, and oversee all platform activity.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
            {["Manage all user accounts", "View platform analytics", "Search & browse all publications"].map(item => (
              <div key={item} style={{ display: "flex", alignItems: "center", gap: "0.625rem", color: "rgba(255,255,255,0.85)", fontSize: "0.9rem" }}>
                <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "rgba(255,255,255,0.55)", flexShrink: 0 }} />
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "3rem 2.5rem" }}>
        <div style={{ width: "100%", maxWidth: "400px" }}>
          <div style={{ marginBottom: "2.5rem" }}>
            <h2 style={{ fontSize: "1.875rem", fontWeight: "800", color: "#0f172a", margin: "0 0 0.5rem", letterSpacing: "-0.02em" }}>Admin Portal</h2>
            <p style={{ fontSize: "0.95rem", color: "#64748b", margin: 0 }}>Restricted access — admin credentials required</p>
          </div>

          {adminError && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", padding: "0.75rem 1rem", borderRadius: "0.625rem", fontSize: "0.875rem", marginBottom: "1.25rem", textAlign: "center" }}>
              {adminError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div>
              <label style={labelStyle}>Admin Username</label>
              <input id="admin-username" type="text" required placeholder="Enter admin username"
                value={adminUsername} onChange={(e) => setAdminUsername(e.target.value)} style={inputBase} />
            </div>
            <div>
              <label style={labelStyle}>Admin Password</label>
              <input id="admin-password" type="password" required placeholder="Enter admin password"
                value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} style={inputBase} />
            </div>
            <button type="submit" disabled={adminLoading} style={{
              width: "100%", padding: "0.8rem",
              background: adminLoading ? "#a5b4fc" : "linear-gradient(135deg, #4f46e5, #7c3aed)",
              color: "white", border: "none", borderRadius: "0.625rem",
              fontWeight: "800", fontSize: "0.95rem", cursor: adminLoading ? "not-allowed" : "pointer",
              boxShadow: adminLoading ? "none" : "0 4px 14px rgba(99,102,241,0.35)",
              transition: "all 0.2s", fontFamily: "inherit",
            }}>
              {adminLoading ? "Verifying..." : "Access Admin Panel"}
            </button>
          </form>

          <p style={{ textAlign: "center", fontSize: "0.875rem", color: "#64748b", marginTop: "1.75rem" }}>
            <Link to="/login" style={{ fontWeight: "700", color: "#4f46e5", textDecoration: "none" }}>← Back to Author Login</Link>
          </p>
        </div>
      </div>

      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap'); input::placeholder { color: #94a3b8; }`}</style>
    </div>
  );
};

export default AdminLoginPage;
