import { calcHours, fmtMins, fmtEuro } from "../utils/helpers";
import { inputStyle } from "../styles/inputStyle";

const COLS = "90px 72px 72px 68px 100px 90px 90px 100px 1fr 32px";

const HEADERS = [
  { label: "Datum",           align: "center" },
  { label: "von",             align: "center" },
  { label: "bis",             align: "center" },
  { label: "Gesamt\nStd.",    align: "center" },
  { label: "RG / EC\n/ PP €", align: "right" },
  { label: "FP €",            align: "right", green: true },
  { label: "EA €",            align: "right", green: true },
  { label: "Taxameter €",     align: "right", green: true },
  { label: "Notiz",           align: "left" },
  { label: "",                align: "center" },
];

// Opens the native time picker automatically on click
const openPicker = (e) => { try { e.target.showPicker(); } catch (_) { /* fallback: browser handles it */ } };

function TimeInput({ value, onChange, onBlur, onFocus, active, id }) {
  return (
    <input
      type="time"
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      onFocus={onFocus}
      onClick={openPicker}
      style={{
        ...inputStyle(active, !!value, "center"),
        // No colorScheme override → uses system light picker
      }}
    />
  );
}

function TableRow({ row, idx, focusCell, setFocusCell, updateRow, removeRow, persist, month }) {
  const mins    = calcHours(row.von, row.bis);
  const hasData = !!(row.datum || row.von || row.bis || row.fp || row.ea || row.taxameter || row.rg_ec_pp || row.notiz);
  const rowBg   = idx % 2 === 0 ? "#1e293b" : "#172033";

  const cell  = (f) => focusCell === `${row.id}-${f}`;
  const blur  = () => { setFocusCell(null); persist({}); };
  const focus = (f) => setFocusCell(`${row.id}-${f}`);

  return (
    <div style={{ display: "grid", gridTemplateColumns: COLS, gap: 0, background: rowBg, borderBottom: "1px solid #0f172a", minWidth: 900 }}>

      {/* Datum */}
      <div style={wrap}>
        <input type="text" value={row.datum} placeholder={`${idx + 1}.${month + 1}.`}
          onChange={(e) => updateRow(row.id, "datum", e.target.value)}
          onBlur={blur} onFocus={() => focus("datum")}
          style={inputStyle(cell("datum"), !!row.datum, "center")} />
      </div>

      {/* von */}
      <div style={wrap}>
        <TimeInput value={row.von} active={cell("von")}
          onChange={(e) => updateRow(row.id, "von", e.target.value)}
          onBlur={blur} onFocus={() => focus("von")} />
      </div>

      {/* bis */}
      <div style={wrap}>
        <TimeInput value={row.bis} active={cell("bis")}
          onChange={(e) => updateRow(row.id, "bis", e.target.value)}
          onBlur={blur} onFocus={() => focus("bis")} />
      </div>

      {/* Gesamt */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", borderRight: "1px solid #1e3a5f", padding: "4px 6px" }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: mins !== null ? "#a78bfa" : "#2d3f55" }}>
          {fmtMins(mins) || "—"}
        </span>
      </div>

      {/* RG/EC/PP */}
      <div style={wrap}>
        <input type="text" inputMode="decimal" value={row.rg_ec_pp} placeholder="—"
          onChange={(e) => updateRow(row.id, "rg_ec_pp", e.target.value)}
          onBlur={blur} onFocus={() => focus("rg_ec_pp")}
          style={inputStyle(cell("rg_ec_pp"), !!row.rg_ec_pp)} />
      </div>

      {/* FP */}
      <div style={{ ...wrap, background: row.fp ? "#052e16" : "transparent" }}>
        <input type="text" inputMode="decimal" value={row.fp} placeholder="0,00"
          onChange={(e) => updateRow(row.id, "fp", e.target.value)}
          onBlur={blur} onFocus={() => focus("fp")}
          style={{ ...inputStyle(cell("fp"), !!row.fp), color: row.fp ? "#4ade80" : "#475569" }} />
      </div>

      {/* EA */}
      <div style={{ ...wrap, background: row.ea ? "#052e16" : "transparent" }}>
        <input type="text" inputMode="decimal" value={row.ea} placeholder="0,00"
          onChange={(e) => updateRow(row.id, "ea", e.target.value)}
          onBlur={blur} onFocus={() => focus("ea")}
          style={{ ...inputStyle(cell("ea"), !!row.ea), color: row.ea ? "#4ade80" : "#475569" }} />
      </div>

      {/* Taxameter */}
      <div style={{ ...wrap, background: row.taxameter ? "#1c1506" : "transparent" }}>
        <input type="text" inputMode="decimal" value={row.taxameter} placeholder="0,00"
          onChange={(e) => updateRow(row.id, "taxameter", e.target.value)}
          onBlur={blur} onFocus={() => focus("taxameter")}
          style={{ ...inputStyle(cell("taxameter"), !!row.taxameter), color: row.taxameter ? "#fbbf24" : "#475569" }} />
      </div>

      {/* Notiz */}
      <div style={wrap}>
        <input type="text" value={row.notiz} placeholder="Bemerkung..."
          onChange={(e) => updateRow(row.id, "notiz", e.target.value)}
          onBlur={blur} onFocus={() => focus("notiz")}
          style={{ ...inputStyle(cell("notiz"), !!row.notiz, "left"), color: "#94a3b8", fontSize: 12 }} />
      </div>

      {/* Delete */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "3px" }}>
        <button onClick={() => removeRow(row.id)} title="Zeile löschen" style={{
          background: hasData ? "#7f1d1d" : "#1e293b", border: "none",
          color: hasData ? "#fca5a5" : "#334155", cursor: "pointer", fontSize: 12,
          width: 24, height: 24, borderRadius: 5,
          display: "flex", alignItems: "center", justifyContent: "center",
          lineHeight: 1, transition: "all 0.15s", flexShrink: 0,
        }}>🗑</button>
      </div>
    </div>
  );
}

