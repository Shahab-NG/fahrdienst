import { MONTHS_DE } from "../utils/helpers";
import { useAuth } from "../contexts/AuthContext";

export default function Header({ name, month, setMonth, year, setYear, activeTab, setActiveTab, saved, onBlur }) {
  const { logout } = useAuth();

  return (
    <header style={{ background: "linear-gradient(160deg, #0f2744 0%, #0f172a 100%)", borderBottom: "1px solid #1e3a5f" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "18px 20px 0" }}>

        {/* Logo & title */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div style={{
            width: 42, height: 42, borderRadius: 10,
            background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
          }}>🚖</div>
          <div>
            <div style={{ fontSize: 10, color: "#60a5fa", letterSpacing: 2, textTransform: "uppercase", fontWeight: 700 }}>Fahrerdienst</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#f1f5f9", lineHeight: 1.1 }}>Arbeitszeitnachweis</div>
          </div>

          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
            {saved && (
              <div style={{ background: "#064e3b", color: "#6ee7b7", fontSize: 12, padding: "5px 14px", borderRadius: 20, fontWeight: 600, border: "1px solid #065f4655" }}>
                ✓ Gespeichert
              </div>
            )}
            <span style={{ fontSize: 13, color: "#475569" }}>{name}</span>
            <button onClick={logout} style={{
              background: "transparent", color: "#f87171", border: "1px solid #f8717133",
              borderRadius: 8, padding: "6px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer",
            }}>Abmelden</button>
          </div>
        </div>

        {/* Month / Year selectors */}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 4 }}>
          <div style={{ flex: "0 1 160px" }}>
            <div style={labelStyle}>Monat</div>
            <select
              value={month}
              onChange={(e) => { const v = Number(e.target.value); setMonth(v); onBlur({ month: v }); }}
              style={fieldStyle}
            >
              {MONTHS_DE.map((m, i) => <option key={i} value={i}>{m}</option>)}
            </select>
          </div>
          <div style={{ flex: "0 1 100px" }}>
            <div style={labelStyle}>Jahr</div>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              onBlur={() => onBlur({ year })}
              style={fieldStyle}
            />
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 2, marginTop: 14 }}>
          {[["eingabe", "Dateneingabe"], ["zusammenfassung", "Monatsübersicht"]].map(([key, label]) => (
            <button key={key} onClick={() => setActiveTab(key)} style={{
              padding: "9px 18px", fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer",
              borderRadius: "8px 8px 0 0",
              background: activeTab === key ? "#1e293b" : "transparent",
              color: activeTab === key ? "#60a5fa" : "#475569",
              borderBottom: activeTab === key ? "2px solid #3b82f6" : "2px solid transparent",
            }}>{label}</button>
          ))}
        </div>
      </div>
    </header>
  );
}

const labelStyle = {
  fontSize: 10, color: "#60a5fa", textTransform: "uppercase", letterSpacing: 1, fontWeight: 700,
};
const fieldStyle = {
  display: "block", width: "100%", background: "#1e293b", border: "1px solid #334155",
  borderRadius: 8, color: "#f1f5f9", fontSize: 14, padding: "8px 12px", marginTop: 4,
  boxSizing: "border-box", fontWeight: 600,
};
