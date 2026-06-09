import { useState, useEffect, useCallback, useRef } from "react";
import { emptyRow, calcHours, parseEuro, newId } from "../utils/helpers";
import { apiLoadWorkLog, apiSaveWorkLog } from "../utils/api";
import { useAuth } from "../contexts/AuthContext";
import Header from "./Header";
import EingabeTab from "./EingabeTab";
import ZusammenfassungTab from "./ZusammenfassungTab";

export default function TaxiApp() {
  const { user } = useAuth();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());
  const [rows, setRows] = useState(() => Array.from({ length: 10 }, emptyRow));
  const [activeTab, setActiveTab] = useState("eingabe");
  const [saved, setSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [focusCell, setFocusCell] = useState(null);

  const stateRef = useRef({ month, year, rows });

  // Only ever set loaded=true — stale rows stay visible while new month loads (better UX)
  useEffect(() => {
    let cancelled = false;
    apiLoadWorkLog(year, month)
      .then((data) => {
        if (cancelled) return;
        setRows(
          data.rows?.length
            ? data.rows.map((r) => ({ ...r, id: r.id || newId() }))
            : Array.from({ length: 10 }, emptyRow)
        );
        setLoaded(true);
      })
      .catch(() => {
        if (!cancelled) {
          setRows(Array.from({ length: 10 }, emptyRow));
          setLoaded(true);
        }
      });
    return () => { cancelled = true; };
  }, [year, month]);

  useEffect(() => { stateRef.current = { month, year, rows }; }, [month, year, rows]);

  const persist = useCallback(async (patch) => {
    const current = { ...stateRef.current, ...patch };
    apiSaveWorkLog(current.year, current.month, current.rows)
      .then(() => {
        setSaved(true);
        setTimeout(() => setSaved(false), 1800);
      })
      .catch(() => { /* network error — silent */ });
  }, []);

  const changeMonth = (m) => { setMonth(m); };
  const changeYear  = (y) => { setYear(y); };

  const updateRow = (id, field, value) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));

  const removeRow = (id) => {
    setRows((prev) => {
      const next  = prev.filter((r) => r.id !== id);
      const final = next.length ? next : [emptyRow()];
      apiSaveWorkLog(stateRef.current.year, stateRef.current.month, final)
        .catch(() => { /* silent */ });
      return final;
    });
  };

  const totalMins   = rows.reduce((s, r) => { const m = calcHours(r.von, r.bis); return m !== null ? s + m : s; }, 0);
  const totalFP     = rows.reduce((s, r) => s + (parseEuro(r.fp) ?? 0), 0);
  const totalEA     = rows.reduce((s, r) => s + (parseEuro(r.ea) ?? 0), 0);
  const totalTax    = rows.reduce((s, r) => s + (parseEuro(r.taxameter) ?? 0), 0);
  const totalRG     = rows.reduce((s, r) => s + (parseEuro(r.rg_ec_pp) ?? 0), 0);
  const totalBar    = totalFP + totalEA + totalTax;
  const workingDays = rows.filter((r) => r.von || r.bis || r.fp || r.ea || r.taxameter || r.rg_ec_pp).length;

  if (!loaded) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#0f172a", color: "#94a3b8", fontFamily: "system-ui" }}>
      Wird geladen...
    </div>
  );

  const totals = { totalMins, totalFP, totalEA, totalTax, totalRG, totalBar, workingDays };

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", fontFamily: "'Inter', system-ui, sans-serif", color: "#e2e8f0" }}>
      <Header
        name={user.name}
        month={month} setMonth={changeMonth}
        year={year} setYear={changeYear}
        activeTab={activeTab} setActiveTab={setActiveTab}
        saved={saved}
        onBlur={persist}
      />
      <main style={{ maxWidth: 1200, margin: "0 auto", padding: 20 }}>
        {activeTab === "eingabe" && (
          <EingabeTab
            rows={rows} setRows={setRows}
            focusCell={focusCell} setFocusCell={setFocusCell}
            updateRow={updateRow} removeRow={removeRow}
            persist={persist} month={month}
            {...totals}
          />
        )}
        {activeTab === "zusammenfassung" && (
          <ZusammenfassungTab
            rows={rows} name={user.name} month={month} year={year}
            {...totals}
          />
        )}
      </main>
    </div>
  );
}