export default function DataTable({ rows, focusCell, setFocusCell, updateRow, removeRow, persist, month, totalMins, totalRG, totalFP, totalEA, totalTax, totalBar }) {
  return (
    <div style={{ background: "#1e293b", borderRadius: 12, border: "1px solid #1e3a5f", overflow: "auto" }}>

      {/* Column headers */}
      <div style={{ display: "grid", gridTemplateColumns: COLS, gap: 0, background: "#0f172a", borderBottom: "2px solid #1e3a5f", minWidth: 900 }}>
        {HEADERS.map((h, i) => (
          <div key={i} style={{
            padding: "10px 8px", fontSize: 10, fontWeight: 700, letterSpacing: 0.5,
            color: h.green ? "#4ade80" : "#60a5fa",
            textAlign: h.align, whiteSpace: "pre-line", lineHeight: 1.4,
            borderRight: i < 9 ? "1px solid #1e3a5f" : "none",
          }}>{h.label}</div>
        ))}
      </div>

      {/* Data rows */}
      {rows.map((row, idx) => (
        <TableRow key={row.id} row={row} idx={idx} month={month}
          focusCell={focusCell} setFocusCell={setFocusCell}
          updateRow={updateRow} removeRow={removeRow} persist={persist} />
      ))}

      {/* SUMME row */}
      <div style={{ display: "grid", gridTemplateColumns: COLS, background: "#0b1120", borderTop: "2px solid #1e40af", minWidth: 900 }}>
        <div style={{ gridColumn: "1/5", padding: "10px 14px", fontSize: 12, fontWeight: 800, color: "#60a5fa", display: "flex", alignItems: "center", gap: 20 }}>
          <span>SUMME</span>
          <span style={{ color: "#a78bfa", fontWeight: 600 }}>{fmtMins(totalMins) || "0:00"} Std.</span>
        </div>
        {[
          { val: totalRG, color: "#60a5fa" },
          { val: totalFP, color: "#4ade80" },
          { val: totalEA, color: "#4ade80" },
          { val: totalTax, color: "#fbbf24" },
        ].map(({ val, color }, i) => (
          <div key={i} style={{ padding: "10px 8px", textAlign: "right", fontSize: 13, fontWeight: 700, color, borderLeft: "1px solid #1e3a5f", display: "flex", alignItems: "center", justifyContent: "flex-end" }}>
            {fmtEuro(val) || "0,00"} €
          </div>
        ))}
        <div style={{ gridColumn: "9/11", padding: "10px 14px", display: "flex", alignItems: "center", borderLeft: "1px solid #1e3a5f" }}>
          <span style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>Bar gesamt: </span>
          <span style={{ marginLeft: 8, fontSize: 14, fontWeight: 800, color: "#4ade80" }}>{fmtEuro(totalBar) || "0,00"} €</span>
        </div>
      </div>
    </div>
  );
}

const wrap = { padding: "4px 6px", borderRight: "1px solid #1e3a5f" };
