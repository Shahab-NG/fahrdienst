import { emptyRow } from "../utils/helpers";
import KpiCards from "./KpiCards";
import DataTable from "./DataTable";

export default function EingabeTab({
  rows, setRows, focusCell, setFocusCell, updateRow, removeRow, persist, month,
  workingDays, totalMins, totalRG, totalFP, totalEA, totalTax, totalBar,
}) {
  const addRow = () => setRows((prev) => [...prev, emptyRow()]);

  const clearMonth = () => {
    if (confirm("Alle Daten dieses Monats löschen?")) {
      const newRows = Array.from({ length: 10 }, emptyRow);
      setRows(newRows);
      persist({ rows: newRows });
    }
  };

  return (
    <div>
      <KpiCards
        workingDays={workingDays}
        totalMins={totalMins}
        totalRG={totalRG}
        totalFP={totalFP}
        totalEA={totalEA}
        totalTax={totalTax}
        totalBar={totalBar}
      />

      <DataTable
        rows={rows}
        focusCell={focusCell}
        setFocusCell={setFocusCell}
        updateRow={updateRow}
        removeRow={removeRow}
        persist={persist}
        month={month}
        totalMins={totalMins}
        totalRG={totalRG}
        totalFP={totalFP}
        totalEA={totalEA}
        totalTax={totalTax}
        totalBar={totalBar}
      />

      {/* Action buttons */}
      <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap", alignItems: "center" }}>
        <button onClick={addRow} style={btnStyle("#1d4ed8")}>+ Zeile hinzufügen</button>
        <button onClick={() => persist({})} style={{ ...btnStyle(), background: "linear-gradient(135deg, #059669, #047857)" }}>
          💾 Speichern
        </button>
        <button onClick={clearMonth} style={{
          background: "transparent", color: "#f87171", border: "1px solid #f8717144",
          borderRadius: 8, padding: "10px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer",
        }}>🗑 Monat leeren</button>
        <div style={{ marginLeft: "auto", fontSize: 11, color: "#334155" }}>
          Daten werden automatisch gespeichert
        </div>
      </div>
    </div>
  );
}

const btnStyle = (bg = "transparent") => ({
  background: bg, color: "#fff", border: "none", borderRadius: 8,
  padding: "10px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer",
});
