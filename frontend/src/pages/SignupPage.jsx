import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { fetchInstitutions, createInstitution } from "../api/institutions";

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

// ORCID formatting helper
const formatOrcid = (val) => {
  const digits = val.replace(/[^0-9X]/gi, "").toUpperCase();
  const chunks = digits.match(/.{1,4}/g) || [];
  return chunks.join("-").slice(0, 19);
};

const SignupPage = () => {
  const navigate = useNavigate();
  const { signup: contextSignup } = useAuth();
  const [form, setForm] = useState({
    username: "",
    password: "",
    firstName: "",
    lastName: "",
    email: "",
    orcid: "",
    countryCode: "",
    institutionId: "",
    roleTitle: ""
  });
  
  const [institutions, setInstitutions] = useState([]);
  const [instInput, setInstInput] = useState("");
  const [instMatch, setInstMatch] = useState(null);
  const [newInstCountry, setNewInstCountry] = useState("");
  const [isCreatingInst, setIsCreatingInst] = useState(false);
  
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchInstitutions()
      .then(setInstitutions)
      .catch(() => setInstitutions([]));
  }, []);

  // Institution matching logic
  useEffect(() => {
    if (instInput.trim().length > 2) {
      const match = institutions.find(i => 
        i.INSTITUTION_NAME.toLowerCase().includes(instInput.toLowerCase())
      );
      setInstMatch(match || null);
    } else {
      setInstMatch(null);
    }
  }, [instInput, institutions]);

  const handleUpdate = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    
    try {
      let finalInstitutionId = form.institutionId;

      // Logic for new institution creation
      if (!finalInstitutionId && instInput.trim()) {
        if (!newInstCountry) {
          throw new Error("Please specify the country for the new institution.");
        }
        setIsCreatingInst(true);
        const newInst = await createInstitution(instInput, newInstCountry);
        finalInstitutionId = newInst.institutionId;
      }

      const signupData = { ...form, institutionId: finalInstitutionId ? Number(finalInstitutionId) : null };
      
      const result = await contextSignup(signupData);
      if (result.success) {
        navigate("/");
      } else {
        setError(result.message || "Signup failed. Please try again.");
      }
    } catch (err) {
      console.error("Signup error details:", err);
      // DISPLAY THE SPECIFIC MESSAGE FROM THE SERVER (e.g. "ORCID already exists")
      setError(err.message || "Failed to create account. Please try again.");
    } finally {
      setLoading(false);
      setIsCreatingInst(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", fontFamily: "'Inter', sans-serif", background: "#f8fafc" }}>
      {/* Left branding panel */}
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
          <p style={{ fontSize: "0.85rem", fontWeight: "600", color: "rgba(255,255,255,0.55)", margin: "0 0 1.5rem", letterSpacing: "0.04em", textTransform: "uppercase" }}>Author Registration</p>
          <p style={{ fontSize: "1rem", color: "rgba(255,255,255,0.72)", lineHeight: 1.75, margin: "0 0 2.5rem" }}>
            The Research Publication Management and Analytics System. Join our network of scholarly collaboration.
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "3rem 2.5rem", overflowY: "auto" }}>
        <div style={{ width: "100%", maxWidth: "480px" }}>
          <div style={{ marginBottom: "2rem" }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: "800", color: "#0f172a", margin: "0 0 0.4rem", letterSpacing: "-0.02em" }}>Author Registry</h2>
            <p style={{ fontSize: "0.95rem", color: "#64748b", margin: 0 }}>Create your account to manage your publications</p>
          </div>

          {error && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#dc2626", padding: "0.75rem 1rem", borderRadius: "0.625rem", fontSize: "0.875rem", marginBottom: "1.25rem", textAlign: "center" }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Step 1: Account */}
            <div style={{ marginBottom: "1.75rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", marginBottom: "1rem" }}>
                <div style={{ width: "22px", height: "22px", background: "linear-gradient(135deg,#4f46e5,#7c3aed)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.7rem", color: "white", fontWeight: "800", flexShrink: 0 }}>1</div>
                <span style={{ fontSize: "0.78rem", fontWeight: "700", color: "#4f46e5", textTransform: "uppercase", letterSpacing: "0.06em" }}>Account Details</span>
                <div style={{ flex: 1, height: "1px", background: "#e2e8f0" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={labelStyle}>Username</label>
                  <input required type="text" placeholder="e.g. jdoe2024" style={inputBase}
                    value={form.username} onChange={(e) => handleUpdate("username", e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>Password</label>
                  <input required type="password" placeholder="Min. 8 characters" style={inputBase}
                    value={form.password} onChange={(e) => handleUpdate("password", e.target.value)} />
                </div>
              </div>
            </div>

            {/* Step 2: Researcher Profile */}
            <div style={{ marginBottom: "1.75rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", marginBottom: "1rem" }}>
                <div style={{ width: "22px", height: "22px", background: "linear-gradient(135deg,#4f46e5,#7c3aed)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.7rem", color: "white", fontWeight: "800", flexShrink: 0 }}>2</div>
                <span style={{ fontSize: "0.78rem", fontWeight: "700", color: "#4f46e5", textTransform: "uppercase", letterSpacing: "0.06em" }}>Researcher Profile</span>
                <div style={{ flex: 1, height: "1px", background: "#e2e8f0" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={labelStyle}>First Name</label>
                  <input required type="text" placeholder="John" style={inputBase}
                    value={form.firstName} onChange={(e) => handleUpdate("firstName", e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>Last Name</label>
                  <input required type="text" placeholder="Doe" style={inputBase}
                    value={form.lastName} onChange={(e) => handleUpdate("lastName", e.target.value)} />
                </div>
                <div className="full-width" style={{ gridColumn: "span 2" }}>
                  <label style={labelStyle}>Email Address</label>
                  <input required type="email" placeholder="john@university.edu" style={inputBase}
                    value={form.email} onChange={(e) => handleUpdate("email", e.target.value)} />
                </div>
                <div>
                  <label style={labelStyle}>ORCID</label>
                  <input type="text" placeholder="0000-0000-0000-0000" style={inputBase}
                    value={form.orcid} onChange={(e) => handleUpdate("orcid", formatOrcid(e.target.value))} />
                </div>
                <div>
                  <label style={labelStyle}>Your Country Code</label>
                  <input required maxLength={2} type="text" placeholder="e.g. IN, US" style={inputBase}
                    value={form.countryCode} onChange={(e) => handleUpdate("countryCode", e.target.value.toUpperCase())} />
                </div>
              </div>
            </div>

            {/* Step 3: Affiliation */}
            <div style={{ marginBottom: "2rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", marginBottom: "1rem" }}>
                <div style={{ width: "22px", height: "22px", background: "linear-gradient(135deg,#4f46e5,#7c3aed)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.7rem", color: "white", fontWeight: "800", flexShrink: 0 }}>3</div>
                <span style={{ fontSize: "0.78rem", fontWeight: "700", color: "#4f46e5", textTransform: "uppercase", letterSpacing: "0.06em" }}>Affiliation</span>
                <div style={{ flex: 1, height: "1px", background: "#e2e8f0" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1rem" }}>
                <div>
                  <label style={labelStyle}>Institution Name</label>
                  <input 
                    type="text" 
                    placeholder="Search or type your institution..." 
                    style={inputBase}
                    list="institution-list"
                    value={instInput}
                    onChange={(e) => {
                      setInstInput(e.target.value);
                      handleUpdate("institutionId", ""); // Reset ID if typing
                    }}
                  />
                  <datalist id="institution-list">
                    {institutions.map(inst => (
                      <option key={inst.INSTITUTION_ID} value={inst.INSTITUTION_NAME} />
                    ))}
                  </datalist>

                  {instMatch && !form.institutionId && (
                    <div style={{ marginTop: "0.5rem", padding: "0.5rem", background: "#ecfdf5", border: "1px solid #10b981", borderRadius: "0.5rem", fontSize: "0.85rem", color: "#065f46" }}>
                      ✨ Did you mean <strong>{instMatch.INSTITUTION_NAME}</strong>? 
                      <button 
                        type="button"
                        onClick={() => {
                          handleUpdate("institutionId", instMatch.INSTITUTION_ID);
                          setInstInput(instMatch.INSTITUTION_NAME);
                        }}
                        style={{ marginLeft: "0.5rem", background: "#10b981", color: "white", border: "none", borderRadius: "4px", padding: "2px 8px", cursor: "pointer", fontWeight: "bold" }}
                      >
                        Yes
                      </button>
                    </div>
                  )}

                  {instInput.trim() && !instMatch && !form.institutionId && (
                    <div style={{ marginTop: "0.5rem", padding: "0.75rem", background: "#eff6ff", border: "1px solid #3b82f6", borderRadius: "0.5rem", fontSize: "0.85rem", color: "#1e40af" }}>
                      🚀 <strong>New Institution detected!</strong> Please provide its country code:
                      <input 
                        required 
                        maxLength={2} 
                        type="text" 
                        placeholder="Inst. Country Code (e.g. IN)" 
                        style={{ ...inputBase, marginTop: "0.5rem", padding: "0.5rem" }}
                        value={newInstCountry}
                        onChange={(e) => setNewInstCountry(e.target.value.toUpperCase())}
                      />
                    </div>
                  )}
                </div>
                <div>
                  <label style={labelStyle}>Role Title (e.g. Professor, Student)</label>
                  <input type="text" placeholder="Your role/title" style={inputBase}
                    value={form.roleTitle} onChange={(e) => handleUpdate("roleTitle", e.target.value)} />
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} style={{
              width: "100%", padding: "0.85rem",
              background: loading ? "#a5b4fc" : "linear-gradient(135deg, #4f46e5, #7c3aed)",
              color: "white", border: "none", borderRadius: "0.625rem",
              fontWeight: "800", fontSize: "0.95rem", cursor: loading ? "not-allowed" : "pointer",
              boxShadow: loading ? "none" : "0 4px 16px rgba(99,102,241,0.3)",
              transition: "all 0.2s", fontFamily: "inherit",
            }}>
              {isCreatingInst ? "Creating Institution..." : loading ? "Registering..." : "Complete Registration"}
            </button>
          </form>

          <p style={{ textAlign: "center", fontSize: "0.875rem", color: "#64748b", marginTop: "1.5rem" }}>
            Already have an account?{" "}
            <Link to="/login" style={{ fontWeight: "700", color: "#4f46e5", textDecoration: "none" }}>Sign in here →</Link>
          </p>
        </div>
      </div>

      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap'); input::placeholder { color: #94a3b8; }`}</style>
    </div>
  );
};

export default SignupPage;

