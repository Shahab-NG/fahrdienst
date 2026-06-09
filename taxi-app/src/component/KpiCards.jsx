import { fmtEuro, fmtMins } from "../utils/helpers";

export default function KpiCards({ workingDays, totalMins, totalRG, totalFP, totalEA, totalTax, totalBar }) {
  const cards = [
    { label: "Arbeitstage",        val: `${workingDays}`,              unit: "Tage", color: "#3b82f6" },
    { label: "Gesamtstunden",      val: fmtMins(totalMins) || "0:00",  unit: "Std.", color: "#8b5cf6" },
    { label: "RG / EC / PP",       val: fmtEuro(totalRG) || "0,00",    unit: "€",   color: "#38bdf8" },
    { label: "FP gesamt",          val: fmtEuro(totalFP) || "0,00",    unit: "€",   color: "#10b981" },
    { label: "EA gesamt",          val: fmtEuro(totalEA) || "0,00",    unit: "€",   color: "#06b6d4" },
    { label: "Taxameter",          val: fmtEuro(totalTax) || "0,00",   unit: "€",   color: "#f59e0b" },
    { label: "Bareinnahmen gesamt",val: fmtEuro(totalBar) || "0,00",   unit: "€",   color: "#4ade80", bold: true },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: 20 }}>
      {cards.map((c) => (
        <div key={c.label} style={{ background: "#1e293b", border: `1px solid ${c.color}40`, borderRadius: 10, padding: "12px 14px" }}>
          <div style={{ fontSize: 10, color: "#64748b", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6, lineHeight: 1.3 }}>{c.label}</div>
          <div style={{ fontSize: c.bold ? 18 : 16, fontWeight: 700, color: c.color }}>
            {c.val} <span style={{ fontSize: 11, fontWeight: 400, color: "#64748b" }}>{c.unit}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
