import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../contexts/AuthContext";
import { apiGetDrivers, apiGetDriverLog, apiRegister, apiUpdateUser, apiDeleteUser } from "../utils/api";
import { MONTHS_DE, fmtEuro, fmtMins, calcHours, parseEuro } from "../utils/helpers";

const now = new Date();

export default function AdminPanel() {
  const { user, logout } = useAuth();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState("list"); // "list" | "detail" | "new"
  const [selected, setSelected] = useState(null);
  const [detailData, setDetailData] = useState(null);

  const [newForm, setNewForm] = useState({ name: "", username: "", password: "", role: "driver" });
  const [newError, setNewError] = useState("");
  const [newOk, setNewOk] = useState(false);

  const loadDrivers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiGetDrivers(year, month);
      setDrivers(res.drivers || []);
    } catch {}
    setLoading(false);
  }, [year, month]);

  useEffect(() => { loadDrivers(); }, [loadDrivers]);

  const openDriver = async (driver) => {
    setSelected(driver);
    setView("detail");
    setDetailData(null);
    try {
      const data = await apiGetDriverLog(driver._id, year, month);
      setDetailData(data);
    } catch {}
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setNewError("");
    try {
      await apiRegister(newForm);
      setNewOk(true);
      setNewForm({ name: "", username: "", password: "", role: "driver" });
      setTimeout(() => { setNewOk(false); setView("list"); loadDrivers(); }, 1500);
    } catch (err) {
      setNewError(err.message);
    }
  };

  const toggleActive = async (driver) => {
    try {
      await apiUpdateUser(driver._id, { active: !driver.active });
      loadDrivers();
    } catch {}
  };

  const handleDelete = async (driver) => {
    if (!confirm(`Fahrer "${driver.name}" und alle Daten löschen?`)) return;
    try {
      await apiDeleteUser(driver._id);
      loadDrivers();
    } catch {}
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", fontFamily: "'Inter', system-ui, sans-serif", color: "#e2e8f0" }}>

      {/* HEADER */}
      <header style={{ background: "linear-gradient(160deg, #0f2744 0%, #0f172a 100%)", borderBottom: "1px solid #1e3a5f" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "18px 20px", display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 10, background: "linear-gradient(135deg, #7c3aed, #4f46e5)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🛡</div>
          <div>
            <div style={{ fontSize: 10, color: "#a78bfa", letterSpacing: 2, textTransform: "uppercase", fontWeight: 700 }}>Admin Panel</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#f1f5f9" }}>Fahrerübersicht</div>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 13, color: "#475569" }}>{user.name}</span>
            <button onClick={logout} style={{ background: "transparent", color: "#f87171", border: "1px solid #f8717133", borderRadius: 8, padding: "7px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Abmelden</button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1100, margin: "0 auto", padding: 20 }}>

        {/* ── LIST VIEW ── */}
        {view === "list" && (
          <>
            {/* Controls */}
            <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
              <select value={month} onChange={(e) => setMonth(+e.target.value)} style={selectSt}>
                {MONTHS_DE.map((m, i) => <option key={i} value={i}>{m}</option>)}
              </select>
              <input type="number" value={year} onChange={(e) => setYear(+e.target.value)} style={{ ...selectSt, width: 90 }} />
              <button onClick={loadDrivers} style={btnBlue}>↻ Aktualisieren</button>
              <button onClick={() => setView("new")} style={{ ...btnBlue, background: "linear-gradient(135deg, #059669, #047857)", marginLeft: "auto" }}>
                + Neuer Fahrer
              </button>
            </div>

            {/* Summary cards */}
            {drivers.length > 0 && (() => {
              const totBar  = drivers.reduce((s, d) => s + d.summary.bar, 0);
              const totMins = drivers.reduce((s, d) => s + d.summary.totalMins, 0);
              const totDays = drivers.reduce((s, d) => s + d.summary.workingDays, 0);
              return (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 10, marginBottom: 20 }}>
                  {[
                    { label: "Fahrer gesamt",     val: `${drivers.length}`,          unit: "",    color: "#a78bfa" },
                    { label: "Arbeitstage ges.",   val: `${totDays}`,                 unit: "Tage",color: "#3b82f6" },
                    { label: "Stunden gesamt",     val: fmtMins(totMins) || "0:00",   unit: "Std.",color: "#8b5cf6" },
                    { label: "Bareinnahmen ges.",  val: fmtEuro(totBar)  || "0,00",   unit: "€",   color: "#4ade80" },
                  ].map(c => (
                    <div key={c.label} style={{ background: "#1e293b", border: `1px solid ${c.color}33`, borderRadius: 10, padding: "12px 16px" }}>
                      <div style={{ fontSize: 10, color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6 }}>{c.label}</div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: c.color }}>{c.val} <span style={{ fontSize: 11, color: "#64748b" }}>{c.unit}</span></div>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* Drivers table */}
            <div style={{ background: "#1e293b", borderRadius: 12, border: "1px solid #1e3a5f", overflow: "hidden" }}>
              <div style={{ background: "#0b1120", borderBottom: "2px solid #1e3a5f", padding: "12px 16px", fontSize: 10, color: "#60a5fa", letterSpacing: 2, textTransform: "uppercase", fontWeight: 700 }}>
                {MONTHS_DE[month]} {year} — Alle Fahrer
              </div>
              {loading ? (
                <div style={{ padding: 40, textAlign: "center", color: "#475569" }}>Lädt...</div>
              ) : drivers.length === 0 ? (
                <div style={{ padding: 40, textAlign: "center", color: "#334155" }}>Keine Fahrer vorhanden</div>
              ) : drivers.map((d, i) => (
                <div key={d._id} style={{
                  display: "grid", gridTemplateColumns: "1fr 80px 90px 100px 120px 100px auto",
                  alignItems: "center", gap: 12, padding: "14px 16px",
                  borderBottom: "1px solid #0f172a",
                  background: i % 2 === 0 ? "#1e293b" : "#172033",
                }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: d.active ? "#f1f5f9" : "#475569" }}>{d.name}</div>
                    <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>@{d.username}</div>
                  </div>
                  <div style={{ fontSize: 12, color: "#a78bfa" }}>{d.summary.workingDays} Tage</div>
                  <div style={{ fontSize: 12, color: "#8b5cf6" }}>{fmtMins(d.summary.totalMins) || "0:00"} Std.</div>
                  <div style={{ fontSize: 12, color: "#4ade80" }}>{fmtEuro(d.summary.bar) || "0,00"} €</div>
                  <div style={{ fontSize: 12, color: "#38bdf8" }}>RG: {fmtEuro(d.summary.rg) || "0,00"} €</div>
                  <div>
                    <span style={{ fontSize: 11, background: d.active ? "#052e16" : "#1e293b", color: d.active ? "#4ade80" : "#475569", padding: "3px 10px", borderRadius: 20, fontWeight: 600 }}>
                      {d.active ? "Aktiv" : "Inaktiv"}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button onClick={() => openDriver(d)} style={btnSmallBlue}>Detail</button>
                    <button onClick={() => toggleActive(d)} style={btnSmallGray}>{d.active ? "Sperren" : "Freigeben"}</button>
                    <button onClick={() => handleDelete(d)} style={btnSmallRed}>✕</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── DETAIL VIEW ── */}
        {view === "detail" && selected && (
          <div>
            <button onClick={() => setView("list")} style={{ ...btnBlue, marginBottom: 16, background: "#1e293b" }}>← Zurück</button>
            <div style={{ background: "#1e293b", borderRadius: 12, border: "1px solid #1e3a5f", overflow: "hidden" }}>
              <div style={{ background: "#0b1120", padding: "16px 20px", borderBottom: "1px solid #1e3a5f" }}>
                <div style={{ fontSize: 10, color: "#a78bfa", letterSpacing: 2, textTransform: "uppercase", fontWeight: 700 }}>Fahrer Detail</div>
                <div style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>{selected.name}</div>
                <div style={{ fontSize: 13, color: "#64748b" }}>@{selected.username} · {MONTHS_DE[month]} {year}</div>
              </div>

              {!detailData ? (
                <div style={{ padding: 30, textAlign: "center", color: "#475569" }}>Lädt...</div>
              ) : (
                <>
                  {/* Summary */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: 10, padding: 16, borderBottom: "1px solid #1e3a5f" }}>
                    {[
                      { label: "Arbeitstage",  val: `${detailData.summary.workingDays}`, unit: "Tage", color: "#3b82f6" },
                      { label: "Stunden",      val: fmtMins(detailData.summary.totalMins) || "0:00", unit: "Std.", color: "#8b5cf6" },
                      { label: "RG/EC/PP",     val: fmtEuro(detailData.summary.rg) || "0,00", unit: "€", color: "#38bdf8" },
                      { label: "FP",           val: fmtEuro(detailData.summary.fp) || "0,00", unit: "€", color: "#10b981" },
                      { label: "EA",           val: fmtEuro(detailData.summary.ea) || "0,00", unit: "€", color: "#06b6d4" },
                      { label: "Taxameter",    val: fmtEuro(detailData.summary.tax) || "0,00", unit: "€", color: "#f59e0b" },
                      { label: "Bar gesamt",   val: fmtEuro(detailData.summary.bar) || "0,00", unit: "€", color: "#4ade80", bold: true },
                    ].map(c => (
                      <div key={c.label} style={{ background: "#0f172a", borderRadius: 8, padding: "10px 12px" }}>
                        <div style={{ fontSize: 10, color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 4 }}>{c.label}</div>
                        <div style={{ fontSize: c.bold ? 16 : 14, fontWeight: 700, color: c.color }}>{c.val} <span style={{ fontSize: 11, color: "#64748b" }}>{c.unit}</span></div>
                      </div>
                    ))}
                  </div>

                  {/* Rows table */}
                  <div style={{ overflowX: "auto" }}>
                    {detailData.rows.filter(r => r.datum || r.von).length === 0 ? (
                      <div style={{ padding: 30, textAlign: "center", color: "#334155" }}>Keine Einträge</div>
                    ) : detailData.rows.filter(r => r.datum || r.von).map((row, i) => {
                      const mins = calcHours(row.von, row.bis);
                      const bar = (parseEuro(row.fp) ?? 0) + (parseEuro(row.ea) ?? 0) + (parseEuro(row.taxameter) ?? 0);
                      return (
                        <div key={row.id || i} style={{
                          display: "grid", gridTemplateColumns: "80px 110px 70px 90px 90px 90px 90px 1fr",
                          gap: 0, padding: "10px 16px", borderBottom: "1px solid #0f172a",
                          background: i % 2 === 0 ? "transparent" : "#172033",
                          fontSize: 13, minWidth: 750,
                        }}>
                          <div style={{ color: "#60a5fa", fontWeight: 700 }}>{row.datum}</div>
                          <div style={{ color: "#64748b" }}>{row.von && row.bis ? `${row.von}–${row.bis}` : row.von || "—"}</div>
                          <div style={{ color: "#a78bfa" }}>{fmtMins(mins) || "—"}</div>
                          <div style={{ color: "#38bdf8" }}>{row.rg_ec_pp ? `${row.rg_ec_pp} €` : "—"}</div>
                          <div style={{ color: "#4ade80" }}>{row.fp ? `${row.fp} €` : "—"}</div>
                          <div style={{ color: "#4ade80" }}>{row.ea ? `${row.ea} €` : "—"}</div>
                          <div style={{ color: "#fbbf24" }}>{row.taxameter ? `${row.taxameter} €` : "—"}</div>
                          <div style={{ color: "#475569", fontSize: 11 }}>{row.notiz}</div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ── NEW DRIVER FORM ── */}
        {view === "new" && (
          <div style={{ maxWidth: 480 }}>
            <button onClick={() => setView("list")} style={{ ...btnBlue, marginBottom: 20, background: "#1e293b" }}>← Zurück</button>
            <div style={{ background: "#1e293b", borderRadius: 12, border: "1px solid #1e3a5f", overflow: "hidden" }}>
              <div style={{ background: "#0b1120", padding: "16px 20px", borderBottom: "1px solid #1e3a5f" }}>
                <div style={{ fontSize: 10, color: "#60a5fa", letterSpacing: 2, textTransform: "uppercase", fontWeight: 700 }}>Neuen Benutzer anlegen</div>
              </div>
              <form onSubmit={handleCreate} style={{ padding: 24 }}>
                {[
                  { label: "Vollständiger Name", key: "name", placeholder: "Max Mustermann" },
                  { label: "Benutzername", key: "username", placeholder: "max.mustermann" },
                  { label: "Passwort", key: "password", placeholder: "Mindestens 6 Zeichen", type: "password" },
                ].map(({ label, key, placeholder, type }) => (
                  <div key={key} style={{ marginBottom: 18 }}>
                    <label style={labelSt}>{label}</label>
                    <input
                      type={type || "text"}
                      value={newForm[key]}
                      onChange={(e) => setNewForm(f => ({ ...f, [key]: e.target.value }))}
                      required
                      placeholder={placeholder}
                      style={inputSt}
                    />
                  </div>
                ))}
                <div style={{ marginBottom: 24 }}>
                  <label style={labelSt}>Rolle</label>
                  <select value={newForm.role} onChange={(e) => setNewForm(f => ({ ...f, role: e.target.value }))} style={{ ...inputSt, cursor: "pointer" }}>
                    <option value="driver">Fahrer</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                {newError && <div style={{ background: "#450a0a", border: "1px solid #7f1d1d", borderRadius: 8, padding: "10px 14px", marginBottom: 16, color: "#fca5a5", fontSize: 13 }}>{newError}</div>}
                {newOk    && <div style={{ background: "#052e16", border: "1px solid #065f46", borderRadius: 8, padding: "10px 14px", marginBottom: 16, color: "#6ee7b7", fontSize: 13 }}>✓ Benutzer erfolgreich erstellt!</div>}

                <button type="submit" style={{ ...btnBlue, width: "100%", padding: "13px", fontSize: 15 }}>
                  Benutzer erstellen
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

const selectSt = { background: "#1e293b", border: "1px solid #334155", borderRadius: 8, color: "#f1f5f9", fontSize: 13, padding: "8px 12px", cursor: "pointer" };
const btnBlue  = { background: "#1d4ed8", color: "#fff", border: "none", borderRadius: 8, padding: "9px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer" };
const btnSmallBlue = { background: "#1e3a5f", color: "#60a5fa", border: "none", borderRadius: 6, padding: "5px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer" };
const btnSmallGray = { background: "#1e293b", color: "#94a3b8", border: "1px solid #334155", borderRadius: 6, padding: "5px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer" };
const btnSmallRed  = { background: "transparent", color: "#f87171", border: "1px solid #7f1d1d", borderRadius: 6, padding: "5px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer" };
const labelSt = { display: "block", fontSize: 11, color: "#60a5fa", textTransform: "uppercase", letterSpacing: 1, fontWeight: 700, marginBottom: 8 };
const inputSt = { display: "block", width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, color: "#f1f5f9", fontSize: 14, padding: "10px 14px", boxSizing: "border-box", outline: "none" };
