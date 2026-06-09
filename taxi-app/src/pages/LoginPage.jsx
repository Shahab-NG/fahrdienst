import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username.trim(), password);
    } catch (err) {
      setError(err.message || "Anmeldefehler");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#0f172a",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Inter', system-ui, sans-serif",
    }}>
      <div style={{ width: "100%", maxWidth: 400, padding: "0 20px" }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16, margin: "0 auto 16px",
            background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32,
          }}>🚖</div>
          <div style={{ fontSize: 10, color: "#60a5fa", letterSpacing: 3, textTransform: "uppercase", fontWeight: 700 }}>Fahrerdienst</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "#f1f5f9", marginTop: 4 }}>Anmelden</div>
          <div style={{ fontSize: 13, color: "#475569", marginTop: 6 }}>Arbeitszeitnachweis</div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{
          background: "#1e293b", border: "1px solid #1e3a5f",
          borderRadius: 16, padding: 32,
        }}>
          <div style={{ marginBottom: 20 }}>
            <label style={labelSt}>Benutzername</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
              style={inputSt}
              placeholder="benutzername"
            />
          </div>

          <div style={{ marginBottom: 28 }}>
            <label style={labelSt}>Passwort</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              style={inputSt}
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div style={{ background: "#450a0a", border: "1px solid #7f1d1d", borderRadius: 8, padding: "10px 14px", marginBottom: 20, color: "#fca5a5", fontSize: 13 }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} style={{
            width: "100%", padding: "13px", fontSize: 15, fontWeight: 700,
            background: loading ? "#1e3a5f" : "linear-gradient(135deg, #2563eb, #1d4ed8)",
            color: "#fff", border: "none", borderRadius: 10, cursor: loading ? "not-allowed" : "pointer",
            transition: "all 0.2s",
          }}>
            {loading ? "Lädt..." : "Anmelden"}
          </button>
        </form>
      </div>
    </div>
  );
}

const labelSt = { display: "block", fontSize: 11, color: "#60a5fa", textTransform: "uppercase", letterSpacing: 1, fontWeight: 700, marginBottom: 8 };
const inputSt = {
  display: "block", width: "100%", background: "#0f172a", border: "1px solid #334155",
  borderRadius: 8, color: "#f1f5f9", fontSize: 15, padding: "11px 14px",
  boxSizing: "border-box", outline: "none",
};
