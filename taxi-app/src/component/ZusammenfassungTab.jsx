import { MONTHS_DE, calcHours, fmtMins, fmtEuro, parseEuro } from "../utils/helpers";

export default function ZusammenfassungTab({ rows, name, month, year, workingDays, totalMins, totalRG, totalFP, totalEA, totalTax, totalBar }) {
  const summaryItems = [
    { label: "Arbeitstage",          val: `${workingDays} Tage`,                   color: "#3b82f6" },
    { label: "Gesamtstunden",        val: `${fmtMins(totalMins) || "0:00"} Std.`,  color: "#8b5cf6" },
    null,
    { label: "RG / EC / PP",         val: `${fmtEuro(totalRG) || "0,00"} €`,       color: "#38bdf8" },
    { label: "FP (Bareinnahmen)",     val: `${fmtEuro(totalFP) || "0,00"} €`,       color: "#10b981" },
    { label: "EA",                   val: `${fmtEuro(totalEA) || "0,00"} €`,       color: "#06b6d4" },
    { label: "nur Taxameter",        val: `${fmtEuro(totalTax) || "0,00"} €`,       color: "#f59e0b" },
    null,
    { label: "Bareinnahmen gesamt",  val: `${fmtEuro(totalBar) || "0,00"} €`,       color: "#4ade80", bold: true, big: true },
  ];

  const activeDays = rows.filter((r) => r.datum || r.von);

  return (
    <div style={{ maxWidth: 580 }}>

      {/* Summary card */}
      <div style={{ background: "#1e293b", borderRadius: 12, border: "1px solid #1e3a5f", overflow: "hidden", marginBottom: 16 }}>
        <div style={{ background: "#0b1120", padding: "16px 20px", borderBottom: "1px solid #1e3a5f" }}>
          <div style={{ fontSize: 10, color: "#60a5fa", letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, marginBottom: 4 }}>Monatsübersicht</div>
          <div style={{ fontSize: 20, fontWeight: 800 }}>{MONTHS_DE[month]} {year}</div>
          <div style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>{name}</div>
        </div>
        <div style={{ padding: 20 }}>
          {summaryItems.map((item, i) =>
            item === null ? (
              <div key={i} style={{ borderTop: "1px solid #1e3a5f", margin: "12px 0" }} />
            ) : (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #0f172a" }}>
                <div style={{ fontSize: 13, color: "#94a3b8" }}>{item.label}</div>
                <div style={{ fontSize: item.big ? 20 : 15, fontWeight: item.bold ? 800 : 500, color: item.color }}>{item.val}</div>
              </div>
            )
          )}
        </div>
      </div>

      {/* Daily list */}
      <div style={{ background: "#1e293b", borderRadius: 12, border: "1px solid #1e3a5f", overflow: "hidden" }}>
        <div style={{ background: "#0b1120", padding: "12px 16px", borderBottom: "1px solid #1e3a5f", fontSize: 10, color: "#60a5fa", letterSpacing: 2, textTransform: "uppercase", fontWeight: 700 }}>
          Tagesübersicht
        </div>
        {activeDays.length === 0 ? (
          <div style={{ padding: 30, textAlign: "center", color: "#334155", fontSize: 13 }}>Keine Daten vorhanden</div>
        ) : activeDays.map((row, i) => {
          const mins = calcHours(row.von, row.bis);
          const dayBar = (parseEuro(row.fp) ?? 0) + (parseEuro(row.ea) ?? 0) + (parseEuro(row.taxameter) ?? 0);
          return (
            <div key={row.id} style={{
              display: "grid", gridTemplateColumns: "80px 1fr auto auto",
              alignItems: "center", gap: 12, padding: "10px 16px",
              borderBottom: "1px solid #0f172a",
              background: i % 2 === 0 ? "#1e293b" : "#172033",
            }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#60a5fa" }}>{row.datum}</div>
              <div>
                <div style={{ fontSize: 12, color: "#64748b" }}>
                  {row.von && row.bis ? `${row.von} – ${row.bis}` : row.von || ""}
                </div>
                {row.notiz && <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>{row.notiz}</div>}
              </div>
              <div style={{ fontSize: 12, color: "#a78bfa", textAlign: "right" }}>
                {fmtMins(mins) ? `${fmtMins(mins)} Std.` : ""}
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: dayBar > 0 ? "#4ade80" : "#334155", textAlign: "right", minWidth: 70 }}>
                {dayBar > 0 ? `${fmtEuro(dayBar)} €` : "—"}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
